import { assess } from './economics.ts'
import { plots, eligible, quota, currency, n } from './data.ts'

type Choice = 'Menunggu' | 'Setuju' | 'Menolak'
export type Match = {
  code: string
  proof: string
  grower: string
  owner: Choice
  worker: Choice
  withdrawn: boolean
}
export type Order = {
  kg: number
  price: number
  place: string
  date: string
  quality: string
  shipping?: number
  deadline?: string
}
type Receipt = {
  ref: string
  amount: number
  reason: string
  time: string
  approved: boolean
  version: number
}
export type Lot = {
  plot: string
  gross: number
  tare: number
  kg: number
  proof: string
  grade: string
  date: string
  rate: number
}
type Shipment = { kg: number; ref: string; accepted: number | null; reason: string }
type Audit = { at: number; by: string; note: string }
export type Simulation = {
  matches: Match[]
  prior: number
  order: Order | null
  request?: Order
  rejection?: string
  archive?: Order[]
  heldUntil?: number
  assumptions?: Record<string, string>
  reviews?: { version: number; at: number; note: string }[]
  version: number
  buyer: boolean
  board: boolean
  receipts: Receipt[]
  active: boolean
  lockedPlots: string[]
  lots: Lot[]
  sends: Shipment[]
  returns: string
  cost: number | null
  costRef: string
  wage: {
    status: 'Belum dibayar' | 'Menunggu konfirmasi' | 'Diterima' | 'Disengketakan'
    date: string
    proof: string
    personal: number
    issue: string
  }
  closed: boolean
  history: Audit[]
  revision: string
}
export const fee = 480000
export function seed(ready: boolean): Simulation {
  const matches: Match[] = plots.filter(eligible).map((p, i) => ({
    code: p.code,
    proof: ready ? 'IZ-' + p.code : '',
    grower: 'G-0' + (i + 1),
    owner: ready ? 'Setuju' : 'Menunggu',
    worker: ready ? 'Setuju' : 'Menunggu',
    withdrawn: false,
  }))
  const at = Date.now()
  return {
    matches,
    prior: 0,
    order: null,
    version: 0,
    buyer: false,
    board: false,
    active: false,
    lockedPlots: [],
    receipts: [],
    lots: [],
    sends: [],
    returns: '',
    cost: null,
    costRef: '',
    wage: { status: 'Belum dibayar', date: '', proof: '', personal: 0, issue: '' },
    closed: false,
    revision: at + '-0',
    history: ready
      ? matches.map((m) => ({
          at,
          by: 'Data latihan',
          note: m.code + ' · ' + m.proof + ' · pemilik dan ' + m.grower + ' setuju dalam contoh tertulis.',
        }))
      : [{ at, by: 'Petugas P-01', note: 'Pemeriksaan musim M-01 dimulai.' }],
  }
}
export function included(m: Match) {
  return !!m.proof && !m.withdrawn && m.owner === 'Setuju' && m.worker === 'Setuju'
}
const sum = (items: number[]) => items.reduce((acc, x) => acc + x, 0)
export function summary(s: Simulation) {
  const codes = s.matches.filter(included).map((m) => m.code)
  const capacity = quota(codes, s.prior)
  const total = s.order ? s.order.kg * s.order.price : 0
  const received = sum(s.sends.map((x) => x.accepted ?? 0))
  const pending = s.sends.find((x) => x.accepted === null)
  const returned = sum(s.sends.map((x) => (x.accepted === null ? 0 : x.kg - x.accepted)))
  const outstanding = (s.order?.kg ?? 0) - received
  const stock = sum(s.lots.map((l) => l.kg)) - sum(s.sends.map((x) => x.kg))
  const shortage = Math.max(0, outstanding - stock - (pending?.kg ?? 0))
  const replacements = sum(s.lots.map((l) => l.kg * l.rate))
  const wagePaid = s.wage.proof ? fee : 0
  const cashIn = s.active ? total : 0
  const cashOut = (s.cost ?? 0) + replacements + wagePaid
  const cash = cashIn - cashOut
  const last = s.receipts.at(-1)
  const current = last?.version === s.version ? last : undefined
  const held = !s.active && s.heldUntil && s.heldUntil > Date.now() ? (s.order?.kg ?? 0) : 0
  const free = Math.max(0, capacity.remaining - (s.active ? (s.order?.kg ?? 0) : held))
  const changed = s.active && codes.join(',') !== s.lockedPlots.join(',')
  const canClose =
    s.active &&
    outstanding === 0 &&
    !pending &&
    (!returned || !!s.returns) &&
    s.wage.status === 'Diterima' &&
    s.cost !== null
  return {
    codes,
    ...capacity,
    total,
    received,
    pending,
    returned,
    outstanding,
    stock,
    shortage,
    replacements,
    wagePaid,
    cashIn,
    cashOut,
    cash,
    current,
    held,
    free,
    changed,
    canClose,
  }
}
export type Command =
  | { kind: 'check'; code: string; proof: string; grower: string }
  | { kind: 'decision'; code: string; side: 'owner' | 'worker'; choice: 'Setuju' | 'Menolak' }
  | { kind: 'cancel'; code: string; reason: string }
  | { kind: 'prior'; kg: number }
  | { kind: 'reserve'; kg: number }
  | { kind: 'decline'; code: string; grower: string }
  | { kind: 'draft'; value: Order; assumptions?: Record<string, string>; review?: string }
  | { kind: 'request'; value: Order; upfront: boolean; assumptions?: Record<string, string> }
  | { kind: 'reject'; reason: string }
  | { kind: 'review'; note: string }
  | { kind: 'approve'; side: 'buyer' | 'board' }
  | { kind: 'pay'; amount: number; ref: string; reason: string; time: string }
  | { kind: 'activate' }
  | { kind: 'lot'; value: Lot }
  | { kind: 'send'; ref: string; kg: number }
  | { kind: 'receive'; accepted: number; reason: string }
  | { kind: 'returns'; reason: string }
  | { kind: 'cost'; amount: number; ref: string }
  | { kind: 'wage'; date: string; ref: string }
  | { kind: 'accept'; personal: number }
  | { kind: 'dispute'; reason: string }
  | { kind: 'resolve'; proof: string; reason: string }
  | { kind: 'close' }
