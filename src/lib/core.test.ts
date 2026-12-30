import { describe, expect, it } from 'vitest'
import { briefs } from '@/data/briefs'
import { formatList, formats } from '@/data/formats'
import { ingredients } from '@/data/ingredients'
import { kitchenById, kitchens } from '@/data/kitchens'
import type { Kitchen, Order, Recipe } from '@/types'
import { isOpenAt, openStatus, slots } from './hours'
import { applyAction, autopilot, stampsOf } from './orders'
import { deliveryFee, quote, type QuoteInput } from './pricing'
import { addPick, decodeRecipe, encodeRecipe, missing, studioPrice, suits } from './recipe'

const at = (iso: string) => Date.parse(iso)
const daily = (o: string, c: string): Kitchen['hours'] => Array.from({ length: 7 }, () => [o, c])
const recipe = (patch: Partial<Recipe> = {}): Recipe => ({ format: 'bowl', kitchenId: 'dede', size: 'regular', picks: ['jollof', 'egg'], name: 'Test', ...patch })

describe('catalogue', () => {
  it('only refers to ingredients that exist', () => {
    for (const k of kitchens) for (const m of k.menu) for (const p of m.art.picks) expect(ingredients[p], `${m.name}: ${p}`).toBeDefined()
    for (const f of formatList) for (const g of f.groups) for (const o of g.options) expect(ingredients[o], `${f.id}: ${o}`).toBeDefined()
  })
  it('gives each format a valid starter and a kitchen that makes it', () => {
    for (const f of formatList) {
      expect(missing(recipe({ format: f.id, picks: f.starter }))).toEqual([])
      expect(kitchens.some((k) => k.studio.includes(f.id))).toBe(true)
    }
  })
  it('puts each ingredient in one group per format', () => {
    for (const f of formatList) {
      const all = f.groups.flatMap((g) => g.options)
      expect(new Set(all).size, f.id).toBe(all.length)
    }
  })
  it('can draw every burger layer side-on', () => {
    for (const g of formats.burger.groups) for (const o of g.options) expect(ingredients[o].side, o).toBeDefined()
  })
  it('sets briefs that can be met', () => {
    const answers: Recipe[] = [
      recipe({ format: 'salad', picks: ['lettuce', 'chicken', 'tomato'] }),
      recipe({ picks: ['waakye', 'tofu', 'plantain', 'avocado', 'pepper-sauce'] }),
      recipe({ format: 'burger', picks: ['sesame-bun', 'beef-patty', 'plantain', 'shito'] }),
      recipe({ format: 'pizza', picks: ['classic-dough', 'pizza-sauce', 'pineapple', 'chilli'] }),
    ]
    briefs.forEach((b, i) => { expect(b.met(answers[i]), b.id).toBe(true); expect(b.met(recipe())).toBe(false) })
  })
})

describe('opening hours', () => {
  const late = daily('12:00', '02:00')
  it('stays open past midnight', () => {
    expect(isOpenAt(late, at('2026-12-29T23:30Z'))).toBe(true)
    expect(isOpenAt(late, at('2026-12-30T01:59Z'))).toBe(true)
    expect(isOpenAt(late, at('2026-12-30T02:00Z'))).toBe(false)
    expect(openStatus(late, at('2026-12-30T01:00Z')).label).toBe('Open until 02:00')
  })
  it('skips closed days when it says what opens next', () => {
    // Green Basin closes on Sundays. 2026-12-26 is a Saturday.
    expect(openStatus(kitchenById.basin.hours, at('2026-12-26T19:00Z'))).toEqual({ open: false, label: 'Opens Mon 07:30' })
    expect(openStatus(kitchenById.basin.hours, at('2026-12-27T19:00Z')).label).toBe('Opens tomorrow 07:30')
    expect(openStatus(kitchenById.basin.hours, at('2026-12-28T05:00Z')).label).toBe('Opens 07:30')
  })
  it('only offers slots the kitchen can cook for', () => {
    const now = at('2026-12-29T20:00Z')
    const list = slots({ hours: daily('08:00', '21:00') }, 30, now)
    expect(list[0]).toBe(at('2026-12-29T21:00Z'))
    expect(list).toContain(at('2026-12-30T08:30Z'))
    expect(list).not.toContain(at('2026-12-30T08:00Z'))
    expect(list.every((t) => t > now)).toBe(true)
  })
})

