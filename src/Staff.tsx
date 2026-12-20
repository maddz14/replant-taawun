import { useEffect, useState, useRef, type ReactNode, type FormEvent } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  LogOut,
  RotateCcw,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { dateTime, getLocal, Intro, PrintButton, setLocal } from './ui'
import { plots, n, currency, eligible, reason } from './data.ts'
import {
  apply,
  seed,
  summary,
  fee,
  describe,
  included,
  type Simulation,
  type Command,
  type Match,
} from './cooperative.ts'
import './staff.css'
import { Village } from './Village'
import { Compare, ExportCash } from './Market'
import { villagePages, go, type Page, type VillagePage } from './ui'

type Model = {
  s: Simulation
  q: ReturnType<typeof summary>
  run: (cmd: Command) => void
  next: (index: number) => void
}
type Values = Record<string, string>
const stages = ['Petak', 'Akad', 'Panen', 'Hak anggota', 'Laporan']
const storeKey = 'kdmp-v1'
const latest = () => getLocal<Simulation | null>(storeKey, null)
function submit(e: FormEvent<HTMLFormElement>, callback: (values: Values) => void) {
  e.preventDefault()
  callback(Object.fromEntries(new FormData(e.currentTarget)) as Values)
}
function Field({
  name,
  label,
  value = '',
  type = 'text',
  min = 0,
  max,
  required = true,
}: {
  name: string
  label: string
  value?: string | number
  type?: string
  min?: number | string
  max?: number
  required?: boolean
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        type={type}
        defaultValue={value}
        required={required}
        min={min}
        max={max}
        maxLength={180}
      />
    </label>
  )
}
function Tick({ children }: { children: ReactNode }) {
  return (
    <label className="tick">
      <input type="checkbox" required />
      {children}
    </label>
  )
}
function Pair({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl>
      {items.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
function Next({ model, i }: { model: Model; i: number }) {
  return (
    <button className="btn primary" onClick={() => model.next(i)}>
      Lanjut ke {stages[i].toLocaleLowerCase('id-ID')}
      <ArrowRight />
    </button>
  )
}
function Form({
  children,
  title,
  action,
  save,
}: {
  children: ReactNode
  title?: string
  action: string
  save: (form: Values) => void
}) {
  return (
    <form className="subform" onSubmit={(e) => submit(e, save)}>
      {title && <h3>{title}</h3>}
      {children}
      <button type="submit" className="btn primary">
        {action}
      </button>
    </form>
  )
}
export default function Staff({ page }: { page: Page }) {
  const [example] = useState(() => seed(true))
  const [empty] = useState(() => seed(false))
  const [state, update] = useState(latest)
  const [logged, login] = useState(false)
  const [stage, move] = useState(0)
  const [reset, ask] = useState(false)
  const [message, notify] = useState('')
  const [error, alert] = useState('')
  const [volatile, unsaved] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (message) {
      const stop = setTimeout(() => notify(''), 5000)
      return () => clearTimeout(stop)
    }
  }, [message])
  function next(i: number) {
    move(i)
    notify('')
    alert('')
    ask(false)
    requestAnimationFrame(() => {
      stageRef.current?.focus({ preventScroll: true })
      stageRef.current?.scrollIntoView({ block: 'start' })
    })
  }
  function store(s: Simulation) {
    unsaved(!setLocal(storeKey, s))
    update(s)
  }
  function begin(ready: boolean) {
    store(seed(ready))
    login(true)
    next(0)
  }
  const current = state ?? (page === 'kalender' ? empty : example)
  // Recompute displayed free capacity as soon as a timed quote expires.
  const [, refreshQuota] = useState(0)
  useEffect(() => {
    if (!state?.heldUntil || state.active || state.heldUntil <= Date.now()) return
    const timeout = setTimeout(() => refreshQuota((v) => v + 1), state.heldUntil - Date.now() + 60)
    return () => clearTimeout(timeout)
  }, [state?.heldUntil, state?.active])
  function run(cmd: Command) {
    const commit = () => {
      try {
        const other = latest()
        if (!volatile && other && current.revision !== other.revision) {
          update(other)
          throw new Error(
            'Data berubah di tab lain. Tinjau angka terbaru. Kuota bebas ' +
              n(summary(other).free) +
              ' kg.',
          )
        }
        const fresh = apply(current, cmd)
        store(fresh)
        alert('')
        notify(fresh.history.at(-1)!.note)
        if (fresh.closed) next(4)
        else if (
          ['draft', 'activate', 'lot', 'send', 'receive', 'wage', 'accept', 'cost'].includes(cmd.kind)
        ) {
          requestAnimationFrame(() => stageRef.current?.scrollIntoView({ block: 'start' }))
        }
      } catch (e) {
        notify('')
        alert((e as Error).message)
        requestAnimationFrame(() =>
          document.getElementById('staff-error')?.scrollIntoView({ block: 'center' }),
        )
      }
    }
    if (navigator.locks) void navigator.locks.request('replant-kdmp', commit)
    else commit()
  }
  function exit() {
    login(false)
    ask(false)
    alert('')
    notify('')
    window.scrollTo(0, 0)
  }
  const start = (
    <div className="actions">
      <button className="btn primary" onClick={() => begin(false)}>
        Mulai dari pemeriksaan
      </button>
      <button className="btn outline" onClick={() => begin(true)}>
        Buka contoh 5 ha
      </button>
    </div>
  )
  if (page in villagePages) {
    function resume(i: number) {
      if (!state) store(current)
      login(true)
      go('pengurus')
      next(i)
    }
    return (
      <Village
        page={page as VillagePage}
        model={{ s: current, q: summary(current), run, next: resume }}
        message={message}
        error={error}
        volatile={volatile}
      />
    )
  }
  if (!logged || !state)
    return (
      <>
        <Intro
          title="Simulasi pengurus KDMP"
          desc="Latihan satu musim tanam jagung di Koperasi Desa Merah Putih."
        />
        <section className="box panel login">
          <div className="overline">
            <UsersRound />
            Musim M-01 · Data contoh
          </div>
          <h2>Masuk sebagai petugas</h2>
          {state ? (
            <>
              <p>
                Latihan tersimpan pada {dateTime(state.history.at(-1)!.at)}. Anda dapat melanjutkan dari
                catatan terakhir.
              </p>
              <div className="actions">
                <button
                  className="btn primary"
                  onClick={() => {
                    login(true)
                    next(state.closed ? 4 : stage)
                  }}
                >
                  Lanjutkan simulasi
                  <ArrowRight />
                </button>
                <button className="link" onClick={() => ask(!reset)}>
                  Mulai ulang
                </button>
              </div>
              {reset && (
                <div className="notice caution">
                  <p>Latihan baru akan mengganti catatan simulasi ini di perangkat Anda.</p>
                  {start}
                </div>
              )}
            </>
          ) : (
            <>
              <p>
                Mulai dengan memeriksa izin dan mencocokkan penggarap, atau buka contoh 5 ha dengan tiga
                petak yang sudah disetujui. Coba batalkan akses A02 dan lihat perubahan volume.
              </p>
              {start}
            </>
          )}
        </section>
        <div className="actions extras">
          <a href="#lapangan" className="link">
            Antrean bukti
          </a>
          <a href="#kalender" className="link">
            Kalender kebun
          </a>
          <a href="#bursa" className="link">
            Bursa jagung
          </a>
          <a href="#risiko" className="link">
            Kotak masuk
          </a>
        </div>
        <aside className="hint">
          <ShieldCheck />
          Semua peran dimainkan di perangkat ini tanpa akun. Gunakan data rekaan. Simulasi ini tidak membuat
          akad, mengirim uang, atau menghubungi pihak lain.
        </aside>
      </>
    )
  const s = state,
    q = summary(s),
    model = { s, q, next, run }
  const phase = s.closed
    ? 'Selesai'
    : s.active
      ? 'Aktif'
      : s.board && s.buyer
        ? 'Cek bukti'
        : s.order
          ? 'Tinjau'
          : 'Draf'
  return (
    <>
      <div className="stafftop">
        <div>
          <div className="overline">Latihan KDMP · M-01</div>
          <h1>Simulasi pengurus</h1>
        </div>
        <button className="link no-print" onClick={exit}>
          <LogOut />
          Keluar
        </button>
      </div>
      <div className="dashboard" aria-live="polite">
        {[
          ['Pesanan SAL-01', phase],
          ['Uang pembeli', s.active ? currency(q.cashIn) : q.current ? 'Perlu diperiksa' : 'Belum masuk'],
          ['Jagung diterima', n(q.received) + ' kg'],
          ['Hak penggarap', s.wage.status],
        ].map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <b>{value}</b>
          </div>
        ))}
      </div>
      {q.changed && (
        <div className="notice caution" role="alert">
          <h3>Lahan berubah setelah akad</h3>
          <p>
            Volume akad tetap {n(s.order!.kg / 1000)} ton. Batas baru {n(q.proposal)} ton. Hubungi pembeli
            dan periksa sumber pengganti bersama pengurus.
          </p>
        </div>
      )}
      <div className="actions extras no-print">
        <a href="#lapangan" className="link">
          Antrean bukti
        </a>
        <a href="#kalender" className="link">
          Kalender
        </a>
        <a href="#bursa" className="link">
          Bursa jagung
        </a>
        <a href="#risiko" className="link">
          Risiko{' '}
          {s.active && s.lots.length > 0 && q.shortage > 0 ? '· Kurang ' + n(q.shortage) + ' kg' : ''}
        </a>
        <a href="#kas" className="link">
          Buku kas
        </a>
      </div>
      <div className="stage" ref={stageRef} tabIndex={-1}>
        <div className="tabs no-print" role="group" aria-label="Tahap simulasi">
          {stages.map((title, i) => (
            <button key={title} aria-pressed={i === stage} onClick={() => next(i)}>
              {i + 1}. {title}
            </button>
          ))}
        </div>
        {volatile && (
          <div className="notice caution">
            Penyimpanan perangkat tidak tersedia. Catatan hanya berlaku selama sesi ini.
          </div>
        )}
        {error && (
          <div className="notice caution" id="staff-error" role="alert">
            {error}
          </div>
        )}
        {s.closed && (
          <div className="notice">
            <h2>Simulasi selesai</h2>Catatan terkunci. Laporan dapat dicetak.
          </div>
        )}
        <div className="work-area" key={stage}>
          {stage === 0 && <Parcels model={model} />}
          {stage === 1 && <Contract model={model} />}
          {stage === 2 && <Harvest model={model} />}
          {stage === 3 && <Rights model={model} />}
          {stage === 4 && <Report model={model} />}
        </div>
        <div className="print-report">
          <Report model={model} printing />
        </div>
        <div className="toast" role="status">
          {message && (
            <span>
              <CheckCircle2 />
              {message}
              <button onClick={() => notify('')}>Tutup</button>
            </span>
          )}
        </div>
      </div>
      <div className="staffend no-print">
        <small>
          {volatile ? 'Sesi sementara' : 'Tersimpan di perangkat'} · {dateTime(s.history.at(-1)!.at)}
        </small>
        <button className="link" onClick={() => ask(!reset)}>
          <RotateCcw />
          Mulai ulang
        </button>
      </div>
      {reset && (
        <div className="notice caution">
          <h3>Ganti latihan saat ini?</h3>
          <p>Catatan akan diganti jika Anda memilih latihan baru.</p>
          {start}
          <button className="link" onClick={() => ask(false)}>
            Kembali ke latihan
          </button>
        </div>
      )}
    </>
  )
}

