import { market } from '@/config/market'
import { itemById } from '@/data/kitchens'
import { optionsByFormat } from '@/data/options'
import type { CartLine, Fulfilment, OrderLine, Quote } from '@/types'
import { money } from './format'
import { pickLabels, studioPrice, suggestName } from './recipe'

export const STAMPS_PER_CARD = 6

export function describeLine(line: CartLine): OrderLine {
  if (line.kind === 'studio') {
    const r = line.recipe
    return {
      title: r.name || suggestName(r),
      details: [r.size === 'large' ? 'Large' : 'Regular', ...pickLabels(r.picks)],
      build: r.picks,
      art: { format: r.format, picks: r.picks },
      note: line.note,
      qty: line.qty,
      total: studioPrice(r) * line.qty,
    }
  }
  const { item } = itemById.get(line.itemId)!
  const chosen = optionsByFormat[item.art.format].flatMap((g) =>
    g.choices.filter((c) => line.options[g.id]?.includes(c.id)).map((c) => ({ ...c, group: g })),
  )
  return {
    title: item.name,
    details: chosen.map((c) => (c.group.id === 'pepper' ? `${c.label} pepper` : c.group.type === 'multi' ? `+ ${c.label}` : c.label)),
    art: item.art,
    note: line.note,
    qty: line.qty,
    total: (item.price + chosen.reduce((n, c) => n + c.price, 0)) * line.qty,
  }
}

export const subtotalOf = (lines: CartLine[]) => lines.reduce((n, l) => n + describeLine(l).total, 0)

export function deliveryFee(km: number, subtotal = 0) {
  const { deliveryBase, freeKm, perKm, freeDeliveryOver } = market.fees
  if (subtotal >= freeDeliveryOver) return 0
  return Math.round((deliveryBase + Math.max(0, km - freeKm) * perKm) / 50) * 50
}

interface PromoContext {
  subtotal: number
  delivery: number
  pastOrders: number
  stamps: number
  usedPromos: string[]
}
const promos: Record<string, (c: PromoContext) => { off: number; message: string } | string> = {
  FIRSTPLATE: (c) =>
    c.pastOrders ? 'FIRSTPLATE is for first orders only' : { off: Math.min(3000, Math.round(c.subtotal * 0.2)), message: '20% off your first order, up to ' + money(3000) },
  FULLCARD: (c) => {
    const earned = Math.floor(c.stamps / STAMPS_PER_CARD)
    const used = c.usedPromos.filter((p) => p === 'FULLCARD').length
    if (earned <= used) return `Fill a stamp card of ${STAMPS_PER_CARD} to use FULLCARD`
    return c.delivery ? { off: c.delivery, message: 'Free delivery from your stamp card' } : 'This order has no delivery fee to remove'
  },
}

export interface QuoteInput {
  lines: CartLine[]
  fulfilment: Fulfilment
  km: number
  tip: number
  promoCode: string
  pastOrders: number
  stamps: number
  usedPromos: string[]
}

export function quote(q: QuoteInput): Quote {
  const subtotal = subtotalOf(q.lines)
  const delivery = q.fulfilment === 'delivery' ? deliveryFee(q.km, subtotal) : 0
  const service = Math.min(market.fees.serviceMax, Math.round(subtotal * market.fees.serviceRate))
  const tip = q.fulfilment === 'delivery' ? q.tip : 0
  const code = q.promoCode.trim().toUpperCase()
  let discount = 0
  let promo: Quote['promo'] = null
  if (code) {
    const result = Object.hasOwn(promos, code) ? promos[code]({ ...q, subtotal, delivery }) : 'We do not recognise that code'
    if (typeof result === 'string') promo = { code, ok: false, message: result }
    else {
      discount = result.off
      promo = { code, ok: true, message: result.message }
    }
  }
  return { subtotal, delivery, service, discount, tip, total: subtotal + delivery + service + tip - discount, promo }
}
