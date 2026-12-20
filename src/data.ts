export const plots = [
  { code: 'A01', area: 1, months: 5, permission: true, block: 'Utara' },
  { code: 'A02', area: 1.5, months: 5, permission: true, block: 'Timur' },
  { code: 'A03', area: 2.5, months: 7, permission: true, block: 'Selatan' },
  { code: 'A04', area: 1, months: 2, permission: true, block: 'Barat' },
  { code: 'A05', area: 2, months: 6, permission: false, block: 'Utara' },
]
export type Plot = (typeof plots)[number]
export const minMonths = 5
export const eligible = (plot: Plot) => plot.permission && plot.months >= minMonths
export const reason = (plot: Plot) =>
  !plot.permission ? 'Tunggu izin pemilik' : !eligible(plot) ? 'Waktu terlalu singkat' : 'Bisa digarap'
export const n = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 6 })
export const currency = (v: number) => 'Rp' + n(v)
export function parseArea(raw: string) {
  const value = raw.trim().replace(',', '.')
  if (!/^\d*(\.\d{1,4})?$/.test(value)) return null
  const result = Number(value)
  return result > 0 && result <= 1e8 ? result : null
}
export function estimate(area: number) {
  const units = Math.round(area * 10000)
  return { production: (units * 5) / 10000, reserve: units / 10000, proposal: (units * 4) / 10000 }
}
export function quota(codes: string[], bookedKg: number) {
  const area = plots
    .filter((p) => eligible(p) && codes.includes(p.code))
    .reduce((sum, p) => sum + p.area, 0)
  const result = estimate(area)
  const proposedKg = Math.round(result.proposal * 1000)
  return {
    area,
    ...result,
    remaining: Math.max(proposedKg - bookedKg, 0),
    shortage: Math.max(bookedKg - proposedKg, 0),
  }
}
export const steps = [
  [
    'Kenali peran Anda',
    'Pemilik menyediakan lahan selama peremajaan sawit. Penggarap menanam dan merawat jagung. Anda bisa menjalankan kedua peran. Pengurus koperasi membantu memeriksa dan mencatat kesepakatan.',
  ],
  [
    'Cari lahan yang sesuai',
    'Periksa luas yang bisa ditanami, izin pemilik, dan lama akses. Contoh ini perlu empat bulan untuk menanam hingga panen dan satu bulan cadangan. Minta pengurus memeriksa batas petak agar lahan tidak dihitung dua kali.',
  ],
  [
    'Hitung perkiraan panen',
    'Gunakan luas yang benar-benar bisa ditanami. Dalam contoh ini, 1 ha menghasilkan sekitar 5 ton jagung. Sisihkan 20% untuk risiko panen. Batas usulan kontraknya 4 ton. Tanyakan perkiraan setempat kepada penyuluh.',
  ],
  [
    'Sepakati hak dan biaya',
    'Tanyakan pembagian hasil, biaya, risiko, dan tanggal pembayaran. Uang pembeli untuk koperasi berbeda dari upah penggarap. Anda boleh menolak dan memilih petak lain. Mintalah salinan tertulis jika setuju.',
  ],
  [
    'Catat hasil panen',
    'Catat tanggal, berat bersih, jumlah yang diterima pembeli, dan pembayaran yang Anda terima. Simpan bukti timbang dan bukti pembayaran. Laporkan selisih kepada pengurus.',
  ],
]
export const questions = [
  'Siapa yang memberi izin dan sampai kapan saya boleh menggarap lahan?',
  'Berapa luas yang bisa ditanami dan berapa lama waktu yang diperlukan?',
  'Siapa yang membayar benih, pupuk, dan ongkos angkut?',
  'Berapa upah atau bagian hasil saya dan kapan saya dibayar?',
  'Apa yang harus saya lakukan jika panen kurang atau hasil timbang berbeda?',
  'Bolehkah saya menolak, memilih petak lain, atau meminta salinan kesepakatan?',
]