function MatchEditor({ m, model }: { m: Match; model: Model }) {
  const { s, run } = model
  const [cancel, toggle] = useState(false)
  const denied = m.owner === 'Menolak' || m.worker === 'Menolak'
  if (s.closed) return <p>Catatan telah dikunci.</p>
  if (!m.proof || denied || m.withdrawn)
    return (
      <>
        {denied && <p>Kecocokan ditolak. Pilih calon lain tanpa mengubah pilihan pada petak lain.</p>}
        <Form
          title="Periksa izin dan cocokkan penggarap"
          action="Simpan pemeriksaan"
          save={(v) => run({ kind: 'check', code: m.code, proof: v.proof, grower: v.grower })}
        >
          <div className="two">
            <Field name="proof" label="Kode bukti izin" value={'IZ-' + m.code} />
            <label>
              Calon penggarap
              <select name="grower" defaultValue={denied ? 'G-04' : m.grower}>
                {['G-01', 'G-02', 'G-03', 'G-04', 'G-05']
                  .filter((x) => !denied || x !== m.grower)
                  .map((x) => (
                    <option key={x}>{x}</option>
                  ))}
              </select>
            </label>
          </div>
          <p>
            Calon berasal dari desa yang sama dan berpengalaman menanam jagung. Kapasitas tiap calon 2,5 ha
            untuk satu petak per musim.
          </p>
          <Tick>Izin berlaku Januari–Mei 2027. Akses cukup dan batas petak tidak tumpang tindih.</Tick>
        </Form>
      </>
    )
  return (
    <>
      <p>
        Bukti {m.proof} · Pemilik P-{m.code} · Penggarap {m.grower}
      </p>
      <p>
        Januari–Mei 2027. KDMP menanggung sarana produksi dan risiko kekurangan pasokan. Pemilik memberi
        akses tanpa biaya dan tetap memegang hak tanah. Penggarap menerima Rp120.000 per hari kerja
        terverifikasi, dibayar 31 Mei 2027.
      </p>
      <p>Bacakan ketentuan ini. Kedua pihak boleh menolak atau memilih calon lain.</p>
      {(['owner', 'worker'] as const).map((side) => (
        <div key={side} className="decision">
          <strong>
            {side === 'owner' ? 'Pemilik' : 'Penggarap'} · {m[side]}
          </strong>
          {m[side] === 'Menunggu' && (
            <div className="actions">
              {(['Setuju', 'Menolak'] as const).map((choice) => (
                <button
                  key={choice}
                  className={'btn ' + (choice === 'Setuju' ? 'primary' : 'outline')}
                  onClick={() => run({ kind: 'decision', code: m.code, side, choice })}
                >
                  {choice}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {included(m) && (
        <>
          <button className="link" onClick={() => toggle(!cancel)}>
            Batalkan akses {m.code}
          </button>
          {cancel && (
            <Form
              action="Konfirmasi pembatalan"
              save={(v) => {
                run({ kind: 'cancel', code: m.code, reason: v.reason })
                toggle(false)
              }}
            >
              <Field name="reason" label="Alasan pembatalan" value="Pemilik menarik izin akses" />
              <p>
                {s.active
                  ? 'Akad tetap terkunci. Periksa risiko kekurangan pasokan.'
                  : 'Usulan dihitung ulang. Persetujuan draf sebelumnya tidak berlaku.'}
              </p>
            </Form>
          )}
        </>
      )}
    </>
  )
}
function Parcels({ model }: { model: Model }) {
  const { s, q, run } = model
  return (
    <div className="staff-grid">
      <section className="box panel">
        <h2>Periksa petak</h2>
        <p>Pilih petak untuk memeriksa izin, mencatat keputusan, atau membatalkan akses.</p>
        {plots.map((p) => {
          const m = s.matches.find((x) => x.code === p.code)
          const ok = m && included(m)
          const status = !m
            ? reason(p)
            : m.withdrawn
              ? 'Akses batal'
              : !m.proof
                ? 'Perlu pemeriksaan'
                : ok
                  ? 'Keduanya setuju'
                  : m.owner === 'Menolak' || m.worker === 'Menolak'
                    ? 'Pilih calon lain'
                    : 'Minta persetujuan'
          return (
            <details className="parcel" key={p.code}>
              <summary>
                <span>
                  {p.code} · {n(p.area)} ha<small className={ok ? 'good' : 'wait'}>{status}</small>
                </span>
                <ChevronDown />
              </summary>
              <div>
                <h3>
                  Blok {p.block} · {p.months} bulan
                </h3>
                {m ? (
                  <MatchEditor model={model} m={m} />
                ) : (
                  <p>
                    {eligible(p)
                      ? ''
                      : p.permission
                        ? 'Perlu lima bulan untuk budidaya dan cadangan.'
                        : 'Belum ada izin pemilik. Minta konfirmasi lebih dulu.'}{' '}
                    Petak tidak masuk hitungan.
                  </p>
                )}
              </div>
            </details>
          )
        })}
      </section>
      <aside className="box panel tally">
        <h2>Volume usulan</h2>
        <div role="status">
          <strong className="metric">{n(q.proposal)} ton</strong>
          <p>{q.codes.join(' + ') || 'Belum ada petak yang disetujui.'}</p>
          <Pair
            items={[
              ['Luas efektif', n(q.area) + ' ha'],
              ['Perkiraan panen', n(q.production) + ' ton'],
              ['Cadangan 20%', n(q.reserve) + ' ton'],
              ['Pesanan lain', n(s.prior / 1000) + ' ton'],
              [s.active || q.held ? 'Sisa kuota bebas' : 'Kuota tersedia', n(q.free / 1000) + ' ton'],
            ]}
          />
        </div>
        <small>
          Perkiraan hasil 5 ton per ha. Hanya petak terverifikasi yang disetujui kedua pihak yang dihitung.
        </small>
        {!!q.held && (
          <p>
            Ditahan untuk SAL-01 · {n(q.held)} kg sampai {dateTime(s.heldUntil!)}
          </p>
        )}
        {!s.active && q.area > 0 && (
          <details>
            <summary>
              Uji pesanan lain
              <ChevronDown />
            </summary>
            <Form action="Perbarui kuota" save={(v) => run({ kind: 'prior', kg: Number(v.kg) })}>
              <Field type="number" name="kg" label="Jumlah yang sudah dipesan (kg)" value={s.prior} />
              <small>
                Coba 8000 kg sebelum membatalkan A02. Mengubah kuota akan membatalkan persetujuan draf.
              </small>
            </Form>
            <Form
              action="Pesan kuota tambahan"
              save={(v) => run({ kind: 'reserve', kg: Number(v.reserve) })}
            >
              <Field type="number" min={1} name="reserve" label="Tambah pesanan lain (kg)" value={4000} />
              <small>
                Pengajuan yang melebihi sisa kuota ditolak. Uji dengan dua tab latihan pada peramban yang
                sama.
              </small>
            </Form>
          </details>
        )}
        {(q.remaining > 0 || s.active) && <Next i={1} model={model} />}
        {q.remaining === 0 && q.area > 0 && <p className="wait">Kuota habis. Tinjau pesanan lain.</p>}
      </aside>
    </div>
  )
}

function Contract({ model }: { model: Model }) {
  const { s, q, run } = model
  const [editing, edit] = useState(false)
  const o = s.order
  if (s.request || (!s.active && s.heldUntil))
    return (
      <section className="box panel pile">
        <h2>{s.request ? 'Permintaan pembeli' : 'Penawaran bursa'}</h2>
        <p>Perubahan harga dan pemeriksaan kelayakan dilakukan di bursa jagung.</p>
        <a className="btn primary" href="#bursa">
          Buka bursa jagung
        </a>
        {o &&
          s.heldUntil &&
          (s.heldUntil > Date.now() ? (
            <ContractApproved model={model} />
          ) : (
            <p className="wait">
              Pemesanan kuota berakhir. Kirim versi baru untuk meninjau ulang harga dan volume.
            </p>
          ))}
      </section>
    )
  if (!q.remaining && !s.active) return <Blocked model={model} step={0} />
  if (!o || editing)
    return (
      <section className="box panel">
        <h2>Draf pesanan jagung SAL-01</h2>
        <p>
          KDMP-01 dan pembeli B-01 · Kuota tersedia <b>{n(q.remaining)} kg</b>.
        </p>
        <p>Pesanan ini baru usulan. Saldo kas belum bertambah.</p>
        <Form
          action="Tinjau draf"
          save={(v) => {
            if (Number(v.kg) <= q.remaining && v.quality.trim() && v.place.trim()) edit(false)
            run({
              kind: 'draft',
              value: {
                kg: Number(v.kg),
                price: Number(v.price),
                place: v.place,
                date: v.date,
                quality: v.quality,
              },
            })
          }}
        >
          <div className="two">
            <Field
              name="kg"
              label="Volume (kg)"
              type="number"
              value={o?.kg ?? q.remaining}
              min={1}
              max={q.remaining}
            />
            <Field name="price" label="Harga per kg (Rp)" type="number" value={o?.price ?? 5000} min={1} />
            <Field name="place" label="Lokasi serah" value={o?.place ?? 'Gudang KDMP'} />
            <Field
              name="date"
              label="Tanggal serah"
              type="date"
              value={o?.date ?? '2027-05-31'}
              min="2027-05-01"
            />
          </div>
          <label>
            Spesifikasi mutu
            <textarea
              name="quality"
              rows={3}
              required
              maxLength={300}
              defaultValue={
                o?.quality ??
                'Jagung pipil kering. Kadar air maksimal 14% dan kotoran maksimal 2%. Petugas menguji sampel acak dengan alat ukur kadar air. Pisahkan yang gagal uji dan timbang ulang bersama.'
              }
            />
          </label>
          {o && <p className="wait">Perubahan memerlukan persetujuan ulang kedua pihak.</p>}
        </Form>
      </section>
    )
  return <ContractApproved model={model} edit={() => edit(true)} />
}
function ContractApproved({ model, edit }: { model: Model; edit?: () => void }) {
  const { s, q, run } = model
  const o = s.order!
  return (
    <div className="staff-grid">
      <section className="box panel">
        <div className="overline">SAL-01 · Versi {s.version}</div>
        <h2>{s.active ? 'Akad aktif dan terkunci' : 'Tinjau kesepakatan'}</h2>
        <Pair
          items={[
            ['Jagung', n(o.kg) + ' kg'],
            ['Harga per kg', currency(o.price)],
            ['Nilai akad', currency(q.total)],
            ['Serah terima', o.place],
            ['Tanggal serah', o.date],
          ]}
        />
        <p>{o.quality}</p>
        {!!o.shipping && <p>Ongkos angkut · {currency(o.shipping)}</p>}
        <Compare s={s} />
        {s.reviews
          ?.filter((v) => v.version === s.version)
          .map((r, i) => (
            <p key={i}>Telaah T-01 · {r.note}</p>
          ))}
        <p>
          KDMP menanggung risiko kekurangan pasokan. Pembeli membayar penuh saat akad. Hak penggarap dicatat
          terpisah.
        </p>
        {!s.active && edit && (
          <button className="link" onClick={edit}>
            Ubah draf
          </button>
        )}
        <div>
          <PrintButton>Cetak ringkasan</PrintButton>
        </div>
      </section>
      <section className="box panel">
        <h2>Persetujuan draf</h2>
        {(['board', 'buyer'] as const).map((side) => {
          const label = side === 'board' ? 'Pengurus' : 'Pembeli'
          return (
            <div className="decision" key={side}>
              {s[side] ? (
                <span className="status good">
                  <CheckCircle2 />
                  {label} setuju
                </span>
              ) : (
                <button className="btn outline" onClick={() => run({ kind: 'approve', side })}>
                  {label} setuju
                </button>
              )}
            </div>
          )
        })}
        {s.active ? (
          <>
            <div className="notice">Pembayaran penuh diverifikasi oleh K-03. Bukti {q.current?.ref}.</div>
            <Next model={model} i={2} />
          </>
        ) : !s.board || !s.buyer ? (
          <p>
            Catat persetujuan setelah kedua pihak membaca draf. Jika ada keberatan, ubah draf terlebih
            dahulu.
          </p>
        ) : (
          <>
            {q.current && (
              <div className={'notice ' + (q.current.amount !== q.total ? 'caution' : '')}>
                <h3>
                  Bukti {q.current.ref} · {currency(q.current.amount)}
                </h3>
                <p>
                  {q.current.amount === q.total
                    ? 'Cocokkan waktu dan jumlah dengan mutasi.'
                    : 'Jumlah tidak cocok. Dana belum bisa digunakan. Periksa bukti dan catat penyelesaian. Jangan anggap sebagai cicilan.'}
                </p>
              </div>
            )}
            {q.current?.amount === q.total ? (
              <Form
                title="Pemeriksa kedua K-03"
                action="Aktifkan akad simulasi"
                save={() => run({ kind: 'activate' })}
              >
                <Tick>Dokumen lengkap dan pembayaran penuh saat akad sesuai dengan mutasi.</Tick>
              </Form>
            ) : (
              <Form
                title="Bendahara K-02"
                key={s.receipts.length}
                action="Catat bukti pembayaran"
                save={(v) =>
                  run({
                    kind: 'pay',
                    amount: Number(v.amount),
                    ref: v.ref,
                    reason: v.reason || '',
                    time: v.time,
                  })
                }
              >
                <Field name="ref" label="Nomor bukti" value={'BYR-0' + (s.receipts.length + 1)} />
                <Field
                  name="time"
                  label="Waktu bayar saat akad"
                  type="datetime-local"
                  value="2027-01-01T09:00"
                />
                <Field name="amount" label="Nilai pada bukti (Rp)" type="number" min={1} value={q.total} />
                {q.current && <Field name="reason" label="Hasil pemeriksaan bukti lama" />}
              </Form>
            )}
          </>
        )}
      </section>
    </div>
  )
}
function Blocked({ model, step }: { model: Model; step: number }) {
  return (
    <div className="box panel">
      <h2>{step ? 'Akad belum aktif' : 'Belum ada kuota'}</h2>
      <p>
        {step
          ? 'Tinjau draf dan periksa pembayaran terlebih dahulu.'
          : 'Periksa izin, persetujuan kedua pihak, dan kuota tersisa.'}
      </p>
      <button className="link" onClick={() => model.next(step)}>
        Buka {stages[step]}
        <ArrowRight />
      </button>
    </div>
  )
}
function Harvest({ model }: { model: Model }) {
  const { s, q, run } = model
  const [buy, setBuy] = useState<boolean | null>(null)
  if (!s.active) return <Blocked model={model} step={1} />
  const purchase = buy ?? s.lots.length > 0
  const qty = purchase || s.lots.length ? q.shortage : Math.max(1, Math.floor(q.shortage * 0.9))
  return (
    <div className="staff-grid">
      <section className="box panel">
        <h2>Panen dan pengiriman</h2>
        {q.shortage > 0 && (
          <div key={String(purchase) + s.lots.length}>
            {s.lots.length > 0 && purchase && (
              <div className="notice caution">
                <h3>Kurang {n(q.shortage)} kg</h3>
                <p>
                  Pembelian pengganti dengan harga Rp6.000 per kg memerlukan {currency(q.shortage * 6000)}.
                  Periksa kas, mutu, pemasok, dan ongkos angkut. Jika barang tidak tersedia, hubungi pembeli
                  untuk meninjau penyelesaian.
                </p>
              </div>
            )}
            <Form
              title={purchase ? 'Catat pembelian pengganti' : 'Catat hasil timbang'}
              action={purchase ? 'Catat pembelian' : 'Simpan hasil panen'}
              save={(v) =>
                run({
                  kind: 'lot',
                  value: {
                    plot: v.plot,
                    kg: Number(v.kg),
                    gross: Number(v.gross),
                    tare: Number(v.tare),
                    grade: v.grade,
                    proof: v.proof,
                    date: v.date,
                    rate: purchase ? Number(v.rate) : 0,
                  },
                })
              }
            >
              {purchase ? (
                <Field name="plot" label="Pemasok" value="Pemasok S-01" />
              ) : (
                <label>
                  Petak asal
                  <select name="plot">
                    {[...new Set([s.lockedPlots.join(', '), ...s.lockedPlots])].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              )}
              <div className="two">
                <Field name="gross" type="number" label="Bobot kotor (kg)" value={qty + 100} min={1} />
                <Field name="tare" type="number" label="Tara (kg)" value={100} />
                <Field
                  name="kg"
                  type="number"
                  label="Lolos uji (kg)"
                  value={qty}
                  min={1}
                  max={q.shortage}
                />
                <Field name="date" type="date" label="Tanggal" value="2027-05-30" />
              </div>
              <Field name="grade" label="Hasil pemeriksaan mutu" value="Kadar air 13%, kotoran 1%" />
              <Field
                name="proof"
                label={purchase ? 'Bukti beli dan timbang' : 'Bukti timbang'}
                value={'LOT-0' + (s.lots.length + 1)}
              />
              {purchase && (
                <>
                  <Field name="rate" type="number" label="Harga per kg (Rp)" value={6000} min={1} />
                  <Tick>Pengurus sudah menyetujui biaya dan memeriksa bukti.</Tick>
                </>
              )}
            </Form>
            <button className="link" onClick={() => setBuy(!purchase)}>
              {purchase ? 'Catat hasil timbang lain' : 'Gunakan pasokan pengganti'}
            </button>
          </div>
        )}
        {q.stock > 0 && !q.pending && (
          <Form
            key={s.sends.length + '-' + q.stock}
            title="Kirim dari gudang"
            action="Kirim jagung"
            save={(v) => run({ kind: 'send', ref: v.ref, kg: Number(v.kg) })}
          >
            <Field name="ref" label="Nomor surat jalan" value={'SJ-0' + (s.sends.length + 1)} />
            <Field
              name="kg"
              label="Bobot kiriman (kg)"
              type="number"
              min={1}
              max={q.stock}
              value={q.stock}
            />
          </Form>
        )}
        {q.pending && (
          <Form
            title={'Konfirmasi pembeli · ' + q.pending.ref}
            action="Catat penerimaan"
            save={(v) => run({ kind: 'receive', accepted: Number(v.kg), reason: v.reason })}
          >
            <Field
              name="kg"
              type="number"
              label="Diterima pembeli (kg)"
              value={q.pending.kg}
              max={q.pending.kg}
            />
            <Field name="reason" label="Alasan jika ada yang ditolak" required={false} />
            {q.pending.kg === 20000 && (
              <p>Untuk mencoba retur, masukkan 19500 kg dan jelaskan alasan penolakan.</p>
            )}
          </Form>
        )}
        {q.returned > 0 && !s.returns && (
          <Form
            title={'Retur terpisah · ' + n(q.returned) + ' kg'}
            action="Simpan penanganan"
            save={(v) => run({ kind: 'returns', reason: v.returnReason })}
          >
            <Field name="returnReason" label="Hasil pemeriksaan retur" />
          </Form>
        )}
        {s.returns && (
          <div className="notice" role="status">
            Penanganan retur tersimpan · {s.returns}
          </div>
        )}
        {q.outstanding === 0 && (
          <>
            <div className="notice">Seluruh volume telah diterima pembeli.</div>
            <Next model={model} i={3} />
          </>
        )}
      </section>
      <aside className="box panel tally">
        <h2>Sisa kewajiban</h2>
        <strong className="metric">{n(q.outstanding)} kg</strong>
        <Pair
          items={[
            ['Volume akad', n(s.order!.kg) + ' kg'],
            ['Stok bebas', n(q.stock) + ' kg'],
            ['Dalam perjalanan', n(q.pending?.kg ?? 0) + ' kg'],
            ['Diterima', n(q.received) + ' kg'],
            ['Retur terpisah', n(q.returned) + ' kg'],
            ['Biaya pengganti', currency(q.replacements)],
          ]}
        />
        <p>Hanya berat yang diterima pembeli mengurangi kewajiban.</p>
        {s.lots.map((l) => (
          <p key={l.proof}>
            <b>{l.proof}</b> · {n(l.gross - l.tare)} kg bersih · {n(l.kg)} kg lolos
          </p>
        ))}
      </aside>
    </div>
  )
}

function Rights({ model }: { model: Model }) {
  const { s, run } = model
  if (!s.active) return <Blocked model={model} step={1} />
  const w = s.wage
  return (
    <div className="staff-grid">
      <section className="box panel">
        <h2>Hak penggarap</h2>
        <p>
          Contoh satu anggota · {s.lockedPlots[0]} · jasa perawatan jagung. Empat hari kerja terkonfirmasi.
        </p>
        <Pair
          items={[
            ['Upah per hari', 'Rp120.000'],
            ['Bruto 4 hari', currency(fee)],
            ['Potongan', 'Rp0'],
            ['Hak bersih', currency(fee)],
            ['Jatuh tempo', '31 Mei 2027'],
            ['Status', w.status],
          ]}
        />
        {w.proof && (
          <p>
            Bukti {w.proof} · tanggal pembayaran {w.date}
          </p>
        )}
        <PrintButton>Cetak ringkasan</PrintButton>
      </section>
      <section className="box panel">
        {w.status === 'Belum dibayar' && (
          <Form
            title="Bendahara K-02"
            action="Catat pembayaran upah"
            save={(v) => run({ kind: 'wage', date: v.date, ref: v.ref })}
          >
            <p>Pembayaran pembeli ke KDMP tidak otomatis melunasi upah.</p>
            <Field name="date" label="Tanggal pembayaran" type="date" value="2027-05-31" />
            <Field name="ref" label="Bukti pembayaran" value="UP-01" />
          </Form>
        )}
        {w.status === 'Menunggu konfirmasi' && (
          <>
            <Form
              title="Konfirmasi penggarap"
              action="Saya sudah menerima"
              save={(v) => run({ kind: 'accept', personal: Number(v.personal) })}
            >
              <p>
                Pastikan Anda menerima {currency(fee)} pada {w.date}. Laporkan jika ada selisih.
              </p>
              <Field name="personal" label="Biaya pribadi (Rp)" type="number" value="0" />
            </Form>
            <details>
              <summary>
                Jumlah berbeda
                <ChevronDown />
              </summary>
              <Form action="Laporkan selisih" save={(v) => run({ kind: 'dispute', reason: v.reason })}>
                <Field name="reason" label="Jelaskan perbedaan jumlah" />
              </Form>
            </details>
          </>
        )}
        {w.status === 'Disengketakan' && (
          <Form
            title="Pemeriksa kedua K-03"
            action="Minta konfirmasi ulang"
            save={(v) => run({ kind: 'resolve', proof: v.proof, reason: v.reason })}
          >
            <p>{w.issue}</p>
            <Field name="reason" label="Penyelesaian yang diperiksa" />
            <Field name="proof" label="Bukti penyelesaian" />
            <Tick>Pemeriksa kedua sudah memeriksa penyelesaian dan bukti.</Tick>
          </Form>
        )}
        {w.status === 'Diterima' && (
          <>
            <h2>Kas keluarga</h2>
            <Pair
              items={[
                ['Tanggal diterima', w.date],
                ['Upah diterima', currency(fee)],
                ['Biaya pribadi', currency(w.personal)],
                ['Penerimaan bersih', currency(fee - w.personal)],
              ]}
            />
            <p>
              Contoh ini hanya mencatat upah, tanpa menambahkan hasil usaha koperasi sebagai pendapatan
              keluarga.
            </p>
            <div className="actions">
              <Next model={model} i={4} />
            </div>
          </>
        )}
      </section>
    </div>
  )
}
function Report({ model, printing = false }: { model: Model; printing?: boolean }) {
  const { s, q, run } = model
  return (
    <>
      <div className="report-head">
        <h2>Ringkasan SAL-01</h2>
        {!printing && <ExportCash model={model} />}
        {!printing && <PrintButton>Cetak ringkasan</PrintButton>}
      </div>
      <section className="report-layout">
        <div className="box panel">
          <h3>Petak dan pesanan</h3>
          <p>
            {q.codes.join(' + ') || 'Belum ada petak'} · {n(q.area)} ha · batas {n(q.proposal)} ton
          </p>
          <p>{s.order ? describe(s.order) : 'Draf belum dibuat.'}</p>
          {s.active && (
            <p>
              Bukti {q.current?.ref} · {q.current?.time.replace('T', ' ')} · {n(q.received)} kg diterima ·{' '}
              {n(q.outstanding)} kg tersisa · {n(q.returned)} kg retur. {s.returns}
            </p>
          )}
          <Pair
            items={s.matches.map((m) => [
              m.code + ' · ' + m.grower,
              m.withdrawn ? 'Akses batal' : m.owner + ' / ' + m.worker,
            ])}
          />
          <small>Keputusan pemilik / penggarap · simulasi lokal</small>
        </div>
        <div className="box panel">
          <h3>Kas KDMP</h3>
          <Pair
            items={[
              ['Saldo awal', 'Rp0'],
              ['Dana terverifikasi', currency(q.cashIn)],
              ['Pengeluaran aktual', currency(q.cashOut)],
              ['Saldo akhir', currency(q.cash)],
            ]}
          />
          {s.active && !s.closed && (
            <p>Saldo masih terikat kewajiban sampai semua catatan selesai dicocokkan.</p>
          )}
          {s.active && s.cost === null && !printing && (
            <Form
              title="Catat biaya operasi lainnya"
              action="Simpan pengeluaran"
              save={(v) => run({ kind: 'cost', amount: Number(v.cost), ref: v.ref })}
            >
              <small>
                Pisahkan upah contoh Rp480.000 dan biaya pengganti agar tidak dihitung dua kali.
              </small>
              <Field
                name="cost"
                type="number"
                label="Biaya lain (Rp)"
                value={Math.max(
                  0,
                  (s.assumptions
                    ? Number(s.assumptions.cost) + (s.order?.shipping ?? 0)
                    : Math.round(q.total * 0.7)) - fee,
                )}
              />
              <Field name="ref" label="Bukti biaya" value="OP-01" />
              <Tick>Bendahara sudah mencocokkan bukti dengan pengeluaran.</Tick>
            </Form>
          )}
        </div>
        <div className="box panel">
          <h3>Hasil usaha gabungan</h3>
          <Pair
            items={[
              ['Nilai akad aktif', currency(q.cashIn)],
              ['Operasi termasuk upah', s.cost === null ? 'Belum lengkap' : currency(s.cost + fee)],
              ['Pembelian pengganti', currency(q.replacements)],
              [
                'Sisa sebelum distribusi',
                s.cost === null ? 'Belum lengkap' : currency(q.cashIn - s.cost - fee - q.replacements),
              ],
            ]}
          />
        </div>
        <div className="box panel">
          <h3>Hak anggota contoh</h3>
          <Pair
            items={[
              ['Hak bersih', s.active ? currency(fee) : 'Belum aktif'],
              ['Dibayarkan', currency(q.wagePaid)],
              ['Belum dibayar', currency(s.active ? fee - q.wagePaid : 0)],
              ['Konfirmasi', s.wage.status],
            ]}
          />
          {s.wage.proof && (
            <p>
              {s.wage.proof} · {s.wage.date}
            </p>
          )}
        </div>
      </section>
      <section className="box panel lots">
        <h3>Evaluasi musim M-01 · Januari–Mei 2027</h3>
        <p>
          {q.codes.length} petak disetujui · {n(q.area)} ha efektif ·{' '}
          {n(s.lots.filter((l) => !l.rate).reduce((sum, l) => sum + l.kg, 0))} kg panen lolos uji.
        </p>
        <p>
          Pemenuhan volume ·{' '}
          {s.active && s.order
            ? n(Math.floor((q.received / s.order.kg) * 10000) / 100) + '%'
            : 'Belum ada akad aktif'}
        </p>
        <small>
          Berat diterima dibagi volume akad. Retur dan barang yang masih dalam perjalanan tidak dihitung.
          Persentase ini tidak mengukur ketepatan waktu atau kenaikan pendapatan.
        </small>
      </section>
      {s.lots.length > 0 && (
        <section className="box panel lots">
          <h3>Panen dan kiriman</h3>
          {s.lots.map((l) => (
            <p key={l.proof}>
              {l.date} · {l.plot} · {l.proof} · bersih {n(l.gross - l.tare)} kg · lolos {n(l.kg)} kg ·{' '}
              {l.grade}
            </p>
          ))}
          {s.sends.map((send) => (
            <p key={send.ref}>
              {send.ref} · {n(send.kg)} kg dikirim ·{' '}
              {send.accepted === null ? 'dalam perjalanan' : n(send.accepted) + ' kg diterima'}
              {send.reason ? ' · ' + send.reason : ''}
            </p>
          ))}
        </section>
      )}
      {!printing && s.active && !s.closed && (
        <div className="notice">
          {!q.canClose ? (
            <>
              <h3>Rekonsiliasi belum selesai</h3>
              <ul>
                {q.outstanding > 0 && <li>Pembeli masih harus menerima {n(q.outstanding)} kg.</li>}
                {q.returned > 0 && !s.returns && (
                  <li>
                    Penanganan retur belum dicatat.{' '}
                    <button type="button" className="link" onClick={() => model.next(2)}>
                      Periksa retur di Panen
                      <ArrowRight />
                    </button>
                  </li>
                )}
                {s.wage.status !== 'Diterima' && <li>Hak penggarap belum dikonfirmasi.</li>}
                {s.cost === null && <li>Biaya operasi belum dicocokkan.</li>}
              </ul>
            </>
          ) : (
            <Form
              title="Semua kewajiban tercatat"
              action="Tutup simulasi"
              save={() => run({ kind: 'close' })}
            >
              <Tick>Pengurus telah memeriksa kas, barang, hak anggota, dan penyelesaian keberatan.</Tick>
            </Form>
          )}
        </div>
      )}
      <details className="box trail" open={printing}>
        <summary>
          Riwayat perubahan
          <ChevronDown />
        </summary>
        <ol>
          {s.history
            .slice()
            .reverse()
            .map((h, i) => (
              <li key={i}>
                <small>
                  {dateTime(h.at)} · {h.by}
                </small>
                <p>{h.note}</p>
              </li>
            ))}
        </ol>
      </details>
    </>
  )
}