describe('building a dish', () => {
  it('swaps a single choice and keeps the base first', () => {
    expect(addPick(recipe(), 'waakye')).toEqual({ ok: true, picks: ['waakye', 'egg'] })
    expect(addPick(recipe({ picks: ['egg'] }), 'jollof')).toEqual({ ok: true, picks: ['jollof', 'egg'] })
  })
  it('stops at double portions, full groups and foreign ingredients', () => {
    expect(addPick(recipe({ picks: ['egg', 'egg'] }), 'egg').ok).toBe(false)
    expect(addPick(recipe({ picks: ['egg', 'tofu', 'beef'] }), 'chicken').ok).toBe(false)
    expect(addPick(recipe(), 'sesame-bun').ok).toBe(false)
  })
  it('prices what is on the plate', () => {
    expect(studioPrice(recipe())).toBe(formats.bowl.basePrice + ingredients.jollof.price + ingredients.egg.price)
    expect(studioPrice(recipe({ size: 'large' })) % 50).toBe(0)
  })
  it('reads diet from the least strict ingredient', () => {
    expect(suits(['jollof', 'plantain'], 'vegan')).toBe(true)
    expect(suits(['jollof', 'egg'], 'vegan')).toBe(false)
    expect(suits(['jollof', 'shito'], 'vegetarian')).toBe(false)
  })
  it('shares through a link, accents and emoji included', () => {
    const r = recipe({ name: 'Efúa’s 🔥 bowl', picks: ['waakye', 'egg', 'egg', 'shito'], size: 'large' })
    expect(decodeRecipe(encodeRecipe(r))).toEqual(r)
  })
  it('refuses broken and tampered links', () => {
    const forge = (v: unknown) => btoa(JSON.stringify(v))
    expect(decodeRecipe('not-a-recipe')).toBeNull()
    expect(decodeRecipe(forge(['bowl', 'forno', 'regular', ['jollof'], '']))).toBeNull()
    expect(decodeRecipe(forge(['bowl', 'dede', 'regular', ['__proto__'], '']))).toBeNull()
    expect(decodeRecipe(forge(['constructor', 'dede', 'regular', ['jollof'], '']))).toBeNull()
    expect(decodeRecipe(forge(['bowl', 'dede', 'regular', Array(30).fill('egg'), '']))!.picks).toEqual(['egg', 'egg'])
  })
})

describe('pricing', () => {
  const base: QuoteInput = { lines: [{ id: 'a', kind: 'menu', itemId: 'dede-00', options: { size: ['large'], extras: ['egg'] }, qty: 2, note: '' }], fulfilment: 'delivery', km: 4, tip: 300, promoCode: '', pastOrders: 0, stamps: 0, usedPromos: [] }
  it('adds options, distance, service and tip', () => {
    const q = quote(base)
    expect(q.subtotal).toBe((5200 + 1500 + 500) * 2)
    expect(q.delivery).toBe(1400)
    expect(q.service).toBe(720)
    expect(q.total).toBe(q.subtotal + q.delivery + q.service + 300)
  })
  it('drops delivery and tip for pickup', () => {
    expect(quote({ ...base, fulfilment: 'pickup' })).toMatchObject({ delivery: 0, tip: 0 })
  })
  it('makes delivery free on large orders', () => {
    expect(deliveryFee(5, 20000)).toBe(0)
    expect(deliveryFee(1)).toBe(900)
  })
  it('applies promo codes only when earned', () => {
    expect(quote({ ...base, promoCode: 'firstplate' })).toMatchObject({ discount: 2880, promo: { ok: true } })
    expect(quote({ ...base, promoCode: 'FIRSTPLATE', pastOrders: 1 })).toMatchObject({ discount: 0, promo: { ok: false } })
    expect(quote({ ...base, promoCode: 'FULLCARD', stamps: 5 }).discount).toBe(0)
    expect(quote({ ...base, promoCode: 'FULLCARD', stamps: 6 }).discount).toBe(1400)
    expect(quote({ ...base, promoCode: 'FULLCARD', stamps: 6, usedPromos: ['FULLCARD'] }).discount).toBe(0)
    expect(quote({ ...base, promoCode: 'constructor' })).toMatchObject({ discount: 0, promo: { ok: false } })
  })
})

