import { useState } from 'react'
import {
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPinned,
  CalendarDays,
  Ruler,
  BadgeCheck,
  Calculator as Calc,
  FileText,
  ClipboardList,
  Info,
  Video,
} from 'lucide-react'
import { plots, n, estimate, parseArea, eligible, reason, steps, questions } from './data'
import { Action, Intro, PrintButton, dateTime } from './ui'

type CalcFn = (text: string, show?: boolean, from?: string) => void
export function Land({
  chosen,
  choose,
  calc,
}: {
  chosen: string
  choose: (s: string) => void
  calc: CalcFn
}) {
  const plot = plots.find((p) => p.code === chosen)
  function select(code: string) {
    choose(code)
    requestAnimationFrame(() => {
      const details = document.getElementById('petak')
      if (details && details.getBoundingClientRect().top > window.innerHeight * 0.52)
        details.scrollIntoView({ block: 'start' })
    })
  }
  return (
    <>
      <Intro
        title="Cari lahan"
        spot="lahan"
        desc="Pilih petak contoh untuk melihat izin dan waktu garap."
      />
      <div className="columns land">
        <div className="choices">
          {plots.map((p) => (
            <button
              key={p.code}
              className="box plot"
              onClick={() => select(p.code)}
              aria-controls="petak"
              aria-pressed={chosen === p.code}
            >
              <span>
                <b>{p.code}</b> · {n(p.area)} ha
                <small className={eligible(p) ? 'good' : 'wait'}>
                  {eligible(p) ? <CheckCircle2 /> : <Clock3 />}
                  {reason(p)}
                </small>
              </span>
              <ChevronRight />
            </button>
          ))}
        </div>
        <div className="box panel" id="petak" aria-live="polite" aria-atomic="true">
          {plot ? (
            <>
              <span className="overline">
                <MapPinned />
                Blok {plot.block}
              </span>
              <h2>Petak {plot.code}</h2>
              <dl>
                <div>
                  <dt>
                    <Ruler />
                    Luas efektif
                  </dt>
                  <dd>{n(plot.area)} ha</dd>
                </div>
                <div>
                  <dt>
                    <CalendarDays />
                    Masa akses
                  </dt>
                  <dd>{plot.months} bulan</dd>
                </div>
                <div>
                  <dt>
                    <BadgeCheck />
                    Izin pemilik
                  </dt>
                  <dd>{plot.permission ? 'Sudah ada' : 'Belum ada'}</dd>
                </div>
              </dl>
              <div className={'notice ' + (!eligible(plot) ? 'caution' : '')}>
                <h3>{reason(plot)}</h3>
                <p>
                  {!plot.permission
                    ? 'Minta pengurus memastikan izin pemilik sebelum menanam. Petak ini belum masuk perhitungan.'
                    : !eligible(plot)
                      ? 'Akses lahan hanya dua bulan. Contoh ini memerlukan lima bulan. Pilih petak lain atau minta bantuan pengurus.'
                      : 'Petak sudah diperiksa. Waktu garap cukup untuk empat bulan budidaya dan satu bulan cadangan.'}
                </p>
              </div>
              {eligible(plot) ? (
                <Action to="hitung" onClick={() => calc(n(plot.area), true, plot.code)}>
                  Hitung untuk {n(plot.area)} ha
                </Action>
              ) : (
                <Action to="bantuan">Minta bantuan</Action>
              )}
              <button
                className="link mobile-only"
                onClick={() => {
                  document.querySelector<HTMLButtonElement>('.plot[aria-pressed=true]')?.focus()
                  document.querySelector('.choices')?.scrollIntoView()
                }}
              >
                Pilih petak lain
              </button>
            </>
          ) : (
            <div className="empty">
              <MapPinned size={52} />
              <h2>Periksa petak</h2>
              <p>
                Tiga dari lima petak bisa digarap. Pilih A01, A02, atau A03 untuk mencoba menghitung panen.
              </p>
              <p>Petak perlu izin pemilik dan masa akses minimal lima bulan dalam contoh ini.</p>
            </div>
          )}
        </div>
      </div>
      <div className="actions extras">
        <Action to="kalender">Lihat kalender kebun</Action>
        <Action to="daftar" kind="outline">
          Ajukan lahan
        </Action>
      </div>
      <aside className="hint">
        <Info />
        Semua petak adalah contoh. Pastikan batas lahan, izin, dan jadwal bersama pengurus sebelum mulai
        menanam.
      </aside>
    </>
  )
}
export function Calculator({
  area,
  result,
  source,
  saved,
  calc,
}: {
  area: string
  result: boolean
  source: string
  saved: number
  calc: CalcFn
}) {
  const [failed, error] = useState(false)
  const value = parseArea(area)
  const numbers = estimate(value ?? 0)
  return (
    <>
      <Intro
        title="Hitung panen"
        spot="hitung"
        desc="Coba hitung hasil jagung dari luas lahan yang bisa ditanami."
      />
      <div className="columns">
        <form
          className="box panel"
          onSubmit={(e) => {
            e.preventDefault()
            if (value === null) {
              error(true)
              document.getElementById('luas')?.focus()
              return
            }
            calc(area, true, source)
            requestAnimationFrame(() => {
              const out = document.getElementById('hasil')
              if (out && out.getBoundingClientRect().top > innerHeight * 0.48) out.scrollIntoView()
            })
          }}
        >
          {source && (
            <div className="overline">
              <MapPinned />
              Petak {source}
            </div>
          )}
          <label htmlFor="luas">Luas efektif</label>
          <div className="field">
            <input
              id="luas"
              inputMode="decimal"
              placeholder="Contoh 3,5"
              value={area}
              onChange={(e) => {
                error(false)
                calc(e.target.value)
              }}
              aria-describedby="ukuran invalid"
              aria-invalid={failed}
              maxLength={24}
            />
            <span>ha</span>
          </div>
          <small id="ukuran">Gunakan hektare. Boleh tulis 3,5 atau 3.5.</small>
          <div id="invalid" role="alert">
            {failed &&
              'Masukkan luas lebih dari 0 hingga 100.000.000 ha dengan maksimal 4 angka desimal. Tulis tanpa pemisah ribuan.'}
          </div>
          <button type="submit" className="btn primary">
            <Calc />
            Hitung panen
          </button>
          <a className="link" href="#lahan">
            Cari lahan contoh
            <ChevronRight />
          </a>
          {saved > 0 && <small className="saved">Tersimpan di perangkat pada {dateTime(saved)}</small>}
        </form>
        <div id="hasil" className="box panel results" role="status" aria-atomic="true">
          {result && value ? (
            <>
              <div className="overline">Hasil untuk {n(value)} ha</div>
              <div className="measure">
                <h2>Perkiraan panen</h2>
                <strong>{n(numbers.production)} ton</strong>
                <p>{n(value)} ha × 5 ton per ha</p>
              </div>
              <div className="measure">
                <h2>Batas usulan kontrak</h2>
                <strong>{n(numbers.proposal)} ton</strong>
                <p>Setelah dikurangi cadangan 20% atau {n(numbers.reserve)} ton.</p>
              </div>
              <PrintButton> Cetak hasil </PrintButton>
            </>
          ) : (
            <>
              <h2>Dasar perhitungan</h2>
              <p>Setiap 1 ha diperkirakan menghasilkan 5 ton jagung.</p>
              <p>Sisihkan 20% untuk risiko panen. Sisanya menjadi batas usulan kontrak.</p>
              <button
                className="link"
                type="button"
                onClick={() => {
                  calc('5', true)
                  error(false)
                  requestAnimationFrame(() =>
                    document.getElementById('hasil')?.scrollIntoView({ block: 'nearest' }),
                  )
                }}
              >
                Coba contoh 5 ha <ChevronRight />
              </button>
            </>
          )}
        </div>
      </div>
      <aside className="hint">
        <Info />
        Angka ini hanya simulasi. Minta penyuluh memeriksa kondisi lahan dan perkiraan hasil setempat
        sebelum membuat kesepakatan.
      </aside>
    </>
  )
}
export function Guide() {
  return (
    <>
      <Intro
        title="Panduan lima langkah"
        desc="Cara menanam jagung bersama koperasi saat kebun sawit diremajakan."
      />
      <ol className="steps">
        {steps.map(([t, p]) => (
          <li key={t} className="box">
            <div>
              <h2>{t}</h2>
              <p>{p}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="actions">
        <Action to="lahan">Coba cari lahan</Action>
        <PrintButton>Cetak panduan</PrintButton>
        <a className="link" href="#video">
          <Video />
          Tonton panduan
        </a>
      </div>
      <a className="link" href="#formulir">
        <FileText />
        Buka formulir kertas
      </a>
    </>
  )
}
export function Help({ plot }: { plot: string }) {
  return (
    <>
      <Intro
        title="Minta bantuan"
        spot="bantuan"
        desc="Tunjukkan pertanyaan ini kepada pengurus Koperasi Desa Merah Putih (KDMP) di desa Anda."
      />
      <section className="box panel questions">
        <h2>
          {plot ? 'Saya ingin bertanya tentang petak ' + plot : 'Saya ingin bertanya kepada pengurus'}
        </h2>
        <ul>
          {questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
        <div className="actions">
          <PrintButton>Cetak pertanyaan</PrintButton>
          <Action to="formulir" kind="outline">
            Buka formulir kertas
          </Action>
        </div>
      </section>
      <aside className="hint">
        <Info />
        Anda boleh meminta pendamping untuk membacakan kesepakatan. Ambil waktu untuk memutuskan dan minta
        salinan tertulis.
      </aside>
    </>
  )
}
export function Paper() {
  return (
    <>
      <Intro
        title="Formulir kertas"
        desc="Cetak lembar ini dan isi bersama pengurus. Gunakan kode anggota untuk menjaga kerahasiaan."
      />
      <PrintButton>Cetak formulir</PrintButton>
      <div className="box panel paper">
        <h2>
          <ClipboardList /> Catatan kebun dan panen
        </h2>
        {[
          'Nomor formulir, tanggal, dan musim tanam',
          'Kode petak, pemilik, dan penggarap',
          'Luas yang bisa ditanami (ha)',
          'Masa akses dan bukti izin pemilik',
          'Hasil pemeriksaan dan kode petugas',
          'Biaya, hak, risiko, dan jadwal bayar',
          'Keputusan pemilik dan tanggal',
          'Keputusan penggarap dan tanggal',
          'Tanggal panen, mutu, dan bukti timbang',
          'Berat bersih dan jumlah yang diterima (kg)',
          'Biaya pribadi (Rp)',
          'Uang diterima (Rp), tanggal, dan bukti',
          'Selisih dan tindak lanjut',
        ].map((t) => (
          <p key={t}>{t}</p>
        ))}
        <small>
          Bacakan kembali keputusan kedua pihak sebelum menyerahkan salinan. Lembar latihan ini bukan akad.
        </small>
      </div>
    </>
  )
}
