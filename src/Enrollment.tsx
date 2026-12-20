import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Camera, Check, ChevronDown, FileUp, Volume2, Save, Trash2 } from 'lucide-react'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Action, dateTime, getLocal } from './ui'
import { parseArea } from './data'
import { Note, Tag, field, top, useStored } from './parts'
import {
  blurry,
  clearProof,
  demoProof,
  proof,
  registrationKey,
  replaceLatest,
  type Entry,
  type Proof,
} from './cases'

export type Inbox = { entries: Entry[]; save: (data: Entry[]) => void; online: boolean }
const formKey = 'form-v3'
const blank = {
  step: '1',
  role: 'Pemilik',
  contact: 'petugas',
  start: '2027-01-01',
  end: '2027-05-31',
  proof: '',
  id: '',
}
const sample = {
  name: 'Rini',
  block: 'C01',
  area: '1,5',
  effective: '1,2',
  age: '2',
  marker: 'Sebelah timur jembatan desa',
  radius: '5',
  experience: 'Dua musim jagung',
  capacity: '1,2',
}
const names = ['Kenali anggota', 'Pilih kebutuhan', 'Tambah bukti', 'Periksa dan kirim']
const fileChannel = 'Berkas diperiksa di perangkat'
function Evidence({
  value,
  change,
  owner = true,
}: {
  value: string
  change: (v: string) => void
  owner?: boolean
}) {
  const [url, preview] = useState('')
  const [error, warn] = useState('')
  const [pdf, setPdf] = useState(false)
  const [archive, ref] = useState('')
  const generation = useRef(0)
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  function pick(channel: string) {
    generation.current++
    warn('')
    preview('')
    change(channel)
  }
  async function choose(file?: File) {
    if (!file) return
    pick('')
    const current = generation.current
    if (file.size > 10 * 1024 * 1024) return warn('Berkas terlalu besar. Pilih berkas hingga 10 MB.')
    try {
      const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
      if (current !== generation.current) return
      const signature = (v: number[]) => v.every((x, i) => bytes[i] === x)
      const pdf = file.type === 'application/pdf' && signature([37, 80, 68, 70, 45])
      if (
        !pdf &&
        !(file.type === 'image/jpeg' && signature([255, 216, 255])) &&
        !(file.type === 'image/png' && signature([137, 80, 78, 71, 13, 10, 26, 10]))
      )
        return warn('Isi berkas tidak cocok. Gunakan PDF, JPEG, atau PNG.')
      if (!pdf) (await createImageBitmap(file)).close()
      if (current !== generation.current) return
      setPdf(pdf)
      preview(URL.createObjectURL(file))
      change(fileChannel)
    } catch {
      if (current === generation.current) warn('Berkas tidak bisa dibaca. Pilih berkas lain.')
    }
  }
  return (
    <div className="evidence">
      <p>
        {owner
          ? 'Wajib menunjukkan dasar akses dan izin pemilik. Petugas memeriksa batas serta masa izin saat survei.'
          : 'Wajib menunjukkan catatan pemeriksaan identitas oleh petugas. Pengalaman boleh dijelaskan secara lisan.'}
      </p>
      <small>
        Latihan saja. Jangan unggah KTP atau dokumen asli. Berkas contoh hanya ditinjau di layar ini. Yang
        dicatat hanya cara pemeriksaan.
      </small>
      {value ? (
        <div className="inset">
          <b>Pratinjau · {value}</b>
          {url ? (
            pdf ? (
              <object aria-label="Pratinjau dokumen PDF" data={url} type="application/pdf">
                <a className="link" href={url} target="_blank" rel="noreferrer">
                  Buka pratinjau PDF
                </a>
              </object>
            ) : (
              <img src={url} alt="Bukti pilihan Anda" />
            )
          ) : value === fileChannel ? (
            <p>Pilih ulang berkas untuk melihat pratinjau.</p>
          ) : value.startsWith('Contoh') ? (
            <div className="permit">
              <small>CONTOH · {owner ? 'Izin pemilik' : 'Catatan petugas'}</small>
              <strong>{owner ? 'Akses kebun' : 'Identitas sesuai'}</strong>
              <span>
                Berlaku hingga <b className={value === demoProof ? 'blurred' : ''}>31 Desember 2027</b>
              </span>
            </div>
          ) : (
            <p>Petugas P-01 akan mencocokkan arsip saat kunjungan.</p>
          )}
          <div className="actions">
            <Button type="button" variant="outline" onClick={() => pick('')}>
              Ganti
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                ref('')
                pick('')
              }}
            >
              <Trash2 data-icon="inline-start" />
              Hapus
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="actions">
            <Button type="button" onClick={() => pick(owner ? clearProof : 'Contoh catatan identitas')}>
              Gunakan contoh jelas
            </Button>
            {owner && (
              <Button type="button" variant="outline" onClick={() => pick(demoProof)}>
                Coba izin buram
              </Button>
            )}
          </div>
          <div className="two">
            <label className="file">
              <Camera /> Ambil foto
              <input
                type="file"
                capture="environment"
                accept="image/jpeg,image/png"
                onChange={(e) => {
                  void choose(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
            <label className="file">
              <FileUp /> Pilih berkas
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                onChange={(e) => {
                  void choose(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          <small>PDF, JPEG atau PNG hingga 10 MB.</small>
          <details>
            <summary>
              Periksa di koperasi <ChevronDown />
            </summary>
            <label>
              Rujukan arsip{' '}
              <input
                maxLength={40}
                placeholder="Misalnya AR-01"
                value={archive}
                onChange={(e) => ref(e.target.value)}
              />
            </label>
            <Button
              type="button"
              disabled={!archive.trim()}
              onClick={() => pick('Pemeriksaan langsung · P-01 · ' + archive.trim())}
            >
              Pakai rujukan arsip
            </Button>
          </details>
        </>
      )}
      {error && <Note kind="warn" title={error} />}
    </div>
  )
}
function Code({ verify }: { verify: () => void }) {
  const [code, set] = useState({ value: '', end: 0 })
  const [warning, warn] = useState('')
  const [input, text] = useState('')
  const [gate, save] = useStored('otp-gate', { count: 0, until: 0 })
  const [phone, number] = useState('')
  function check() {
    if (gate.until > Date.now())
      return warn('Tunggu hingga ' + dateTime(gate.until) + ' untuk mencoba lagi.')
    if (code.end < Date.now()) return warn('Kode kedaluwarsa. Minta kode baru.')
    if (input === code.value) {
      save({ count: 0, until: 0 })
      verify()
      return
    }
    const count = gate.count + 1
    save(count >= 5 ? { count: 0, until: Date.now() + 900000 } : { count, until: 0 })
    warn(
      count >= 5 ? 'Lima kali salah. Tunggu 15 menit.' : 'Kode salah. Sisa ' + (5 - count) + ' percobaan.',
    )
  }
  return (
    <div className="inset">
      <label>
        Nomor contoh · Wajib
        <input
          type="tel"
          placeholder="081200000000"
          value={phone}
          onChange={(e) => {
            number(e.target.value)
            set({ value: '', end: 0 })
          }}
        />
      </label>
      <Button
        type="button"
        onClick={() => {
          if (!/^08\d{8,11}$/.test(phone)) return warn('Gunakan nomor contoh 10 sampai 13 digit mulai 08.')
          if (gate.until > Date.now()) return warn('Tunggu hingga ' + dateTime(gate.until) + '.')
          warn('')
          text('')
          set({ value: String(Math.floor(100000 + Math.random() * 900000)), end: Date.now() + 300000 })
        }}
      >
        Minta kode simulasi
      </Button>
      {code.value && (
        <>
          <p>
            Kode latihan <b>{code.value}</b> berlaku lima menit. Tidak ada SMS.
          </p>
          <label>
            Masukkan kode
            <input inputMode="numeric" maxLength={6} value={input} onChange={(e) => text(e.target.value)} />
          </label>
          <Button type="button" onClick={check}>
            Verifikasi kode
          </Button>
        </>
      )}
      {warning && <Note kind="warn" title={warning} />}
    </div>
  )
}

export function Enroll({ entries, save, online }: Inbox) {
  const [draft, put, saved] = useStored<Record<string, string>>(formKey, blank)
  const [verified, verify] = useState(false)
  const [error, warn] = useState('')
  const [status, say] = useState('')
  const [cancel, ask] = useState(false)
  const owner = draft.role === 'Pemilik'
  const step = Number(draft.step)
  const result = entries.find((e) => e.id === draft.id)
  const codeNeeded = draft.contact === 'nomor' && !verified
  const update = (changes: Record<string, string>) => {
    put({ ...draft, ...changes, last: String(Date.now()) })
    warn('')
    say('')
  }
  const f = field(draft, update)
  const detail = owner
    ? 'Petak ' +
      draft.block +
      ' · luas efektif ' +
      draft.effective +
      ' dari ' +
      draft.area +
      ' ha · umur sawit ' +
      draft.age +
      ' tahun · ' +
      draft.marker
    : 'Kapasitas ' + draft.capacity + ' ha · jangkauan ' + draft.radius + ' km · ' + draft.experience
  const summary = [
    draft.name,
    draft.role,
    'KDMP-01',
    draft.contact === 'petugas' ? 'Lewat petugas P-01' : 'Nomor contoh',
    detail,
    draft.start + ' sampai ' + draft.end,
    draft.proof,
  ].join('. ')
  useEffect(() => () => window.speechSynthesis?.cancel(), [])
  useEffect(() => {
    if (error) {
      const message = document.getElementById('form-error')
      message?.focus({ preventScroll: true })
      message?.scrollIntoView({ block: 'center' })
    }
  }, [error])
  function reset() {
    put(blank)
    verify(false)
    warn('')
    ask(false)
    say('')
    top()
  }
  function jump(i: number) {
    update({ step: String(i) })
    top()
  }
  function send(e: FormEvent) {
    e.preventDefault()
    if (codeNeeded) {
      jump(1)
      warn('Verifikasi kode dulu atau pilih petugas.')
      return
    }
    if (step === 1 && !draft.name?.trim()) return warn('Isi nama panggilan.')
    if (step === 2) {
      if (owner && (!draft.block?.trim() || !draft.marker?.trim()))
        return warn('Lengkapi kode blok dan petunjuk jalan.')
      if (
        owner &&
        (!parseArea(draft.area) ||
          !parseArea(draft.effective) ||
          parseArea(draft.effective)! > parseArea(draft.area)!)
      )
        return warn('Luas harus positif. Luas efektif tidak boleh lebih besar dari luas petak.')
      if (!owner && (!parseArea(draft.capacity) || !parseArea(draft.radius)))
        return warn('Isi kapasitas dan jangkauan dengan angka lebih dari nol.')
      if (draft.start >= draft.end) return warn('Tanggal selesai harus setelah tanggal mulai.')
    }
    if (step === 3 && !draft.proof) return warn('Pilih bukti contoh atau pemeriksaan di koperasi.')
    if (step < 4) return jump(step + 1)
    const all = getLocal(registrationKey, entries)
    const ref = draft.ref?.trim().toUpperCase()
    const duplicate = all.find((e) => e.details === summary)
    let serial = all.length + 2
    const nextNumber = () => 'REG-' + String(serial++).padStart(3, '0')
    let id = ref || duplicate?.id || nextNumber()
    if (!ref && !duplicate) while (all.some((e) => e.id === id)) id = nextNumber()
    const match = all.find((e) => e.id === id)
    if (match && match.details !== summary)
      return warn('Nomor formulir sudah digunakan. Ubah nomor atau lihat Dokumen saya.')
    if (
      !match &&
      owner &&
      all.some(
        (e) =>
          e.block === draft.block.trim().toUpperCase() &&
          e.details.includes(draft.start + ' sampai ' + draft.end),
      )
    )
      return warn('Petak ini sudah diajukan untuk periode yang sama. Periksa riwayat di Dokumen saya.')
    if (!match)
      save([
        {
          id,
          name: draft.name,
          block: owner ? draft.block.trim().toUpperCase() : 'Penggarap',
          owner,
          details: summary,
          created: Date.now(),
          proofs: [proof(draft.proof, online)],
        },
        ...all,
      ])
    put({ ...blank, id })
    top()
  }
  if (result) {
    const item = result.proofs.at(-1)!
    return (
      <section className="box panel pile">
        <Tag>{result.id}</Tag>
        <h2>{item.received ? 'Diterima koperasi · Simulasi' : 'Tersimpan di perangkat'}</h2>
        <p>{dateTime(item.received ?? item.at)} · Pemeriksa petugas lapangan P-01</p>
        <Note title={item.received ? item.state : 'Menunggu jaringan'}>
          {item.received
            ? 'Buka Dokumen saya untuk memantau hasil pemeriksaan.'
            : 'Saat kembali daring, simulasi melanjutkan pengiriman dengan nomor yang sama.'}
        </Note>
        <div className="actions">
          <Action to="dokumen">Dokumen saya</Action>
          <Action to="lapangan" kind="outline">
            Coba jadi pemeriksa
          </Action>
          <button className="link" onClick={reset}>
            Daftar lagi
          </button>
        </div>
      </section>
    )
  }
  return (
    <div className="split">
      <form className="panel box pile" onSubmit={send}>
        <div className="rowline">
          <Tag>Langkah {step} dari 4</Tag>
          <small>{online ? 'Simulasi' : 'Luring'}</small>
        </div>
        <Progress aria-label="Tahap pendaftaran" value={step * 25} />
        <motion.div
          key={step}
          initial={{ x: 8 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.22 }}
          className="pile"
        >
          <h2>{names[step - 1]}</h2>
          {step === 1 && (
            <>
              <p>Pakai nama rekaan. Data isian tersimpan di peramban perangkat ini.</p>
              <Button type="button" variant="secondary" onClick={() => update(sample)}>
                Isi dengan data contoh
              </Button>
              <label>
                Desa dan koperasi · Wajib
                <select>
                  <option>Desa Makmur · KDMP-01</option>
                </select>
              </label>
              <div className="two">
                {f('name', 'Nama panggilan · Wajib')}
                <label>
                  Peran · Wajib
                  <select value={draft.role} onChange={(e) => update({ role: e.target.value, proof: '' })}>
                    <option>Pemilik</option>
                    <option>Penggarap</option>
                  </select>
                </label>
              </div>
              <label>
                Jalur kontak · Wajib
                <select
                  value={draft.contact}
                  onChange={(e) => {
                    verify(false)
                    update({ contact: e.target.value })
                  }}
                >
                  <option value="petugas">Daftar lewat petugas</option>
                  <option value="nomor">Nomor sendiri · Simulasi</option>
                </select>
              </label>
              {codeNeeded ? (
                <Code
                  verify={() => {
                    verify(true)
                    warn('')
                  }}
                />
              ) : draft.contact === 'nomor' ? (
                <Note kind="ok" title="Nomor contoh terverifikasi" />
              ) : (
                <small>Petugas P-01 akan mencocokkan identitas dan mencatat kunjungan.</small>
              )}
              <label>
                <input
                  type="checkbox"
                  required
                  checked={draft.consent === 'ya'}
                  onChange={(e) => update({ consent: e.target.checked ? 'ya' : '' })}
                />
                Saya setuju data contoh dipakai untuk latihan di perangkat ini. Wajib.
              </label>
            </>
          )}
          {step === 2 && (
            <>
              <small>Semua kolom wajib. Gunakan koma atau titik untuk desimal.</small>
              <div className="two">
                {owner ? (
                  <>
                    {f('block', 'Kode blok')}
                    {f('age', 'Umur sawit (tahun)', 'number', { min: 0, max: 100 })}
                    {f('area', 'Luas petak (ha)', 'text', { inputMode: 'decimal' })}
                    {f('effective', 'Luas efektif (ha)', 'text', { inputMode: 'decimal' })}
                  </>
                ) : (
                  <>
                    {f('capacity', 'Kapasitas (ha)')}
                    {f('radius', 'Jangkauan (km)')}
                  </>
                )}
                {f('start', 'Tanggal mulai', 'date')}
                {f('end', 'Batas akses atau kerja', 'date')}
              </div>
              {owner
                ? f('marker', 'Petunjuk jalan dan batas petak')
                : f('experience', 'Pengalaman menggarap')}
              {owner && (draft.start > '2027-01-01' || draft.end < '2027-05-31') && (
                <Note title="Periode belum mencakup musim M-01" kind="warn">
                  Petugas perlu memeriksa musim berikutnya.
                </Note>
              )}
            </>
          )}
          {step === 3 && (
            <Evidence owner={owner} value={draft.proof} change={(v) => update({ proof: v })} />
          )}
          {step === 4 && (
            <>
              <p>{summary}</p>
              <small>
                Pemeriksa P-01 akan memeriksa kelengkapan dan mencocokkan bukti. Pengajuan belum menambah
                kuota.
              </small>
              <div className="actions">
                {'speechSynthesis' in window && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      speechSynthesis.cancel()
                      const u = new SpeechSynthesisUtterance(summary)
                      u.lang = 'id-ID'
                      u.onerror = () => say('Suara tidak tersedia. Minta petugas membacakan ringkasan.')
                      speechSynthesis.speak(u)
                    }}
                  >
                    <Volume2 data-icon="inline-start" />
                    Bacakan ringkasan
                  </Button>
                )}
                <button type="button" className="link" onClick={() => jump(1)}>
                  Ubah
                </button>
              </div>
              {f('ref', 'Nomor formulir kertas (opsional)', 'text', {
                required: false,
                placeholder: 'Otomatis jika kosong',
                pattern: '[A-Za-z0-9\\-]{3,24}',
              })}
            </>
          )}
        </motion.div>
        {error && (
          <div tabIndex={-1} id="form-error">
            <Note kind="warn" title={error} />
          </div>
        )}
        <div className="actions">
          <Button type="submit">
            {step === 4 ? 'Kirim' : 'Lanjut'}
            <ArrowRight data-icon="inline-end" />
          </Button>
          {step > 1 && (
            <Button type="button" variant="outline" onClick={() => jump(step - 1)}>
              Kembali satu langkah
            </Button>
          )}
        </div>
        <div className="rowline">
          <button
            type="button"
            className="link"
            onClick={() => {
              put({ ...draft, last: String(Date.now()) })
              say('Draf disimpan. Anda bisa kembali ke langkah ini.')
            }}
          >
            <Save />
            Simpan sementara
          </button>
          <button type="button" className="link" onClick={() => ask(!cancel)}>
            Batal
          </button>
        </div>
        {!saved ? (
          <Note kind="warn" title="Penyimpanan tidak tersedia. Draf hanya berlaku di layar ini." />
        ) : (
          <small role="status">
            {status ||
              (draft.last
                ? 'Tersimpan di perangkat · ' + dateTime(+draft.last)
                : 'Draf akan disimpan di perangkat ini.')}
          </small>
        )}
        {cancel && (
          <div className="inset">
            <p>Hapus draf ini?</p>
            <div className="actions">
              <Button type="button" onClick={reset}>
                Hapus draf
              </Button>
              <Button type="button" variant="outline" onClick={() => ask(false)}>
                Tetap mengisi
              </Button>
            </div>
          </div>
        )}
      </form>
      <aside className="box panel pile">
        <h2>Pengajuan saya</h2>
        {names.map((title, i) => (
          <div className={'step-name ' + (i + 1 === step ? 'now' : '')} key={title}>
            <span>{i + 1 < step ? <Check /> : i + 1}</span>
            {title}
          </div>
        ))}
        <small>
          Tanpa jaringan, simpan nomor formulir agar petugas bisa melanjutkan tanpa pengajuan ganda.
        </small>
        <Action to="formulir" kind="outline">
          Formulir kertas
        </Action>
      </aside>
    </div>
  )
}

export function Documents({ entries, save, online, officer = false }: Inbox & { officer?: boolean }) {
  return (
    <div className="pile">
      <div className="rowline">
        <p>
          {officer
            ? 'Tugas P-01 · Cek kelengkapan dan masa berlaku sebelum survei.'
            : 'Bukti izin dan pemeriksaan anggota · KDMP-01'}
        </p>
        <Action kind="outline" to={officer ? 'dokumen' : 'lapangan'}>
          {officer ? 'Lihat sebagai pekebun' : 'Coba jadi pemeriksa'}
        </Action>
      </div>
      {entries.map((item) => (
        <Case
          key={item.id}
          {...{ item, officer, online }}
          update={(changed) => save(entries.map((v) => (v.id === item.id ? changed : v)))}
        />
      ))}
      <Action to={officer ? 'risiko' : 'daftar'}>
        {officer ? 'Lihat tugas lapangan' : 'Daftar anggota'}
      </Action>
    </div>
  )
}
function Case({
  item,
  update,
  officer,
  online,
}: {
  item: Entry
  update: (v: Entry) => void
  officer: boolean
  online: boolean
}) {
  const [newProof, pick] = useState('')
  const [reason, note] = useState('')
  const [error, warn] = useState('')
  const p = item.proofs.at(-1)!
  const version = item.proofs.length
  const revise = p.state === 'Perlu perbaikan' || p.state === 'Ditolak'
  const review = p.state === 'Diperiksa' || p.state === 'Keberatan'
  function decide(state: Proof['state']) {
    const explanation =
      reason.trim() || (p.channel === demoProof && state === 'Perlu perbaikan' ? blurry : '')
    if (!explanation && ['Ditolak', 'Perlu perbaikan', 'Keberatan'].includes(state))
      return warn('Tulis alasan agar pengirim atau pemeriksa dapat menindaklanjuti.')
    warn('')
    note('')
    update(
      replaceLatest(
        item,
        state === 'Keberatan'
          ? { state, appeal: explanation }
          : { state, reason: explanation, decision: Date.now() },
      ),
    )
  }
  return (
    <section className="box panel pile">
      <div className="rowline">
        <h2>
          {item.block} · {item.name}
        </h2>
        <Tag gold={revise}>{p.received ? p.state : 'Tersimpan di perangkat'}</Tag>
      </div>
      <small>
        {item.id} · Bukti {item.owner ? 'akses dan izin' : 'identitas'} · Versi {version} · {p.channel}
      </small>
      <p>{item.details}</p>
      {!p.received ? (
        <Note title="Menunggu jaringan">Belum diterima koperasi. Anda tidak perlu mengirim ulang.</Note>
      ) : (
        <>
          {p.reason && (
            <Note
              kind={revise ? 'warn' : 'info'}
              title={revise ? 'Alasan pemeriksa' : 'Catatan pemeriksaan'}
            >
              {p.reason}
            </Note>
          )}
          {p.appeal && <Note title="Keberatan anggota">{p.appeal}</Note>}
          {!officer && revise && (
            <>
              <Evidence value={newProof} change={pick} owner={item.owner} />
              <div className="actions">
                <Button
                  disabled={!newProof}
                  onClick={() => {
                    update({ ...item, proofs: [...item.proofs, proof(newProof, online)] })
                    pick('')
                    warn('')
                  }}
                >
                  Kirim versi {version + 1}
                </Button>
                <a className="link" href="#bantuan">
                  Minta bantuan
                </a>
              </div>
              <details>
                <summary>
                  Ajukan keberatan <ChevronDown />
                </summary>
                <label>
                  Alasan keberatan
                  <textarea value={reason} onChange={(e) => note(e.target.value)} />
                </label>
                <Button onClick={() => decide('Keberatan')}>Kirim keberatan</Button>
              </details>
            </>
          )}
          {!officer && p.state === 'Dikirim' && (
            <Note title={'Versi ' + version + ' diterima'} kind="ok">
              Tunggu pemeriksaan petugas. Anda tidak perlu mendaftarkan kebun lagi.
            </Note>
          )}
          {officer && p.state === 'Dikirim' && (
            <Button onClick={() => decide('Diperiksa')}>Periksa bukti</Button>
          )}
          {officer && review && (
            <>
              {p.channel === demoProof && (
                <Note kind="warn" title="Izin buram">
                  {blurry}
                </Note>
              )}
              <label>
                Catatan {p.state === 'Keberatan' ? 'pemeriksa kedua P-02' : 'petugas P-01'}
                <textarea
                  placeholder="Alasan wajib untuk penolakan atau perbaikan"
                  value={reason}
                  onChange={(e) => note(e.target.value)}
                />
              </label>
              <div className="actions">
                <Button disabled={p.channel === demoProof} onClick={() => decide('Terverifikasi')}>
                  Verifikasi bukti
                </Button>
                <Button variant="outline" onClick={() => decide('Perlu perbaikan')}>
                  Minta perbaikan
                </Button>
                <Button variant="ghost" onClick={() => decide('Ditolak')}>
                  Tolak
                </Button>
              </div>
            </>
          )}
          {p.state === 'Terverifikasi' && (
            <Note title="Bukti sesuai" kind="ok">
              {item.owner
                ? 'Lanjutkan survei batas, luas dan masa akses bersama penyuluh.'
                : 'Petugas akan mencocokkan jadwal dan kapasitas.'}
            </Note>
          )}
          {officer && revise && <p>Menunggu perbaikan dari pekebun.</p>}
        </>
      )}
      {error && <Note title={error} kind="warn" />}
      <details>
        <summary>
          Riwayat bukti ({version}) <ChevronDown />
        </summary>
        {item.proofs.map((v, i) => (
          <div className="log" key={i}>
            <b>
              {item.id}-V{i + 1} · {v.state}
            </b>
            <p>
              {v.channel} · {item.name} · {dateTime(v.at)}
            </p>
            <small>
              {v.received ? 'Diterima koperasi ' + dateTime(v.received) : 'Belum diterima'}
              {v.decision ? ' · ' + (v.appeal ? 'P-02' : 'P-01') + ' · ' + dateTime(v.decision) : ''}
            </small>
            {v.reason && <p>{v.reason}</p>}
            {v.appeal && <p>Keberatan · {v.appeal}</p>}
          </div>
        ))}
      </details>
    </section>
  )
}
