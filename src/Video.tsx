import { useEffect, useRef, useState } from 'react'
import { Download, BookOpen, Captions, ChevronDown, FileVideo, RotateCcw, Upload } from 'lucide-react'
import { Intro } from './ui'
import transcript from './naskah.json'

declare global {
  interface Window {
    replantMedia?: { video: string; captions: string }
  }
}
const offline = window.replantMedia
const fallback = {
  url: offline?.video ?? './panduan.mp4',
  title: 'Panduan pekebun sawit',
  caption: offline?.captions ?? './panduan.vtt',
  text: transcript.join('\n\n'),
  custom: false,
}
let session = fallback
function release() {
  if (session.custom) {
    URL.revokeObjectURL(session.url)
    if (session.caption) URL.revokeObjectURL(session.caption)
  }
}
export default function VideoPage() {
  const [data, setData] = useState(session)
  const [issue, report] = useState('')
  const [problem, showError] = useState(false)
  const [key, retry] = useState(0)
  const [lite, setLite] = useState(false)
  const [open, toggle] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const [cached, cache] = useState('')
  const [saving, busy] = useState(false)
  const canSave = !offline && 'caches' in window
  const cacheKey = 'taawun-video-v3'
  const cachePath = './hemat.mp4?v=3'
  useEffect(() => {
    if (!canSave) return
    let live = true
    caches
      .open(cacheKey)
      .then((c) => c.match(cachePath))
      .then(async (response) => {
        if (!response) return
        const blob = await response.blob()
        if (live) {
          cache(URL.createObjectURL(blob))
          setLite(true)
        }
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [canSave])
  useEffect(
    () => () => {
      if (cached) URL.revokeObjectURL(cached)
    },
    [cached],
  )
  async function saveVideo() {
    busy(true)
    try {
      const response = await fetch(cachePath)
      if (!response.ok || !response.headers.get('content-type')?.includes('video/mp4')) throw Error()
      const blob = await response.blob()
      if (!blob.size) throw Error()
      const store = await caches.open(cacheKey)
      await store.put(cachePath, new Response(blob, { headers: { 'Content-Type': 'video/mp4' } }))
      cache(URL.createObjectURL(blob))
      if (!video.current || video.current.paused) {
        setLite(true)
        showError(false)
      }
      report('')
    } catch {
      report(
        'Video belum tersimpan. Periksa jaringan dan ruang penyimpanan. Panduan teks tetap dapat dibuka.',
      )
    } finally {
      busy(false)
    }
  }
  function apply(value: typeof session) {
    session = value
    setData(value)
    report('')
  }
  function switchVideo(file?: File) {
    if (file && !/\.(mp4|webm)$/i.test(file.name)) {
      report('Pilih rekaman MP4 atau WebM.')
      return
    }
    if (file && !file.size) {
      report('Berkas kosong. Pilih rekaman lain.')
      return
    }
    release()
    apply(
      file
        ? { url: URL.createObjectURL(file), title: file.name, text: '', caption: '', custom: true }
        : fallback,
    )
    showError(false)
    retry((v) => v + 1)
  }
  async function captions(file: File | undefined) {
    if (!file) return
    const url = session.url
    const text = await file.text().catch(() => '')
    if (url !== session.url) return
    if (!/\.vtt$/i.test(file.name) || !/^WEBVTT(\s|$)/.test(text) || !text.includes('-->')) {
      report('Periksa berkas takarir. Gunakan format WebVTT (.vtt).')
      return
    }
    if (session.caption) URL.revokeObjectURL(session.caption)
    apply({ ...session, caption: URL.createObjectURL(new Blob([text], { type: 'text/vtt' })) })
    if (video.current?.textTracks[0]) video.current.textTracks[0].mode = 'showing'
  }
  return (
    <>
      <Intro title="Video panduan" />
      <div className="video-grid">
        <section className="box player">
          {!problem ? (
            <video
              key={key}
              controls
              preload="none"
              playsInline
              ref={video}
              src={!data.custom && lite ? cached || './hemat.mp4' : data.url}
              poster={data.custom ? undefined : './sampul.webp'}
              onError={() => showError(true)}
              aria-label={data.title}
            >
              {data.caption && (
                <track
                  key={data.caption}
                  kind="captions"
                  srcLang="id"
                  src={data.caption}
                  label="Bahasa Indonesia"
                  default
                  onError={() => report('Takarir tidak bisa dibuka. Periksa berkas atau baca transkrip.')}
                />
              )}
            </video>
          ) : (
            <div className="panel notice caution" role="alert">
              <h2>Video belum bisa diputar</h2>
              <p>Periksa berkas atau koneksi. Anda dapat membaca panduan sekarang.</p>
              <button
                className="btn outline"
                onClick={() => {
                  showError(false)
                  retry((v) => v + 1)
                }}
              >
                <RotateCcw />
                Coba lagi
              </button>
              {data.custom && (
                <button className="link" onClick={() => switchVideo()}>
                  Gunakan video bawaan
                </button>
              )}
            </div>
          )}
          <div className="player-label">
            <h2>{data.title}</h2>
            <small>
              {data.custom
                ? 'Rekaman di perangkat ini'
                : 'Bahasa Indonesia · 1 menit 30 detik · Suara sintetis'}
            </small>
            {!data.custom && !offline && (
              <button
                className="link"
                aria-pressed={lite}
                onClick={() => {
                  setLite(!lite)
                  showError(false)
                  retry((v) => v + 1)
                }}
              >
                {lite ? 'Gunakan kualitas tinggi (4,9 MB)' : 'Gunakan video hemat data (1,4 MB)'}
              </button>
            )}
            {!data.custom &&
              canSave &&
              (cached ? (
                <small role="status">Video hemat data tersimpan untuk ditonton luring.</small>
              ) : (
                <button className="link" disabled={saving} onClick={saveVideo}>
                  <Download />
                  {saving ? 'Menyimpan video…' : 'Simpan video untuk luring'}
                </button>
              ))}
          </div>
        </section>
        <aside className="box panel reading">
          <h2>Ingin membaca?</h2>
          <p>Ikuti lima langkah dengan teks. Anda bisa langsung mulai tanpa memutar video.</p>
          <a className="btn primary" href="#panduan">
            <BookOpen />
            Baca panduan lengkap
          </a>
          <button
            className="link"
            aria-expanded={open}
            aria-controls="teks"
            onClick={() => {
              toggle(!open)
              if (!open)
                requestAnimationFrame(() =>
                  document.getElementById('teks')?.scrollIntoView({ block: 'start' }),
                )
            }}
          >
            <Captions />
            {open ? 'Tutup transkrip' : 'Baca transkrip'}
            <ChevronDown />
          </button>
        </aside>
      </div>
      {issue && (
        <p className="notice caution" role="alert">
          {issue}
        </p>
      )}
      <section className="box panel" id="teks" hidden={!open}>
        <h2>Transkrip video</h2>
        <p style={{ whiteSpace: 'pre-wrap' }}>
          {data.text ||
            'Transkrip belum diisi. Tempel teks sesuai ucapan dalam pengaturan rekaman di bawah.'}
        </p>
        {!data.custom && (
          <small>
            Narasi dibuat dengan Piper, suara news_tts untuk bahasa Indonesia. Sumber data suara IndSP,
            lisensi CC BY-NC-SA 4.0.
          </small>
        )}
        <button
          className="link"
          onClick={() => {
            toggle(false)
            document.querySelector<HTMLButtonElement>('[aria-controls=teks]')?.focus()
          }}
        >
          Tutup transkrip
        </button>
      </section>
      <details className="box upload">
        <summary>
          <FileVideo />
          Pasang video saya di perangkat ini
          <ChevronDown />
        </summary>
        <div className="panel">
          <p>
            Rekaman tetap di perangkat ini. Setelah halaman dimuat ulang, pilih ulang berkas Anda. Mengganti
            rekaman menghapus takarir dan transkrip sebelumnya.
          </p>
          <label className="file">
            <Upload />
            Pilih rekaman MP4 atau WebM
            <input
              type="file"
              accept="video/mp4,video/webm,.mp4,.webm"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) switchVideo(f)
                e.target.value = ''
              }}
            />
          </label>
          {issue && <p className="wait">{issue}</p>}
          {data.custom && (
            <div key={data.url}>
              <p role="status">Rekaman dipilih · {data.title}</p>
              <label>
                Pilih takarir .vtt (opsional)
                <input
                  type="file"
                  accept=".vtt,text/vtt"
                  onChange={(e) => {
                    void captions(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
              </label>
              {data.caption && <small role="status">Takarir dipasang.</small>}
              <label>
                Tempel transkrip
                <textarea
                  rows={5}
                  value={data.text}
                  onChange={(e) => apply({ ...data, text: e.target.value })}
                />
              </label>
              <div className="actions">
                <button
                  className="btn primary"
                  onClick={() => {
                    video.current?.scrollIntoView({ block: 'center' })
                    video.current?.focus()
                  }}
                >
                  Lihat pemutar
                </button>
                <button className="link" onClick={() => switchVideo()}>
                  Gunakan video bawaan
                </button>
              </div>
            </div>
          )}
        </div>
      </details>
    </>
  )
}
