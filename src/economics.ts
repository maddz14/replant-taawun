import type { Order } from './cooperative.ts'
import { parseArea } from './data.ts'
export function assess(o: Order, v: Record<string, string>) {
  const { cost, harvest, substitute, available, surplus, reserve } = Object.fromEntries(
    Object.entries(v).map(([k, s]) => [k, Number(s)]),
  )
  const numeric = ['cost', 'harvest', 'substitute', 'available', 'surplus', 'reserve']
  const area = parseArea(v.area),
    productivity = parseArea(v.productivity)
  const valid =
    !!area &&
    !!productivity &&
    numeric.every((k) => v[k]?.trim() !== '' && Number.isSafeInteger(+v[k]) && +v[k] >= 0) &&
    substitute > 0 &&
    reserve < 100 &&
    o.kg > 0 &&
    o.price > 0 &&
    (o.shipping ?? 0) >= 0
  const cap = Math.floor(((area ?? 0) * (productivity ?? 0) * 1000 * (100 - reserve)) / 100)
  const costs = cost + (o.shipping ?? 0)
  const initial = o.kg * o.price - costs
  const replacement = Math.max(0, o.kg - harvest) * substitute
  const balance = initial - replacement + Math.max(0, harvest - o.kg) * surplus
  const safe = valid && [cap, initial, balance, costs, replacement].every(Number.isSafeInteger)
  return {
    valid: safe,
    cap,
    initial,
    replacement,
    balance,
    breakEven: Math.ceil(costs / o.kg),
    review: balance < 0 || available < replacement,
  }
}
export function deficits(need: number, before: number, after: number) {
  const start = Math.max(0, need - before),
    end = Math.max(0, need - after)
  return {
    start,
    end,
    change: start - end,
    percent: start ? Math.round(((start - end) * 1000) / start) / 10 : null,
  }
}