const valid = (value: number) => Number.isSafeInteger(value) && value >= 0
const positive = (value: number) => valid(value) && value > 0
function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message)
}
export function apply(previous: Simulation, cmd: Command): Simulation {
  const s = structuredClone(previous)
  const q = summary(s)
  const at = Date.now()
  function log(note: string, by = 'Petugas P-01') {
    s.history.push({ at, by, note })
  }
  function reference(raw: string) {
    const ref = raw.trim().toUpperCase()
    check(ref, 'Masukkan nomor bukti.')
    const all = [
      ...s.receipts.map((r) => r.ref),
      ...s.lots.map((l) => l.proof),
      ...s.sends.map((r) => r.ref),
      s.costRef,
      s.wage.proof,
    ]
    check(
      !all.includes(ref),
      'Bukti ' + ref + ' sudah tercatat. Lihat riwayat pertama di Laporan. Saldo tidak berubah.',
    )
    return ref
  }
  function resetDraft() {
    if (s.active || !s.order) return
    const cap = summary(s).remaining
    const before = s.order.kg
    ;(s.archive ??= []).push({ ...s.order })
    if (!cap) s.order = null
    else s.order.kg = Math.min(cap, before)
    s.board = false
    s.buyer = false
    s.version++
    log(
      'Tinjau ulang draf. Volume ' +
        n(before) +
        ' kg menjadi ' +
        n(s.order?.kg ?? 0) +
        ' kg. Persetujuan dan verifikasi lama tidak berlaku.',
    )
  }
  check(!s.closed, 'Latihan sudah ditutup.')
  if (
    ['lot', 'send', 'receive', 'returns', 'cost', 'wage', 'accept', 'dispute', 'resolve', 'close'].includes(
      cmd.kind,
    )
  )
    check(s.active, 'Aktifkan akad simulasi lebih dahulu.')
  if (['prior', 'draft', 'approve', 'pay', 'activate', 'request', 'reject', 'reserve'].includes(cmd.kind))
    check(!s.active, 'Data pokok akad terkunci.')
  if (['approve', 'pay', 'activate'].includes(cmd.kind))
    check(!s.heldUntil || s.heldUntil > at, 'Waktu pemesanan kuota habis. Buat penawaran baru di bursa.')
  switch (cmd.kind) {
    case 'request': {
      check(!s.order && !s.request, 'Selesaikan permintaan sebelumnya.')
      check(cmd.upfront, 'Akad salam memerlukan pembayaran penuh di muka.')
      check(
        positive(cmd.value.kg) &&
          positive(cmd.value.price) &&
          valid(cmd.value.shipping ?? 0) &&
          cmd.value.quality.trim() &&
          cmd.value.place.trim() &&
          cmd.value.date >= '2027-05-01' &&
          cmd.value.deadline &&
          cmd.value.deadline < cmd.value.date,
        'Periksa jumlah, mutu, lokasi, dan tanggal penawaran.',
      )
      s.request = { ...cmd.value }
      s.rejection = ''
      s.assumptions = cmd.assumptions
      log('Permintaan jagung · ' + describe(cmd.value), 'Pembeli B-01')
      break
    }
    case 'reject':
      check((s.order || s.request) && cmd.reason.trim(), 'Catat alasan penolakan.')
      if (s.order) (s.archive ??= []).push({ ...s.order })
      s.order = null
      s.request = undefined
      s.heldUntil = undefined
      s.assumptions = undefined
      s.rejection = cmd.reason
      s.buyer = false
      s.board = false
      s.version++
      log('Tawaran ditolak. Kuota dilepas. ' + cmd.reason, 'Pengurus K-01')
      break
    case 'review':
      check(s.order && cmd.note.trim(), 'Pilih draf dan lengkapi catatan.')
      ;(s.reviews ??= []).push({ version: s.version, at, note: cmd.note })
      log('Catatan versi ' + s.version + ' · ' + cmd.note, 'Penelaah T-01')
      break
    case 'check': {
      const m = s.matches.find((m) => m.code === cmd.code)
      check(m && cmd.proof.trim() && cmd.grower, 'Periksa izin, masa akses, dan bukti petak.')
      const proof = cmd.proof.trim().toUpperCase()
      check(
        !s.matches.some((x) => x.code !== m.code && x.proof === proof),
        'Bukti izin sudah dipakai di petak lain.',
      )
      check(
        !s.matches.some(
          (x) =>
            x.code !== m.code &&
            x.grower === cmd.grower &&
            x.proof &&
            !x.withdrawn &&
            x.worker !== 'Menolak' &&
            x.owner !== 'Menolak',
        ),
        'Penggarap sudah terjadwal di petak lain. Pilih calon lain.',
      )
      log(
        m.code +
          ' · Bukti ' +
          (m.proof || 'kosong') +
          ' menjadi ' +
          proof +
          ' · calon ' +
          m.grower +
          ' menjadi ' +
          cmd.grower +
          '. Izin, periode, dan batas diperiksa.',
      )
      Object.assign(m, {
        proof,
        grower: cmd.grower,
        owner: 'Menunggu',
        worker: 'Menunggu',
        withdrawn: false,
      })
      break
    }
    case 'decision': {
      const m = s.matches.find((m) => m.code === cmd.code)
      check(
        m?.proof &&
          !m.withdrawn &&
          m[cmd.side] === 'Menunggu' &&
          m.owner !== 'Menolak' &&
          m.worker !== 'Menolak',
        'Periksa kembali kecocokan ini.',
      )
      m[cmd.side] = cmd.choice
      log(
        m.code +
          ' · ' +
          (cmd.side === 'owner' ? 'Pemilik' : 'Penggarap ' + m.grower) +
          ' · ' +
          cmd.choice +
          ' setelah dibacakan (latihan).',
      )
      break
    }
    case 'cancel': {
      const m = s.matches.find((m) => m.code === cmd.code)
      check(m && included(m) && cmd.reason.trim(), 'Pilih petak aktif dan berikan alasan pembatalan.')
      m.withdrawn = true
      log(m.code + ' · akses dibatalkan. ' + cmd.reason.trim() + (s.active ? ' Volume akad tetap.' : ''))
      break
    }
    case 'decline': {
      const m = s.matches.find((x) => x.code === cmd.code)
      check(m && !included(m) && cmd.grower, 'Petak sudah terikat atau penggarap tidak dikenal.')
      log(cmd.code + ' · Tidak berminat. Petak tidak diikat.', cmd.grower)
      break
    }
    case 'reserve': {
      check(
        positive(cmd.kg) && cmd.kg <= q.free,
        'Kuota bebas ' + n(q.free) + ' kg. Kurangi jumlah yang ingin dipesan.',
      )
      s.prior += cmd.kg
      log('Pesanan lain menggunakan ' + n(cmd.kg) + ' kg. Kuota bebas ' + n(q.free - cmd.kg) + ' kg.')
      if (s.order && !q.held) resetDraft()
      break
    }
    case 'prior': {
      check(
        valid(cmd.kg) && cmd.kg <= q.proposal * 1000 - q.held,
        'Volume harus berada dalam kapasitas yang tersedia.',
      )
      log(
        'Kuota lain berubah dari ' +
          n(s.prior) +
          ' kg menjadi ' +
          n(cmd.kg) +
          ' kg untuk latihan pesanan terdahulu.',
      )
      s.prior = cmd.kg
      resetDraft()
      break
    }
    case 'draft': {
      const d = cmd.value
      check(
        positive(d.kg) && d.kg <= q.remaining,
        'Kuota tersisa ' + n(q.remaining) + ' kg. Periksa kembali volume.',
      )
      check(
        positive(d.price) &&
          positive(d.kg * d.price) &&
          d.place.trim() &&
          d.quality.trim() &&
          d.date >= '2027-05-01',
        'Lengkapi harga, mutu, tempat dan tanggal serah mulai 1 Mei 2027.',
      )
      if (s.order) log('Draf sebelumnya · ' + describe(s.order))
      check(valid(d.shipping ?? 0), 'Periksa ongkos angkut.')
      if (s.order || s.request) (s.archive ??= []).push({ ...(s.order || s.request)! })
      if (cmd.assumptions) {
        const result = assess(d, cmd.assumptions)
        check(
          result.valid && d.kg <= result.cap,
          'Volume melebihi kapasitas asumsi atau ada angka yang salah.',
        )
        check(!result.review || cmd.review?.trim(), 'Perlu keputusan pengurus setelah meninjau risiko.')
        s.assumptions = { ...cmd.assumptions }
        s.heldUntil = at + 30 * 60 * 1000
        if (cmd.review) log('Hasil tinjauan · ' + cmd.review, 'Pengurus K-01')
      }
      s.request = undefined
      s.rejection = ''
      s.order = { ...d }
      s.version++
      s.buyer = false
      s.board = false
      log('Tinjau draf versi ' + s.version + ' · ' + describe(d) + '. Minta kedua persetujuan.')
      break
    }
    case 'approve':
      check(s.order && !s[cmd.side], 'Periksa kembali draf dan persetujuan.')
      s[cmd.side] = true
      log('Setuju draf versi ' + s.version, cmd.side === 'buyer' ? 'Pembeli B-01' : 'Pengurus K-01')
      break
    case 'pay': {
      check(
        s.order && s.buyer && s.board && positive(cmd.amount) && cmd.time,
        'Lengkapi dua persetujuan, waktu, dan nilai pembayaran.',
      )
      const ref = reference(cmd.ref)
      check(!q.current || cmd.reason.trim(), 'Jelaskan hasil pemeriksaan bukti sebelumnya.')
      s.receipts.push({
        ref,
        amount: cmd.amount,
        reason: cmd.reason,
        time: cmd.time,
        approved: false,
        version: s.version,
      })
      log(
        'Bukti ' +
          ref +
          ' · ' +
          cmd.time.replace('T', ' ') +
          ' · ' +
          currency(cmd.amount) +
          (cmd.amount !== q.total ? ' · tidak cocok' : ' · menunggu verifikasi') +
          '. ' +
          cmd.reason,
        'Bendahara K-02',
      )
      break
    }
    case 'activate': {
      check(
        q.current &&
          s.order &&
          q.current.amount === q.total &&
          s.buyer &&
          s.board &&
          s.order.kg <= q.remaining,
        'Pembayaran penuh dan persetujuan belum terverifikasi.',
      )
      q.current.approved = true
      s.active = true
      s.lockedPlots = q.codes
      log(
        'Bukti ' + q.current.ref + ' dan dokumen sesuai. SAL-01 aktif · ' + n(s.order.kg) + ' kg.',
        'Pemeriksa K-03',
      )
      break
    }
    case 'lot': {
      const l = { ...cmd.value, proof: reference(cmd.value.proof) }
      check(
        l.plot.trim() &&
          positive(l.gross) &&
          valid(l.tare) &&
          positive(l.kg) &&
          l.kg <= l.gross - l.tare &&
          l.grade.trim() &&
          l.date,
        'Periksa bukti, mutu, dan berat. Kg lolos uji tidak boleh melebihi berat bersih.',
      )
      check(l.kg <= q.shortage, 'Jumlah melebihi kebutuhan yang belum tersedia.')
      if (l.rate !== 0)
        check(positive(l.rate) && l.rate * l.kg <= q.cash, 'Periksa harga pengganti dan saldo kas.')
      else
        check(
          l.plot === s.lockedPlots.join(', ') || s.lockedPlots.includes(l.plot),
          'Petak tidak termasuk dalam akad ini.',
        )
      s.lots.push(l)
      log(
        l.proof +
          ' · ' +
          l.plot +
          ' · ' +
          n(l.kg) +
          ' kg lolos uji · ' +
          l.grade +
          (l.rate ? ' · ' + currency(l.kg * l.rate) : ''),
      )
      break
    }
    case 'send': {
      const ref = reference(cmd.ref)
      check(
        !q.pending && positive(cmd.kg) && cmd.kg <= q.stock && cmd.kg <= q.outstanding,
        'Periksa stok bebas, kiriman berjalan, dan sisa kewajiban.',
      )
      s.sends.push({ ref, kg: cmd.kg, accepted: null, reason: '' })
      log(ref + ' · kirim ' + n(cmd.kg) + ' kg')
      break
    }
    case 'receive': {
      const shipment = q.pending
      check(
        shipment && valid(cmd.accepted) && cmd.accepted <= shipment.kg,
        'Jumlah diterima tidak boleh melebihi jumlah kiriman.',
      )
      check(cmd.accepted === shipment.kg || cmd.reason.trim(), 'Catat alasan penolakan barang.')
      shipment.accepted = cmd.accepted
      shipment.reason = cmd.reason
      if (shipment.kg > cmd.accepted) s.returns = ''
      log(
        shipment.ref +
          ' · diterima ' +
          n(cmd.accepted) +
          ' kg · retur ' +
          n(shipment.kg - cmd.accepted) +
          ' kg. ' +
          cmd.reason,
        'Pembeli B-01',
      )
      break
    }
    case 'returns':
      check(q.returned && cmd.reason.trim(), 'Catat penanganan retur.')
      s.returns = cmd.reason
      log('Penanganan retur · ' + s.returns)
      break
    case 'cost':
      check(
        s.cost === null && valid(cmd.amount) && cmd.amount <= q.cash,
        'Periksa biaya operasi dan saldo kas.',
      )
      s.costRef = reference(cmd.ref)
      s.cost = cmd.amount
      log(s.costRef + ' · biaya di luar upah dan pengganti ' + currency(cmd.amount), 'Bendahara K-02')
      break
    case 'wage':
      check(!s.wage.proof && cmd.date && fee <= q.cash, 'Periksa tanggal, bukti dan kas yang tersedia.')
      s.wage.proof = reference(cmd.ref)
      s.wage.date = cmd.date
      s.wage.status = 'Menunggu konfirmasi'
      log(s.wage.proof + ' · dibayar ' + currency(fee) + ' pada ' + cmd.date, 'Bendahara K-02')
      break
    case 'accept':
      check(
        s.wage.status === 'Menunggu konfirmasi' && valid(cmd.personal),
        'Periksa pembayaran dan biaya pribadi.',
      )
      s.wage.status = 'Diterima'
      s.wage.personal = cmd.personal
      log('Upah diterima. Biaya pribadi ' + currency(cmd.personal), 'Penggarap')
      break
    case 'dispute':
      check(s.wage.status === 'Menunggu konfirmasi' && cmd.reason.trim(), 'Catat selisih upah.')
      s.wage.issue = cmd.reason
      s.wage.status = 'Disengketakan'
      log('Keberatan upah · ' + cmd.reason, 'Penggarap')
      break
    case 'resolve':
      check(
        s.wage.status === 'Disengketakan' && cmd.proof.trim() && cmd.reason.trim(),
        'Masukkan hasil pemeriksaan dan bukti penyelesaian.',
      )
      s.wage.status = 'Menunggu konfirmasi'
      log(
        'Penyelesaian · ' + cmd.reason + ' · ' + cmd.proof + '. Minta konfirmasi ulang.',
        'Pemeriksa K-03',
      )
      break
    case 'close':
      check(q.canClose, 'Kewajiban, retur, biaya, dan hak anggota harus diselesaikan lebih dahulu.')
      s.closed = true
      log('Rekonsiliasi selesai. Simulasi ditutup.', 'Pengurus K-01')
      break
  }
  if (q.codes.join() !== summary(s).codes.join()) resetDraft()
  s.revision = at + '-' + s.history.length
  return s
}
export function describe(order: Order) {
  return (
    n(order.kg) +
    ' kg × ' +
    currency(order.price) +
    '/kg · ' +
    order.place +
    ' · ' +
    order.date +
    ' · ' +
    order.quality +
    ' · ongkos ' +
    currency(order.shipping ?? 0)
  )
}
