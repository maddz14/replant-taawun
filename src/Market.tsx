import { useState, useEffect } from 'react'
import { ChevronDown, Download, ArrowRight, Scale } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { currency as rp, n } from './data'
import { type Order, type Simulation, describe } from './cooperative'
import { assess } from './economics'
import { dateTime, Action, PrintButton } from './ui'
import { Note, Tag, Rows, field, top, useStored, type Model } from './parts'
import { useSeries } from './effects'

const assumptions = {
  area: '5',
  productivity: '5',
  reserve: '20',
  cost: '70000000',
  harvest: '18000',
  substitute: '6000',
  available: '12000000',
  surplus: '4500',
  source: 'Contoh PRD v3 dan asumsi latihan',
  asOf: '2026-12-01',
}
const form = {
  kg: '20000',
  price: '5000',
  date: '2027-05-31',
  place: 'Gudang KDMP-01',
  quality:
    'Jagung pipil kering, kadar air maksimal 14%, kotoran maksimal 2%. Uji acak dan timbang ulang bersama.',
  shipping: '0',
  deadline: '2026-12-31',
  advance: 'ya',
  ...assumptions,
}
export function Compare({ s }: { s: Simulation }) {
  const old = s.archive?.at(-1),
    now = s.order
  if (!old || !now) return null
  const items: [string, keyof Order, (v: Order) => string][] = [
    ['Harga/kg', 'price', (x) => rp(x.price)],
    ['Volume', 'kg', (x) => n(x.kg) + ' kg'],
    ['Mutu', 'quality', (x) => x.quality],
    ['Angkut', 'shipping', (x) => rp(x.shipping ?? 0)],
    ['Tempat', 'place', (x) => x.place],
    ['Tanggal', 'date', (x) => x.date],
  ]
  return (
    <div className="compare">
      <h3>Perbandingan versi</h3>
      <div>
        <b>Sebelumnya</b>
        <b>Versi {s.version}</b>
      </div>
      {items.map(([title, key, format]) => (
        <div key={key} className={old[key] !== now[key] ? 'diff' : ''}>
          <strong>
            {title}
            {old[key] !== now[key] ? ' · berubah' : ''}
          </strong>
          <span>{format(old)}</span>
          <span>{format(now)}</span>
        </div>
      ))}
      {!s.active && (!s.buyer || !s.board) && <p>Dua pihak perlu menyetujui versi terbaru.</p>}
    </div>
  )
}
function buildForm(s: Simulation) {
  const o = s.order ?? s.request
  return {
    ...form,
    ...s.assumptions,
    ...(o
      ? {
          ...o,
          kg: String(o.kg),
          price: String(o.price),
          shipping: String(o.shipping ?? 0),
          deadline: o.deadline ?? form.deadline,
        }
      : {}),
  }
}
export function Market({ model }: { model: Model }) {
  const { s, q, run, next } = model
  const [v, put] = useStored<Record<string, string>>('bursa-form-' + s.revision, buildForm(s))
  const [editing, edit] = useState(() => !!v.changing)
  const [reject, toggle] = useState(false)
  const [reason, explain] = useState('')
  const [review, confirm] = useState(false)
  const [reviewText, write] = useState('')
  const [now, tick] = useState(Date.now)
  const [warning, warn] = useState('')
  const chart = useSeries(s.version)
  const o: Order = {
    kg: Number(v.kg),
    price: Number(v.price),
    date: v.date,
    place: v.place,
    quality: v.quality,
    shipping: Number(v.shipping),
    deadline: v.deadline,
  }
  const a = assess(o, v)
  const creating = !s.order && !s.request
  const expired = !!s.heldUntil && s.heldUntil <= now
  const editForm = creating || editing
  useEffect(() => {
    if (s.heldUntil && !s.active) {
      const t = setInterval(() => tick(Date.now()), 1000)
      return () => clearInterval(t)
    }
  }, [s.heldUntil, s.active])
  function change(patch: Record<string, string>) {
    put({ ...v, ...patch })
    confirm(false)
    warn('')
  }
  const f = field(v, change)
  const money = (k: string, title: string, min = 0) => f(k, title, 'number', { min, max: 1e12 })
  function post() {
    if (v.advance !== 'ya') return warn('Pembayaran penuh di muka wajib untuk jalur salam.')
    if (!a.valid || !v.quality.trim() || !v.place.trim() || !v.source.trim() || v.deadline >= v.date)
      return warn('Periksa nilai, satuan dan batas tawaran sebelum tanggal serah.')
    if (creating) {
      run({
        kind: 'request',
        value: o,
        upfront: true,
        assumptions: Object.fromEntries(Object.keys(assumptions).map((k) => [k, v[k]])),
      })
      top()
      return
    }
    if (o.kg > Math.min(q.remaining, a.cap))
      return warn('Volume melebihi kuota. Kurangi volume atau periksa petak.')
    if (a.review && (!review || !reviewText.trim()))
      return warn('Minta pemeriksaan dan tulis keputusan pengurus.')
    run({
      kind: 'draft',
      value: o,
      assumptions: Object.fromEntries(Object.keys(assumptions).map((k) => [k, v[k]])),
      review: a.review ? reviewText : undefined,
    })
    top()
  }
  return (
    <div className="pile">
      <div className="rowline">
        <Tag>Jagung · SAL-01</Tag>
        <b>
          Kuota {s.active || (q.held && !expired) ? 'bebas' : 'musim ini'} ·{' '}
          {n(expired && !s.active ? q.remaining : q.free)} kg
        </b>
      </div>
      {s.rejection && (
        <Note kind="warn" title="Permintaan ditolak">
          {s.rejection} · Kuota telah dilepas.
        </Note>
      )}
      {!s.active && !q.remaining && (
        <Note kind="warn" title="Kuota belum tersedia">
          Periksa petak dan persetujuan kedua pihak sebelum menawarkan.{' '}
          <button className="link" onClick={() => next(0)}>
            Periksa petak <ArrowRight />
          </button>
        </Note>
      )}
      <form
        className="split"
        onSubmit={(e) => {
          e.preventDefault()
          post()
        }}
      >
        <section className="box panel pile">
          <h2>
            {creating
              ? 'Permintaan pembeli'
              : s.active
                ? 'Akad aktif dan terkunci'
                : editing
                  ? 'Ajukan perubahan'
                  : s.request
                    ? 'Tanggapan pengurus'
                    : 'Penawaran versi ' + s.version}
          </h2>
          {editForm ? (
            <>
              <p>
                Masukkan kebutuhan pembeli B-01. Musim M-01 memakai {n(q.area)} ha lahan yang disetujui.
              </p>
              <div className="two">
                {money('kg', 'Volume (kg)', 1)}
                {money('price', 'Harga per kg (Rp)', 1)}
                {money('shipping', 'Ongkos angkut (Rp)')}
                {f('place', 'Titik serah')}
                {f('deadline', 'Batas tawaran', 'date')}
                {f('date', 'Tanggal serah', 'date', { min: '2027-05-01' })}
              </div>
              <label>
                Spesifikasi mutu
                <textarea
                  required
                  rows={4}
                  value={v.quality}
                  onChange={(e) => change({ quality: e.target.value })}
                />
              </label>
              <label>
                Kesediaan pembeli
                <select value={v.advance} onChange={(e) => change({ advance: e.target.value })}>
                  <option value="ya">Bayar penuh di muka</option>
                  <option value="tidak">Bayar setelah panen</option>
                </select>
              </label>
              {v.advance !== 'ya' && (
                <Note title="Jalur salam dihentikan" kind="warn">
                  Pembeli harus bersedia membayar penuh saat akad.
                </Note>
              )}
            </>
          ) : (
            <>
              <p>{describe(o)}</p>
              <small>Bayar penuh di muka · Batas tawaran {o.deadline}</small>
              {s.request && (
                <Note title="Permintaan diterima">
                  Pengurus dapat menyesuaikan harga dan jumlah sebelum menawarkan. Belum ada uang masuk.
                </Note>
              )}
              {s.order && (
                <>
                  <Compare s={s} />
                  {!s.active && (
                    <>
                      {expired ? (
                        <Note title="Penahanan kuota berakhir" kind="warn">
                          Kuota sudah dilepas. Ajukan penawaran baru untuk melanjutkan.
                        </Note>
                      ) : (
                        <>
                          {s.heldUntil && (
                            <small>
                              {n(o.kg)} kg ditahan hingga {dateTime(s.heldUntil)} ·{' '}
                              {Math.max(1, Math.ceil((s.heldUntil - now) / 60000))} menit tersisa.
                            </small>
                          )}
                          <div className="actions">
                            {(['board', 'buyer'] as const).map((side) => (
                              <Button
                                key={side}
                                type="button"
                                disabled={s[side]}
                                onClick={() => run({ kind: 'approve', side })}
                              >
                                {side === 'buyer' ? 'Pembeli' : 'Pengurus'}{' '}
                                {s[side] ? 'sudah setuju' : 'setuju'}
                              </Button>
                            ))}
                          </div>
                          {s.buyer && s.board && (
                            <Button type="button" onClick={() => next(1)}>
                              Periksa pembayaran <ArrowRight data-icon="inline-end" />
                            </Button>
                          )}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
          {!s.active && (!s.order || editing) && (
            <details open={editing || undefined}>
              <summary>
                Ubah asumsi <ChevronDown />
              </summary>
              <div className="two">
                {f('area', 'Luas (ha)')}
                {f('productivity', 'Hasil (ton/ha)')}
                {f('reserve', 'Cadangan (%)', 'number', { min: 0, max: 99 })}
                {money('cost', 'Biaya dasar (Rp)')}
                {money('harvest', 'Panen aktual (kg)')}
                {money('substitute', 'Pengganti (Rp/kg)', 1)}
                {money('surplus', 'Surplus (Rp/kg)')}
                {money('available', 'Dana tersedia (Rp)')}
                {f('source', 'Sumber')}
                {f('asOf', 'Tanggal data', 'date')}
              </div>
            </details>
          )}
          {!creating && !s.active && !editing && (
            <div className="actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  put({ ...v, changing: 'yes' })
                  edit(true)
                  top()
                }}
              >
                Ajukan perubahan
              </Button>
              {s.order && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    put({ ...v, changing: 'yes' })
                    edit(true)
                    requestAnimationFrame(() =>
                      document.querySelector('.bursa-page details')?.scrollIntoView(),
                    )
                  }}
                >
                  Ubah asumsi
                </Button>
              )}
              <button type="button" className="link" onClick={() => toggle(!reject)}>
                Tolak
              </button>
            </div>
          )}
          {reject && !editing && (
            <div className="inset">
              <label>
                Alasan penolakan
                <textarea value={reason} onChange={(e) => explain(e.target.value)} />
              </label>
              <Button
                type="button"
                disabled={!reason.trim()}
                onClick={() => run({ kind: 'reject', reason })}
              >
                Tolak dan lepas kuota
              </Button>
            </div>
          )}
          {editing && (
            <button
              type="button"
              className="link"
              onClick={() => {
                put(buildForm(s))
                edit(false)
                warn('')
              }}
            >
              Batalkan perubahan
            </button>
          )}
          {s.active && (
            <Button type="button" onClick={() => next(2)}>
              Lihat pengiriman
            </Button>
          )}
        </section>
        <section ref={chart} className="box panel pile">
          <h2>
            <Scale /> Uji kelayakan
          </h2>
          {a.valid ? (
            <>
              <div className="figure">
                <small>Saldo gabungan setelah penggantian</small>
                <strong>{rp(a.balance)}</strong>
                <small>Di luar pembagian hak anggota</small>
              </div>
              <div className="bars">
                {[
                  ['Nilai pesanan', o.kg * o.price],
                  ['Biaya dan angkut', +v.cost + o.shipping!],
                  ['Beli pengganti', a.replacement],
                ].map(([label, amount], i) => (
                  <div key={label}>
                    <div className="rowline">
                      <small>{label}</small>
                      <b>{rp(+amount)}</b>
                    </div>
                    <div className="track">
                      <i
                        data-draw=""
                        style={{
                          width:
                            (100 * Number(amount)) /
                              Math.max(o.kg * o.price, Number(v.cost) + o.shipping!, a.replacement) +
                            '%',
                          background: ['#196349', '#edb337', '#ae531f'][i],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Rows
                items={[
                  ['Harga impas per kg', rp(a.breakEven)],
                  ['Selisih awal', rp(a.initial)],
                  ['Batas asumsi', n(a.cap) + ' kg'],
                  ['Hasil panen', n(+v.harvest) + ' kg'],
                  ['Kekurangan', n(Math.max(0, o.kg - Number(v.harvest))) + ' kg'],
                ]}
              />
              <small>
                {v.source} · {v.asOf}. Harga impas dihitung tanpa penjualan surplus. Saldo ini bukan laba
                pribadi.
              </small>
              {a.review && (
                <Note title="Tinjau ulang" kind="warn">
                  {a.balance < 0 ? 'Saldo negatif. ' : ''}
                  {+v.available < a.replacement ? 'Dana pengganti kurang. ' : ''}Perlu pemeriksaan pengurus.
                </Note>
              )}
            </>
          ) : (
            <Note title="Periksa angka asumsi" kind="warn" />
          )}
          {a.review && !creating && !s.active && (s.request || editing) && (
            <>
              <label>
                Keputusan pengurus
                <textarea value={reviewText} onChange={(e) => write(e.target.value)} />
              </label>
              <label>
                <input type="checkbox" checked={review} onChange={(e) => confirm(e.target.checked)} />
                Pengurus sudah meninjau risikonya
              </label>
            </>
          )}
          {warning && <Note title={warning} kind="warn" />}
          {!s.active && (creating || editing || s.request) && (
            <Button type="submit" disabled={v.advance !== 'ya'}>
              {creating ? 'Kirim permintaan' : editing ? 'Kirim perubahan' : 'Tawarkan'}
              <ArrowRight data-icon="inline-end" />
            </Button>
          )}
          {!s.active && s.order && !editing && (
            <Action to="telaah" kind="outline">
              Catatan penelaah
            </Action>
          )}
        </section>
      </form>
      {!!s.archive?.length && (
        <details className="box">
          <summary>
            Riwayat penawaran <ChevronDown />
          </summary>
          {s.archive.map((v, i) => (
            <p key={i} className="panel">
              {i + 1}. {describe(v)}
            </p>
          ))}
        </details>
      )}
    </div>
  )
}

export function ExportCash({ model: { s, q } }: { model: Model }) {
  function download() {
    const rows = [
      ['Musim', 'Pesanan', 'Keterangan', 'Masuk_Rp', 'Keluar_Rp'],
      ...[
        ['Pembayaran terverifikasi', q.cashIn, 0],
        ['Biaya tercatat', 0, s.cost ?? 0],
        ['Pasokan pengganti', 0, q.replacements],
        ['Hak dibayar', 0, q.wagePaid],
      ].map((row) => ['M-01', 'SAL-01', ...row]),
    ]
    const url = URL.createObjectURL(
      new Blob(['\ufeff' + rows.map((r) => r.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' }),
    )
    const a = document.createElement('a')
    a.download = 'Kas-KDMP01-M01-simulasi.csv'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 500)
  }
  return (
    <button className="link no-print" onClick={download}>
      <Download />
      Unduh kas CSV
    </button>
  )
}
export function Cash({ model }: { model: Model }) {
  const { s, q, next } = model
  return (
    <section className="box panel pile">
      <Tag>Bendahara · K-02</Tag>
      <h2>Saldo kas · {rp(q.cash)}</h2>
      <Rows
        items={[
          ['Uang masuk terverifikasi', rp(q.cashIn)],
          ['Pengeluaran tercatat', rp(q.cashOut)],
          ['Pembelian tambahan', rp(q.replacements)],
          ['Hak dibayar', rp(q.wagePaid)],
          ['Status hak', s.wage.status],
        ]}
      />
      <p>
        Bukti {q.current?.ref ?? 'belum tersedia'} ·{' '}
        {q.current?.approved
          ? 'Terverifikasi oleh pemeriksa kedua'
          : q.current
            ? 'Perlu dicocokkan'
            : 'Belum ada pembayaran'}
      </p>
      <div className="actions no-print">
        <Button onClick={() => next(s.active ? 3 : 1)}>
          {s.active ? 'Periksa hak anggota' : 'Cocokkan bukti'}
        </Button>
        <ExportCash model={model} />
        <PrintButton />
      </div>
      <small>Ekspor terbatas per jenis transaksi untuk musim M-01, tanpa identitas anggota.</small>
    </section>
  )
}
