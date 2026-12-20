export const blurry =
  'Bagian tanggal berakhirnya izin tidak terbaca. Foto ulang halaman yang memuat tanggal tersebut.'
export const demoProof = 'Contoh izin buram'
export const clearProof = 'Contoh izin jelas'
export const registrationKey = 'pengajuan-v3'
type Outcome = 'Dikirim' | 'Diperiksa' | 'Perlu perbaikan' | 'Ditolak' | 'Terverifikasi' | 'Keberatan'
export type Proof = {
  channel: string
  at: number
  received?: number
  decision?: number
  state: Outcome
  reason: string
  appeal?: string
}
export type Entry = {
  id: string
  name: string
  block: string
  owner: boolean
  details: string
  created: number
  proofs: Proof[]
}
export function proof(channel: string, online: boolean): Proof {
  const at = Date.now()
  return { channel, at, received: online ? at : undefined, reason: '', state: 'Dikirim' }
}
export function demoEntry(): Entry {
  const created = Date.now() - 3600000
  return {
    id: 'REG-002',
    name: 'Budi',
    block: 'A02',
    details: 'Perpanjangan akses untuk musim berikutnya · 1,5 ha. Izin musim M-01 terpisah.',
    created,
    owner: true,
    proofs: [
      {
        channel: demoProof,
        at: created,
        received: created,
        decision: created + 60000,
        reason: blurry,
        state: 'Perlu perbaikan',
      },
    ],
  }
}
export function acceptPending(all: Entry[], now: number) {
  return all.map((item) => ({
    ...item,
    proofs: item.proofs.map((p) => (p.received ? p : { ...p, received: now })),
  }))
}
export function replaceLatest(entry: Entry, patch: Partial<Proof>) {
  const proofs = entry.proofs.slice()
  proofs[proofs.length - 1] = { ...proofs.at(-1)!, ...patch }
  return { ...entry, proofs }
}
export type Incident = {
  id: string
  kind: string
  at: number
  plot: string
  date: string
  detail: string
  loss: number
  area: number
  visit?: string
  resolution?: string
}
