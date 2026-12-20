import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plots, eligible, parseArea, estimate, quota } from '../src/data.ts'
import { seed, apply, summary, fee } from '../src/cooperative.ts'
const order = { kg: 20000, price: 5000, place: 'Gudang', date: '2027-05-31', quality: 'Kering' }
const draft = { kind: 'draft', value: order }
const approve = [
  { kind: 'approve', side: 'buyer' },
  { kind: 'approve', side: 'board' },
]
const pay = { kind: 'pay', amount: 1e8, ref: 'BYR1', time: '2027-01-01T10:00', reason: '' }
const activate = { kind: 'activate' }
const cancel = { kind: 'cancel', code: 'A02', reason: 'Pemilik menarik izin' }
const run = (s, ...commands) => commands.reduce(apply, s)
const active = () => run(seed(true), draft, ...approve, pay, activate)
test('Pemisah desimal, nilai nol, negatif dan input rusak', () => {
  for (const raw of ['0', '-1', '', '3,5,5', '3ha', 'Infinity', '2e1', '3.00000'])
    assert.equal(parseArea(raw), null)
  for (const raw of ['3,5', '3.5']) assert.equal(estimate(parseArea(raw)).proposal, 14)
  assert.deepEqual(estimate(1), { production: 5, proposal: 4, reserve: 1 })
})
test('A04 dan A05 tertunda, tidak ada petak ganda', () => {
  assert.deepEqual(
    plots.filter(eligible).map((p) => p.code),
    ['A01', 'A02', 'A03'],
  )
  assert.equal(quota([...plots.map((p) => p.code), 'A01'], 0).area, 5)
})
test('Perlu bukti, dua persetujuan dan masa kerja yang sesuai', () => {
  const verify = { kind: 'check', code: 'A01', proof: 'B01', grower: 'G-01' }
  const agree = { kind: 'decision', code: 'A01', side: 'worker', choice: 'Setuju' }
  assert.throws(() => apply(seed(false), agree))
  assert.throws(() => apply(seed(false), { ...verify, code: 'A04' }))
  const s = run(seed(false), verify, agree)
  assert.equal(summary(s).area, 0)
  assert.equal(summary(apply(s, { ...agree, side: 'owner' })).area, 1)
  assert.throws(() => apply(s, { ...verify, code: 'A02', proof: 'B02' }))
  const denied = apply(s, { ...agree, side: 'owner', choice: 'Menolak' })
  assert.equal(summary(denied).area, 0)
  assert.doesNotThrow(() => apply(denied, { ...verify, grower: 'G-05' }))
})
test('Batal sebelum akad mengubah draf, mewajibkan persetujuan ulang dan menyisakan 6 ton setelah 8 ton dipesan', () => {
  const s = run(seed(true), draft, ...approve, cancel)
  assert.equal(s.order.kg, 14000)
  assert.equal(s.buyer || s.board, false)
  const t = apply(s, { kind: 'prior', kg: 8000 })
  assert.equal(summary(t).remaining, 6000)
  assert.throws(() => apply(t, draft))
  assert.equal(summary(apply(t, { kind: 'prior', kg: 12000 })).remaining, 2000)
})
test('Bukti kurang atau ganda tidak menambah saldo. Perubahan petak setelah aktif tidak mengubah akad', () => {
  const s = run(seed(true), draft, ...approve, { ...pay, amount: 8e7 })
  assert.equal(summary(s).cash, 0)
  assert.throws(() => apply(s, activate))
  assert.throws(() => apply(s, pay), /sudah tercatat/)
  const t = run(s, { ...pay, ref: 'BYR2', reason: 'Periksa ulang mutasi' }, activate, cancel)
  assert.equal(summary(t).cash, 1e8)
  assert.equal(t.order.kg, 20000)
  assert.equal(summary(t).proposal, 14)
  assert.equal(summary(t).changed, true)
  assert.throws(() => apply(t, draft))
})
test('Kewajiban, retur, kas dan sengketa upah hingga penutupan', () => {
  const lot = (kg, proof, rate = 6000) => ({
    kind: 'lot',
    value: {
      gross: kg + 100,
      tare: 100,
      kg,
      proof,
      rate,
      grade: 'Lulus',
      plot: 'A01, A02, A03',
      date: '2027-05-01',
    },
  })
  const close = { kind: 'close' }
  let s = apply(active(), lot(18000, 'P1', 0))
  assert.equal(summary(s).shortage, 2000)
  s = run(s, lot(2000, 'P2'), { kind: 'send', kg: 20000, ref: 'K1' })
  assert.equal(summary(s).stock, 0)
  assert.equal(summary(s).outstanding, 20000)
  assert.equal(summary(s).replacements, 12e6)
  s = apply(s, { kind: 'receive', accepted: 19500, reason: 'Kadar air' })
  assert.equal(summary(s).outstanding, 500)
  assert.throws(() => apply(s, close))
  s = run(
    s,
    lot(500, 'P3'),
    { kind: 'send', kg: 500, ref: 'K2' },
    { kind: 'receive', accepted: 500, reason: '' },
  )
  assert.equal(summary(s).returned, 500)
  assert.equal(summary(s).outstanding, 0)
  s = run(
    s,
    { kind: 'returns', reason: 'Terpisah' },
    { kind: 'cost', amount: 70e6 - fee, ref: 'OP1' },
    { kind: 'wage', date: '2027-05-01', ref: 'UP1' },
    { kind: 'dispute', reason: 'Jumlah berbeda' },
  )
  assert.throws(() => apply(s, close))
  assert.throws(() => apply(s, { kind: 'accept', personal: 0 }))
  s = run(
    s,
    { kind: 'resolve', proof: 'R1', reason: 'Cek tanda terima' },
    { kind: 'accept', personal: 10000 },
    close,
  )
  assert.equal(summary(s).cash, 15e6)
  assert.equal(s.closed, true)
  assert.throws(() => apply(s, cancel))
})
