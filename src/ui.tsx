import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Printer, Sprout } from 'lucide-react'

export const villagePages = {
  simulasi: 'Coba simulasi',
  masuk: 'Masuk',
  daftar: 'Daftar anggota',
  pekebun: 'Ruang pekebun',
  dokumen: 'Dokumen saya',
  lapangan: 'Kunjungan dan bukti',
  kalender: 'Kalender kebun',
  kegiatan: 'Kegiatan kebun',
  pendapatan: 'Pendapatan saya',
  bursa: 'Bursa jagung',
  risiko: 'Kotak masuk dan risiko',
  kas: 'Kas koperasi',
  telaah: 'Telaah akad',
  konten: 'Kelola konten',
}
export type VillagePage = keyof typeof villagePages
export type Page =
  VillagePage | 'beranda' | 'panduan' | 'video' | 'lahan' | 'hitung' | 'bantuan' | 'pengurus' | 'formulir'
export const pages: Record<Page, string> = {
  ...villagePages,
  beranda: 'Beranda',
  panduan: 'Panduan',
  video: 'Video',
  lahan: 'Cari lahan',
  hitung: 'Hitung panen',
  bantuan: 'Minta bantuan',
  pengurus: 'Simulasi pengurus',
  formulir: 'Formulir kertas',
}
export function go(page: Page) {
  if (location.hash !== '#' + page) location.hash = page
  else window.scrollTo(0, 0)
}
export function Spot({ type }: { type: 'lahan' | 'hitung' | 'bantuan' }) {
  return <span className={'spot ' + type} aria-hidden="true" />
}
export function Action({
  to,
  children,
  kind = 'primary',
  onClick,
}: {
  to: Page
  children: ReactNode
  kind?: string
  onClick?: () => void
}) {
  return (
    <a className={'btn ' + kind} href={'#' + to} onClick={onClick}>
      {children}
      <ArrowRight />
    </a>
  )
}
export function PrintButton({ children = 'Cetak halaman' }: { children?: ReactNode }) {
  return (
    <button type="button" className="btn outline no-print" onClick={() => window.print()}>
      <Printer />
      {children}
    </button>
  )
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <Sprout size={24} strokeWidth={2.3} />
      {children}
    </div>
  )
}
export function Intro({
  title,
  desc,
  spot,
}: {
  title: string
  desc?: ReactNode
  spot?: 'lahan' | 'hitung' | 'bantuan'
}) {
  return (
    <div className="intro">
      {spot && <Spot type={spot} />}
      <div>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
    </div>
  )
}
export function Back() {
  return (
    <button
      type="button"
      className="back link no-print"
      onClick={() => (history.state?.localBack ? history.back() : go('beranda'))}
    >
      <ArrowLeft /> Kembali
    </button>
  )
}
export function getLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('taawun-' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function setLocal(key: string, value: unknown) {
  try {
    localStorage.setItem('taawun-' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function dateTime(value: number) {
  return new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}
