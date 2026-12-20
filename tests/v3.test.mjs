import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed, apply, summary } from '../src/cooperative.ts'
import { assess, deficits } from '../src/economics.ts'
import { acceptPending, proof, demoEntry, replaceLatest } from '../src/cases.ts'

const o = {
  kg: 20000,
  price: 5000,
  place: 'Gudang',
  quality: 'Kering',
  date: '2027-05-31',
  deadline: '2026-12-31',
  shipping: 0,
}
const v = {
  area: '5',
  productivity: '5',
  reserve: '20',
  cost: '70000000',
  harvest: '18000',
  substitute: '6000',
  available: '12000000',
  surplus: '4500',
}
test('B01 · kelayakan, angkut, batas dana dan harga impas', () => {
  assert.deepEqual(assess(o, v), {
    valid: true,
    cap: 20000,
    initial: 30000000,
    replacement: 12000000,
    balance: 18000000,
    breakEven: 3500,
    review: false,
  })
  assert.equal(assess({ ...o, shipping: 1000000 }, v).balance, 17000000)
  assert.equal(assess({ ...o, price: 4000 }, v).review, true)
  assert.equal(assess(o, { ...v, available: '11999999' }).review, true)
  assert.equal(assess(o, { ...v, area: '3,5' }).cap, 14000)
})
test('U11 · tinjau kembali, kuota kedaluwarsa, dan penolakan', () => {
  const request = { kind: 'request', value: o, upfront: true }
  assert.throws(() => apply(seed(true), { ...request, upfront: false }))
  const s = apply(seed(true), request)
  const a = apply(s, { kind: 'draft', value: o, assumptions: v })
  const b = apply(a, { kind: 'approve', side: 'buyer' })
  const c = apply(b, { kind: 'draft', value: { ...o, price: 5300 }, assumptions: v })
  assert.equal(c.archive.at(-1).price, 5000)
  assert.equal(c.buyer, false)
  assert.equal(c.board, false)
  assert.equal(c.version, 2)
  assert.throws(() => apply({ ...c, heldUntil: 1 }, { kind: 'approve', side: 'board' }))
  const d = apply(c, { kind: 'reject', reason: 'Biaya tinggi' })
  assert.equal(d.order, null)
  assert.equal(d.heldUntil, undefined)
  assert.equal(summary(d).remaining, 20000)
})
test('U09 dan U13 · bukti versi baru dan dua pengiriman ulang luring', () => {
  const e = demoEntry()
  e.proofs.push(proof('Jelas', false))
  const entries = acceptPending(acceptPending([e], 1000), 2000)
  assert.equal(entries.length, 1)
  assert.equal(entries[0].proofs[1].received, 1000)
  const after = replaceLatest(entries[0], { state: 'Terverifikasi' })
  assert.equal(after.proofs.length, 2)
  assert.equal(after.proofs[0].state, 'Perlu perbaikan')
  assert.equal(after.proofs[1].state, 'Terverifikasi')
})
test('U15 · defisit keluarga dengan dan tanpa defisit awal', () => {
  assert.equal(deficits(3000000, 1000000, 2000000).percent, 50)
  assert.equal(deficits(3000000, 3000000, 2000000).percent, null)
})
test('U03 · kuota 6 ton hanya menerima satu tambahan 4 ton', () => {
  const before = apply(apply(seed(true), { kind: 'prior', kg: 8000 }), {
    kind: 'cancel',
    code: 'A02',
    reason: 'Akses ditarik',
  })
  const cmd = { kind: 'reserve', kg: 4000 }
  const after = apply(before, cmd)
  assert.equal(summary(after).free, 2000)
  assert.throws(() => apply(after, cmd), /2.000 kg/)
})
