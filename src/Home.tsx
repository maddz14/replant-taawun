import { Play, BookOpen, ArrowRight, ShieldCheck, UsersRound } from 'lucide-react'
import { motion } from 'motion/react'
import { useSeries } from './effects'
import { Action, Eyebrow, Spot, pages } from './ui'

const activities = [
  ['lahan', 'Cek luas dan izin pemilik lahan.'],
  ['hitung', 'Perkirakan hasil panen jagung.'],
  ['bantuan', 'Siapkan pertanyaan untuk pengurus.'],
] as const

export default function Home() {
  const hero = useSeries()
  return (
    <>
      <section className="hero" ref={hero}>
        <div className="wrap">
          <Eyebrow>Panduan pekebun sawit</Eyebrow>
          <h1>
            Mulai dari
            <br />
            kebun{' '}
            <span>
              Anda
              <svg data-draw="" aria-hidden="true" viewBox="0 0 216 20" preserveAspectRatio="none">
                <path d="M3 15Q74 -9 209 8Q221 12 210 14Q96 6 9 20Q0 20 3 15Z" fill="#f7bb37" />
              </svg>
            </span>
          </h1>
          <p>Temukan lahan dan hitung hasil panen jagung selama peremajaan sawit.</p>
          <div className="actions">
            <a className="btn primary" href="#video">
              <span className="play">
                <Play size={15} fill="currentColor" />
              </span>
              Tonton panduan
            </a>
            <a className="btn outline" href="#panduan">
              <BookOpen />
              Baca panduan
            </a>
          </div>
        </div>
      </section>
      <section className="activities wrap" aria-labelledby="activity-title">
        <div className="activity-head">
          <h2 id="activity-title">Pilih kegiatan</h2>
          <a className="link" href="#simulasi">
            Coba simulasi <ArrowRight />
          </a>
        </div>
        <div className="activity-grid">
          {activities.map(([id, desc]) => (
            <motion.a
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              key={id}
              href={'#' + id}
              className="activity"
            >
              <Spot type={id} />
              <span className="content">
                <strong>{pages[id]}</strong>
                <span>{desc}</span>
              </span>
              <ArrowRight className="arrow" strokeWidth={2.3} />
            </motion.a>
          ))}
        </div>
      </section>
      <section className="wrap co-op">
        <div>
          <Eyebrow>Koperasi Desa Merah Putih</Eyebrow>
          <h2>Kelola kebun bersama</h2>
          <p>Ajukan lahan, periksa izin, atau coba jadi pengurus koperasi.</p>
          <div className="actions">
            <Action to="simulasi">Pilih peran</Action>
            <a href="#daftar" className="link">
              Daftar anggota
            </a>
            <a className="link mobile-join" href="#masuk">
              Masuk
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
export function Footer() {
  return (
    <footer className="wrap no-print">
      <span>
        <ShieldCheck />
        Data contoh hanya digunakan di perangkat ini.
      </span>
      <a href="#pengurus" className="link">
        <UsersRound />
        Simulasi pengurus
      </a>
    </footer>
  )
}