describe('order lifecycle', () => {
  const T = at('2026-12-29T12:00Z')
  const order = {
    id: 'o', code: 'ABCD', pin: '1234', kitchenId: 'dede', status: 'placed', fulfilment: 'delivery', distanceKm: 3, contactless: false,
    payment: { method: 'momo-mtn', state: 'paid' }, scheduledFor: null, promisedAt: T + 30 * 60_000, prepMinutes: 18, rider: null,
    history: [{ status: 'placed', at: T }], reason: null, rating: null, briefId: null,
  } as unknown as Order
  const rider = { id: 'r', name: 'R', vehicle: '', plate: '' }

  it('runs from placed to delivered, and only in order', () => {
    expect(() => applyAction(order, { type: 'ready' }, T)).toThrow()
    let o = applyAction(order, { type: 'accept', prepMinutes: 28 }, T)
    expect(o.promisedAt).toBe(T + 40 * 60_000)
    expect(() => applyAction(o, { type: 'cancel' }, T)).toThrow()
    o = applyAction(o, { type: 'ready' }, T)
    expect(() => applyAction(o, { type: 'pick_up' }, T)).toThrow(/No rider/)
    o = applyAction(o, { type: 'assign_rider', rider }, T)
    expect(() => applyAction(o, { type: 'assign_rider', rider }, T)).toThrow()
    o = applyAction(o, { type: 'pick_up' }, T)
    expect(() => applyAction(o, { type: 'hand_over', pin: '0000' }, T)).toThrow(/PIN/)
    o = applyAction(o, { type: 'hand_over', pin: '1234' }, T)
    expect(o.status).toBe('delivered')
  })
  it('refunds paid orders that never get cooked', () => {
    expect(applyAction(order, { type: 'cancel' }, T).payment.state).toBe('refunded')
    expect(applyAction(order, { type: 'reject', reason: 'x' }, T).payment.state).toBe('refunded')
    expect(applyAction({ ...order, payment: { method: 'cash', state: 'on_delivery' } }, { type: 'cancel' }, T).payment.state).toBe('on_delivery')
  })
  it('lets the demo finish an order alone, and steps back for people', () => {
    let o = order
    let now = T
    for (let s = 0; s < 200 && o.status !== 'delivered'; s++) {
      now += 1000
      const a = autopilot(o, { kitchen: false, rider: false }, now)
      if (a) o = applyAction(o, a, now)
    }
    expect(o.status).toBe('delivered')
    expect(now - T).toBeLessThan(120_000)
    expect(autopilot(order, { kitchen: true, rider: false }, T + 1e6)).toBeNull()
  })
  it('holds a scheduled order until it is time to cook', () => {
    const o = { ...order, scheduledFor: T + 3 * 3600_000, promisedAt: T + 3 * 3600_000 }
    expect(autopilot(o, { kitchen: false, rider: false }, T + 3600_000)).toBeNull()
    expect(autopilot(o, { kitchen: false, rider: false }, T + 2.6 * 3600_000)).toMatchObject({ type: 'accept' })
  })
  it('counts stamps, with one extra for the brief', () => {
    expect(stampsOf([{ ...order, status: 'delivered' }, { ...order, status: 'delivered', briefId: 'b' }, order])).toBe(3)
  })
})
