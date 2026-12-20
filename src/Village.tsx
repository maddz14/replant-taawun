import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  ClipboardCheck,
  Coins,
  FileCheck2,
  HandCoins,
  LandPlot,
  MonitorPlay,
  NotebookPen,
  ShoppingBasket,
  Sprout,
  UsersRound,
  Wallet,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Action, Eyebrow, go, Intro, pages, type Page, type VillagePage } from './ui'
import { Note, Tag, useStored, useOnline, type Model } from './parts'
import { Documents, Enroll } from './Enrollment'
import { Cash, Market } from './Market'
import { Activities, Calendar, Income, Review, Risks } from './Farm'
import { acceptPending, demoEntry, registrationKey, type Incident } from './cases'
import { useSeries } from './effects'

const roles = [
  ['pengurus', 'Pengurus KDMP', UsersRound, 'Periksa kuota, akad, panen, dan laporan.'],
  ['pekebun', 'Pekebun', Sprout, 'Ajukan kebun atau cari lahan garapan.'],
  ['bursa', 'Pembeli', ShoppingBasket, 'Tawar harga dan pantau pesanan.'],
  ['lapangan', 'Petugas lapangan', ClipboardCheck, 'Periksa bukti dan kunjungi kebun.'],
  ['kas', 'Bendahara', Wallet, 'Cocokkan bukti dan rekap kas.'],
  ['telaah', 'Penelaah', BookOpenCheck, 'Tinjau versi akad dan beri catatan.'],
  ['konten', 'Admin konten', MonitorPlay, 'Kelola tayangan video panduan.'],
] as const
const farmer = [
  ['daftar', 'Ajukan lahan', LandPlot, 'Daftar sebagai pemilik atau penggarap.'],
  ['kalender', 'Kalender kebun', CalendarDays, 'Cek masa izin dan pilih petak.'],
  ['kegiatan', 'Kegiatan', NotebookPen, 'Catat perkembangan, kerusakan, atau panen.'],
  ['pendapatan', 'Pendapatan', HandCoins, 'Lihat hak dan hitung defisit keluarga.'],
  ['dokumen', 'Dokumen saya', FileCheck2, 'Perbaiki bukti dan cek riwayat.'],
  ['risiko', 'Kotak masuk', Coins, 'Pantau laporan dan jadwal kunjungan.'],
] as const
function Cards({ items }: { items: typeof roles | typeof farmer }) {
  const ref = useSeries()
  return (
    <section ref={ref} className="role-grid">
      {items.map(([key, label, Icon, text]) => (
        <motion.a
          key={key}
          data-rise=""
          whileTap={{ scale: 0.98 }}
          className="box role-tile"
          href={'#' + key}
        >
          <span className="role-icon">
            <Icon />
          </span>
          <span>
            <strong>{label}</strong>
            <small>{text}</small>
          </span>
          <ArrowRight />
        </motion.a>
      ))}
    </section>
  )
}
function Hub({ login }: { login: boolean }) {
  const [role, select] = useState<Page>('pengurus')
  return (
    <div className="pile">
      <section className="co-op">
        <div>
          <Eyebrow>Desa Makmur · KDMP-01</Eyebrow>
          <h1>{login ? 'Masuk ke koperasi' : 'Coba simulasi'}</h1>
          <p>Jalankan satu musim tanam jagung dengan data contoh.</p>
          <div className="actions">
            <Action to={login ? 'daftar' : 'pengurus'}>
              {login ? 'Daftar anggota' : 'Mulai sebagai pengurus'}
            </Action>
          </div>
        </div>
      </section>
      {login ? (
        <section className="box panel pile">
          <h2>Pilih sesi latihan</h2>
          <div className="two">
            <label>
              Desa dan koperasi
              <select>
                <option>Desa Makmur · KDMP-01</option>
              </select>
            </label>
            <label>
              Peran aktif
              <select value={role} onChange={(e) => select(e.target.value as Page)}>
                {roles.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Button onClick={() => go(role)}>
            Masuk dengan peran ini <ArrowRight data-icon="inline-end" />
          </Button>
          <small>Sesi contoh melalui petugas. Tanpa akun sungguhan.</small>
        </section>
      ) : (
        <>
          <div className="rowline">
            <h2>Pilih peran Anda</h2>
            <a className="link" href="#daftar">
              Daftar anggota <ArrowRight />
            </a>
          </div>
          <Cards items={roles} />
        </>
      )}
      <Note title="Ruang latihan bersama">
        Semua peran memakai data contoh di peramban yang sama. Gunakan data rekaan. Tidak ada transaksi,
        akun, atau pesan keluar.
      </Note>
    </div>
  )
}
export function Village({
  page,
  model,
  message,
  error,
  volatile,
}: {
  page: VillagePage
  model: Model
  message: string
  error: string
  volatile: boolean
}) {
  const online = useOnline()
  const [entries, save, saved] = useStored(registrationKey, [demoEntry()])
  const [list, store] = useStored<Incident[]>('tasks-v3', [])
  const corrections = entries.filter((e) =>
    ['Perlu perbaikan', 'Ditolak'].includes(e.proofs.at(-1)!.state),
  ).length
  useEffect(() => {
    if (online && entries.some((e) => e.proofs.some((p) => !p.received)))
      save(acceptPending(entries, Date.now()))
  }, [entries, online])
  const inbox = { entries, save, online }
  if (page === 'simulasi' || page === 'masuk') return <Hub login={page === 'masuk'} />
  const updated = ['bursa', 'telaah', 'kalender'].includes(page)
  return (
    <div className="village" key={page}>
      <Intro title={pages[page]} />
      {(!saved || volatile) && (
        <Note title="Penyimpanan tidak tersedia. Data hanya berlaku untuk sesi ini." kind="warn" />
      )}
      {updated && error && (
        <div id="staff-error">
          <Note kind="warn" title={error} />
        </div>
      )}
      {updated && message && (
        <div className="v-flash">
          <Note kind="ok" title={message} />
        </div>
      )}
      {page === 'pekebun' && (
        <div className="pile">
          <section className="co-op">
            <div>
              <Tag gold>Tugas terdekat</Tag>
              <h2>{corrections ? 'Periksa kembali izin' : 'Catat kabar kebun'}</h2>
              <p>
                {corrections
                  ? 'Ada ' + corrections + ' bukti yang perlu ditinjau.'
                  : 'Laporkan perkembangan terbaru ke petugas.'}
              </p>
              <div className="actions">
                <Action to={corrections ? 'dokumen' : 'kegiatan'}>
                  {corrections ? 'Perbaiki bukti' : 'Catat kegiatan'}
                </Action>
              </div>
            </div>
          </section>
          <Cards items={farmer} />
        </div>
      )}
      {page === 'daftar' && <Enroll {...inbox} />}
      {(page === 'lapangan' || page === 'dokumen') && (
        <Documents {...inbox} officer={page === 'lapangan'} />
      )}
      {page === 'kalender' && <Calendar model={model} />}
      {page === 'bursa' && <Market key={model.s.revision} model={model} />}
      {page === 'kegiatan' && <Activities list={list} save={store} />}
      {page === 'pendapatan' && <Income model={model} />}
      {page === 'risiko' && <Risks list={list} save={store} model={model} corrections={corrections} />}
      {page === 'kas' && <Cash model={model} />}
      {page === 'telaah' && <Review model={model} />}
      {page === 'konten' && (
        <section className="box panel pile">
          <Tag>Admin konten · A-01</Tag>
          <h2>Video untuk pekebun</h2>
          <p>Pratinjau materi dan takarir di perangkat ini. Kembali ke video bawaan kapan saja.</p>
          <Action to="video">Kelola video panduan</Action>
        </section>
      )}
      {['daftar', 'dokumen', 'kalender', 'pendapatan', 'kegiatan'].includes(page) && (
        <a href="#pekebun" className="link extras">
          Ruang pekebun <ArrowRight />
        </a>
      )}
    </div>
  )
}
