import { useState } from 'react'
import { ArrowRight, CalendarDays, ChevronDown, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { plots, parseArea, currency as rp, n } from './data'
import { fee, included } from './cooperative'
import { deficits } from './economics'
import { Action, dateTime, PrintButton } from './ui'
import { field, Note, Rows, Tag, top, useStored, type Model } from './parts'
import { useSeries } from './effects'
import type { Incident } from './cases'
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt']
const dates = ['31 Mei', '31 Mei', '31 Jul', '28 Feb', '30 Jun', '31 Okt']
const km = [1.5, 3, null, 2, 6, 4]
export function Calendar({ model: { s, q, run, next } }: { model: Model }) {
  const [options, put] = useStored<Record<string, string>>('calendar', {
    radius: '5',
    capacity: '2,5',
    start: '2027-01-01',
    end: '2027-05-31',
    person: 'G-01',
  })
  const [interests, choose] = useStored<Record<string, string>>('interests-' + s.history[0].at, {})
  const [waitlist, wait] = useStored('rotation', false)
  const ref = useSeries()
  const f = field(options, (changes) => put({ ...options, ...changes }))
  const grower = options.person
  const occupied = s.matches.some(
    (m) =>
      m.grower === grower && !!m.proof && !m.withdrawn && m.worker !== 'Menolak' && m.owner !== 'Menolak',
  )
  const follow = { code: 'B01', months: 5, block: 'Timur', permission: true, area: 1 }
  return (
    <div className="pile">
      <section className="box panel pile" ref={ref}>
        <div className="rowline">
          <h2>Rotasi 2027</h2>
          <Tag>{n(q.area)} ha disetujui</Tag>
        </div>
        <p>
          Musim M-01 · 1 Januari sampai 31 Mei. Perlu lima bulan termasuk angkut. B01 baru bisa diperiksa
          untuk Juni.
        </p>
        <div className="timechart" aria-hidden="true">
          <div className="monthline">
            <span />
            {months.map((m) => (
              <small key={m}>{m}</small>
            ))}
          </div>
          {[...plots, follow].map((p, i) => (
            <div key={p.code} className="monthline">
              <b>{p.code}</b>
              <i
                data-draw=""
                className={i === 5 ? 'later' : i > 2 ? 'short' : ''}
                style={{ gridColumn: (i === 5 ? 7 : 2) + ' / span ' + p.months }}
              />
            </div>
          ))}
        </div>
        <div className="rowline">
          <small>
            Hijau · Cukup waktu dan izin
            <br />
            Kuning · Tertunda
          </small>
          <small>Biru · Rotasi Juni</small>
          <Button variant="outline" onClick={() => next(0)}>
            Periksa kuota
          </Button>
        </div>
      </section>
      <section className="box panel">
        <h2>Cari kecocokan</h2>
        <div className="two">
          <label>
            Penggarap
            <select value={grower} onChange={(e) => put({ ...options, person: e.target.value })}>
              {['G-01', 'G-02', 'G-03', 'G-04', 'G-05'].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          {f('capacity', 'Kapasitas (ha)')}
          {f('radius', 'Jangkauan (km)')}
          {f('start', 'Mulai kerja', 'date')}
          {f('end', 'Selesai kerja', 'date')}
        </div>
        <small>
          Urutan petak yang layak mengikuti ongkos perjalanan, lalu jarak. Satu penggarap hanya bisa
          menangani satu petak per musim dalam latihan ini.
        </small>
      </section>
      <div className="tilelist">
        {[...plots, follow].map((p, i) => {
          const m = s.matches.find((x) => x.code === p.code)
          const done = m && included(m)
          const refused = m && (m.worker === 'Menolak' || m.owner === 'Menolak')
          const current = m?.proof && !refused && !m.withdrawn
          const status = done
            ? 'Dipesan'
            : i === 3
              ? 'Berakhir'
              : i > 3 || m?.withdrawn
                ? 'Perlu survei'
                : current
                  ? 'Dalam pemeriksaan'
                  : 'Tersedia'
          const distance = km[i]
          const why =
            i === 5
              ? '1 Jun–31 Okt · di luar kuota Januari. Cek ulang pada 1 Mei.'
              : i === 3
                ? 'Akses berakhir sebelum angkut.'
                : i === 4
                  ? 'Tunggu izin pemilik.'
                  : m?.withdrawn
                    ? 'Akses ditarik kembali.'
                    : current
                      ? 'Penggarap ' + m.grower + ' · ' + m.proof
                      : occupied
                        ? 'Penggarap ini sudah terjadwal.'
                        : options.start > '2027-01-01' || options.end < '2027-05-31' || !options.start
                          ? 'Waktu kerja belum cukup.'
                          : (parseArea(options.capacity) ?? 0) < p.area
                            ? 'Kapasitas kurang.'
                            : distance === null
                              ? 'Jarak perlu konfirmasi petugas.'
                              : (parseArea(options.radius) ?? 0) < distance
                                ? 'Di luar jangkauan.'
                                : ''
          const interested = interests[p.code] === grower
          return (
            <section key={p.code} className="box panel pile">
              <div className="rowline">
                <h3>
                  {p.code} · {n(p.area)} ha
                </h3>
                <Tag gold={!done && !!why}>{status}</Tag>
              </div>
              <small>
                <CalendarDays /> {i === 5 ? '1 Jun' : '1 Jan'} – {dates[i]} 2027
              </small>
              <small>
                <MapPin />{' '}
                {distance
                  ? n(distance) + ' km · ' + rp(distance * 4000) + ' per perjalanan'
                  : 'Perlu konfirmasi'}
              </small>
              <p>{why || 'Izin cukup, jadwal dan kapasitas sesuai.'}</p>
              {!why && !interested && (
                <div className="actions">
                  <Button onClick={() => choose({ ...interests, [p.code]: grower })}>Saya berminat</Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      choose({ ...interests, [p.code]: 'tolak-' + grower })
                      run({ kind: 'decline', code: p.code, grower })
                    }}
                  >
                    Tolak petak
                  </Button>
                </div>
              )}
              {interests[p.code] === 'tolak-' + grower && !current && (
                <small>Anda menolak petak ini. Tidak ada ikatan.</small>
              )}
              {!why && interested && (
                <>
                  <b>Minat {grower} · Keputusan pemilik</b>
                  <p>Petugas P-01 memeriksa batas, survei dan masa izin contoh.</p>
                  <div className="actions">
                    <Button
                      onClick={() => {
                        run({ kind: 'check', code: p.code, grower, proof: 'IZ-' + p.code })
                        choose({ ...interests, [p.code]: '' })
                      }}
                    >
                      Terima dan cek izin
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => choose({ ...interests, [p.code]: 'tolak-' + grower })}
                    >
                      Tolak minat
                    </Button>
                  </div>
                </>
              )}
              {m && current && !done && (
                <>
                  <p>
                    Januari–Mei · Pemilik memberi akses tanpa biaya. KDMP menanggung sarana dan risiko
                    pasokan. Upah Rp120.000 per hari terverifikasi, dibayar 31 Mei.
                  </p>
                  {(['owner', 'worker'] as const).map((side) => (
                    <div key={side}>
                      <b>
                        {side === 'owner' ? 'Pemilik' : 'Penggarap'} · {m[side]}
                      </b>
                      {m[side] === 'Menunggu' && (
                        <div className="actions">
                          {(['Setuju', 'Menolak'] as const).map((choice) => (
                            <Button
                              key={choice}
                              variant={choice === 'Setuju' ? 'default' : 'outline'}
                              onClick={() => run({ kind: 'decision', code: p.code, side, choice })}
                            >
                              {choice}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}
              {refused && <p>Ditolak. Penggarap bebas memilih petak lain.</p>}
              {i === 5 && (
                <Button variant="outline" aria-pressed={waitlist} onClick={() => wait(!waitlist)}>
                  {waitlist ? 'Batalkan daftar tunggu' : 'Masuk daftar tunggu'}
                </Button>
              )}
              {i === 5 && waitlist && (
                <small>Tercatat untuk kunjungan 1 Mei. Belum ada jaminan alokasi.</small>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

type Tasks = { list: Incident[]; save: (v: Incident[]) => void }
const kinds = ['Catat perkembangan', 'Laporkan kerusakan', 'Catat panen']
const draftValues = {
  plot: 'A01',
  kind: kinds[0],
  date: '2027-05-01',
  time: '08:00',
  detail: '',
  area: '1',
  loss: '0',
  cause: '',
}
export function Activities({ list, save }: Tasks) {
  const [v, put] = useStored<Record<string, string>>('kegiatan-v3', draftValues)
  const [error, warn] = useState('')
  const f = field(v, (changes) => put({ ...v, ...changes }))
  const damage = v.kind === kinds[1],
    crop = v.kind === kinds[2]
  const area = plots.find((p) => p.code === v.plot)!.area
  return (
    <div className="pile">
      <section className="box panel pile">
        <Tag>Musim M-01 · Pekebun</Tag>
        <h2>Laporkan dari kebun</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (
              !(parseArea(v.area) && parseArea(v.area)! <= area) ||
              !v.detail.trim() ||
              (damage && !v.cause.trim())
            )
              return warn('Periksa luas, penyebab dan catatan. Luas maksimal ' + n(area) + ' ha.')
            const id = 'K-' + String(list.length + 1).padStart(3, '0')
            save([
              {
                id,
                at: Date.now(),
                kind: v.kind,
                date: v.date + ' ' + v.time,
                area: parseArea(v.area)!,
                loss: +v.loss,
                plot: v.plot,
                detail: [damage ? v.cause : '', v.detail].filter(Boolean).join(' · '),
              },
              ...list,
            ])
            put({ ...draftValues, plot: v.plot })
            warn('')
            top()
          }}
        >
          <div className="two">
            <label>
              Jenis kegiatan
              <select value={v.kind} onChange={(e) => put({ ...v, kind: e.target.value })}>
                {kinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              Nomor petak
              <select value={v.plot} onChange={(e) => put({ ...v, plot: e.target.value })}>
                {plots.slice(0, 3).map((p) => (
                  <option key={p.code}>{p.code}</option>
                ))}
              </select>
            </label>
            {f('date', 'Tanggal', 'date', { min: '2027-01-01', max: '2027-05-31' })}
            {f('time', 'Waktu', 'time')}
            {f('area', 'Luas (ha)')}
            {damage && f('cause', 'Penyebab')}
            {(damage || crop) &&
              f('loss', crop ? 'Hasil panen (kg)' : 'Perkiraan hilang (kg)', 'number', {
                min: crop ? 1 : 0,
              })}
          </div>
          <label>
            Keterangan · Wajib
            <textarea
              required
              rows={3}
              value={v.detail}
              onChange={(e) => put({ ...v, detail: e.target.value })}
            />
          </label>
          <small>
            {crop
              ? 'Laporan anggota perlu diverifikasi dengan tiket timbang sebelum menambah stok.'
              : 'Petugas dapat memeriksa langsung tanpa foto.'}
          </small>
          {error && <Note title={error} kind="warn" />}
          <div className="actions extras">
            <Button>
              Kirim laporan <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </form>
        {list.length > 0 && (
          <Note
            kind="ok"
            title={list[0].id + ' · ' + (list[0].resolution ? 'Selesai' : 'Tercatat di perangkat')}
          >
            Penanggung jawab · Petugas lapangan P-01. {list[0].visit && 'Kunjungan ' + list[0].visit}
          </Note>
        )}
      </section>
      <Action to="risiko" kind="outline">
        Buka kotak masuk
      </Action>
    </div>
  )
}
export function Risks({
  list,
  save,
  model: { s, q, next },
  corrections,
}: { model: Model; corrections: number } & Tasks) {
  const shortage = s.active && s.lots.length > 0 ? q.shortage : 0
  const open =
    list.filter((i) => !i.resolution).length +
    Number(!!shortage) +
    Number(q.changed && !s.closed) +
    Number(s.wage.status === 'Disengketakan') +
    corrections
  return (
    <div className="pile">
      <div className="rowline">
        <Tag gold={!!open}>{open} tugas terbuka</Tag>
        <Action to="kegiatan" kind="outline">
          Catat kegiatan
        </Action>
      </div>
      {shortage > 0 && (
        <section className="box panel pile">
          <Tag gold>R-SAL-01 · Pengurus dan bendahara</Tag>
          <h2>Pasokan kurang {n(shortage)} kg</h2>
          <Progress
            aria-label="Pasokan terpenuhi"
            value={Math.max(0, (1 - shortage / s.order!.kg) * 100)}
          />
          <p>
            Perlu {rp(shortage * 6000)} sebelum angkut pada harga Rp6.000/kg. Periksa stok bebas, mutu,
            biaya, persetujuan dan tanggal tiba sebelum {s.order!.date}.
          </p>
          <Button onClick={() => next(2)}>Periksa pasokan pengganti</Button>
        </section>
      )}
      {q.changed && !s.closed && (
        <Note title="Izin berubah setelah akad" kind="warn">
          Kewajiban tetap {n(s.order!.kg)} kg. Tinjau pengganti bersama pengurus.
        </Note>
      )}
      {s.wage.status === 'Disengketakan' && (
        <section className="box panel pile">
          <h2>Keberatan hak anggota</h2>
          <p>{s.wage.issue}</p>
          <Button onClick={() => next(3)}>Periksa sengketa</Button>
        </section>
      )}
      {corrections > 0 && (
        <section className="box panel pile">
          <h2>{corrections} bukti perlu ditindaklanjuti</h2>
          <Action to="dokumen" kind="outline">
            Lihat alasan dan perbaiki
          </Action>
        </section>
      )}
      {s.active && !s.closed && (
        <Note title={'Jadwal serah · ' + s.order!.date}>
          Gudang dan pengurus memeriksa angkutan serta kesiapan pembeli tujuh hari sebelum serah.
        </Note>
      )}
      {!open && <Note title="Semua tugas sudah ditangani" kind="ok" />}
      {list.map((item, i) => (
        <section key={item.id} className="box panel pile">
          <Tag gold={!item.resolution}>
            {item.id} ·{' '}
            {item.resolution ? 'Selesai' : item.visit ? 'Kunjungan terjadwal' : 'Perlu pemeriksaan'}
          </Tag>
          <h2>
            {item.kind} · {item.plot}
          </h2>
          <small>
            {item.date} · {n(item.area)} ha {item.kind !== kinds[0] ? ' · ' + n(item.loss) + ' kg' : ''} ·
            P-01
          </small>
          <p>{item.detail}</p>
          {item.visit && <p>Kunjungan · {item.visit}</p>}
          {item.resolution ? (
            <p>Hasil · {item.resolution}</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const value = String(new FormData(e.currentTarget).get('value')).trim()
                if (value)
                  save(
                    list.map((x, j) =>
                      j === i ? { ...x, [item.visit ? 'resolution' : 'visit']: value } : x,
                    ),
                  )
              }}
              key={item.visit ?? 'new'}
            >
              <label>
                {item.visit ? 'Hasil dan bukti penyelesaian' : 'Tanggal kunjungan'}
                <input
                  required
                  name="value"
                  type={item.visit ? 'text' : 'date'}
                  min={item.visit ? undefined : item.date.slice(0, 10)}
                />
              </label>
              <Button>{item.visit ? 'Tutup kasus' : 'Jadwalkan kunjungan'}</Button>
            </form>
          )}
        </section>
      ))}
    </div>
  )
}

export function Income({ model: { s } }: { model: Model }) {
  const [v, put] = useStored<Record<string, string>>('impact', {
    need: '3000000',
    before: '1000000',
    after: '2000000',
  })
  const f = field(v, (changes) => put({ ...v, ...changes }))
  const a = deficits(+v.need, +v.before, +v.after)
  const valid = Object.values(v).every((x) => x.trim() !== '' && Number.isSafeInteger(+x) && +x >= 0)
  const ref = useSeries()
  return (
    <div className="pile">
      <div className="split">
        <section className="box panel">
          <h2>Kas keluarga per bulan</h2>
          {f('need', 'Kebutuhan (Rp)', 'number', { min: 0 })}
          {f('before', 'Penghasilan awal (Rp)', 'number', { min: 0 })}
          {f('after', 'Penghasilan sekarang (Rp)', 'number', { min: 0 })}
          <small>
            Isi penghasilan bersih aktual setelah biaya pribadi. Uang pembeli yang masuk ke koperasi
            dihitung terpisah.
          </small>
        </section>
        <section className="box panel pile" ref={ref} role="status">
          <h2>Perubahan defisit</h2>
          {valid ? (
            <>
              <div className="figure">
                <small>
                  {a.percent === null
                    ? 'Perubahan penghasilan'
                    : a.percent >= 0
                      ? 'Defisit turun'
                      : 'Defisit naik'}
                </small>
                <strong>
                  {a.percent === null ? rp(+v.after - +v.before) : n(Math.abs(a.percent)) + '%'}
                </strong>
              </div>
              {(
                [
                  ['Awal', a.start],
                  ['Sekarang', a.end],
                ] as const
              ).map(([label, amount]) => (
                <div key={label}>
                  <div className="rowline">
                    <small>{label}</small>
                    <b>{rp(amount)}</b>
                  </div>
                  <div className="track">
                    <i data-draw="" style={{ width: (100 * amount) / Math.max(1, +v.need) + '%' }} />
                  </div>
                </div>
              ))}
              <small>
                Defisit adalah kekurangan penghasilan untuk memenuhi kebutuhan bulanan. Persentase memakai
                defisit awal sebagai pembagi.
              </small>
            </>
          ) : (
            <Note title="Isi rupiah bulat, minimal nol" kind="warn" />
          )}
        </section>
      </div>
      <section className="box panel pile">
        <Tag>Ringkasan anggota · M-01</Tag>
        <h2>Kesepakatan dan pembayaran</h2>
        <Rows
          items={[
            ['Petak contoh', s.lockedPlots[0] ?? 'Belum aktif'],
            ['Kesepakatan', s.active ? 'SAL-01 · v' + s.version : 'Belum aktif'],
            ['Upah 4 hari', s.active ? rp(fee) : 'Belum aktif'],
            ['Status', s.wage.status],
            ['Bukti bayar', s.wage.proof || 'Belum ada'],
            [
              'Diterima bersih',
              s.wage.status === 'Diterima' ? rp(fee - s.wage.personal) : 'Belum dikonfirmasi',
            ],
          ]}
        />
        {s.lots
          .filter((l) => !l.rate && l.plot.includes(s.lockedPlots[0]))
          .map((l) => (
            <p key={l.proof}>
              Tiket {l.proof} · {l.plot} · {n(l.kg)} kg lolos · {l.date}
            </p>
          ))}
        <small>Berat gabungan beberapa petak tidak menunjukkan hasil satu anggota.</small>
        <PrintButton>Cetak / Simpan PDF</PrintButton>
      </section>
    </div>
  )
}

export function Review({ model: { s, run } }: { model: Model }) {
  const [value, write] = useState('')
  return (
    <section className="box panel pile">
      <Tag>Penelaah T-01</Tag>
      {s.order ? (
        <>
          <h2>SAL-01 · Versi {s.version}</h2>
          <p>
            {n(s.order.kg)} kg · {rp(s.order.price)} per kg · {s.order.place} · {s.order.date}
          </p>
          <p>{s.order.quality}</p>
          <details>
            <summary>
              Ketentuan <ChevronDown />
            </summary>
            <p>
              Pembayaran penuh di muka. KDMP menanggung risiko pasokan. Hak penggarap terpisah dari harga
              pembeli.
            </p>
          </details>
          {!s.closed && (
            <>
              <label>
                Catatan penelaah
                <textarea value={value} onChange={(e) => write(e.target.value)} />
              </label>
              <Button
                disabled={!value.trim()}
                onClick={() => {
                  run({ kind: 'review', note: value })
                  write('')
                }}
              >
                Simpan catatan
              </Button>
            </>
          )}
          {s.reviews?.map((r, i) => (
            <p key={i}>
              Versi {r.version} · {dateTime(r.at)} · {r.note}
            </p>
          ))}
        </>
      ) : (
        <p>Belum ada draf. Buat penawaran di bursa jagung terlebih dahulu.</p>
      )}
      <Action to="bursa" kind="outline">
        Bursa jagung
      </Action>
    </section>
  )
}
