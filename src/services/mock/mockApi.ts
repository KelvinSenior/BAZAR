import { market } from '@/config/market'
import { currentBrief } from '@/data/briefs'
import { itemById, kitchenById, kitchens } from '@/data/kitchens'
import { uid } from '@/lib/format'
import { inRange, rideMinutes, roadKm } from '@/lib/geo'
import { isOpenAt } from '@/lib/hours'
import { applyAction, autopilot, isActive, liveOrders, OrderError, stampsOf, type OrderAction } from '@/lib/orders'
import { describeLine, quote, subtotalOf } from '@/lib/pricing'
import { missing } from '@/lib/recipe'
import type { CartLine, KitchenState, Order, PlaceOrderInput } from '@/types'
import { ApiError, type BazarApi } from '../api'

const KEY = 'bazar.db.v1'
interface Db {
  orders: Order[]
  kitchens: Record<string, KitchenState>
  riderOnline: boolean
}

const fresh = (): Db => ({
  orders: [],
  kitchens: Object.fromEntries(kitchens.map((k) => [k.id, { paused: false, staffed: false, soldOut: [] }])),
  riderOnline: false,
})

function read(): Db {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Db> | null
    const base = fresh()
    if (!saved) return base
    return { ...base, ...saved, kitchens: { ...base.kitchens, ...saved.kitchens } }
  } catch {
    return fresh()
  }
}

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

/** Always reads the latest copy first, so two tabs cannot overwrite each other's orders. */
function write<T>(change: (db: Db) => T): T {
  const db = read()
  const result = change(db)
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    throw new ApiError('This browser is out of storage, so the order could not be saved')
  }
  notify()
  return result
}

const network = () => new Promise<void>((r) => setTimeout(r, 180 + Math.random() * 220))

function checkLines(lines: CartLine[], soldOut: string[], kitchenId: string) {
  if (!lines.length) throw new ApiError('Your basket is empty')
  for (const line of lines) {
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 20) throw new ApiError('Order between 1 and 20 of each dish')
    if (line.kind === 'menu') {
      const found = itemById.get(line.itemId)
      if (!found || found.kitchen.id !== kitchenId) throw new ApiError('A dish in your basket is no longer on the menu')
      if (soldOut.includes(line.itemId)) throw new ApiError(`${found.item.name} has just sold out. Remove it to continue.`)
      if (Object.values(line.options).flat().some((o) => soldOut.includes(o))) throw new ApiError(`An extra on ${found.item.name} has just sold out`)
    } else {
      const short = missing(line.recipe)
      if (short.length) throw new ApiError(`${describeLine(line).title} still needs: ${short[0].label.toLowerCase()}`)
      if (line.recipe.picks.some((p) => soldOut.includes(p))) throw new ApiError(`${describeLine(line).title} uses an ingredient that has just sold out`)
    }
  }
}

function place(db: Db, input: PlaceOrderInput): Order {
  const now = Date.now()
  const kitchen = kitchenById[input.kitchenId]
  const state = db.kitchens[input.kitchenId]
  if (!kitchen) throw new ApiError('That kitchen is no longer on BAZAR')
  if (state.paused) throw new ApiError(`${kitchen.name} has paused new orders. Try again shortly.`)
  checkLines(input.lines, state.soldOut, kitchen.id)
  if (!input.customer.name.trim()) throw new ApiError('Add your name so the rider can find you')
  if (!market.phonePattern.test(input.customer.phone.replace(/\s/g, ''))) throw new ApiError(`Enter a phone number like ${market.phoneExample}`)

  const delivery = input.fulfilment === 'delivery'
  if (delivery && !input.address) throw new ApiError('Choose where to deliver')
  if (delivery && !inRange(kitchen.location, input.address!.location)) throw new ApiError(`${kitchen.name} does not deliver that far`)
  if (subtotalOf(input.lines) < kitchen.minOrder) throw new ApiError(`${kitchen.name} has a higher minimum order`)

  const km = delivery ? roadKm(kitchen.location, input.address!.location) : 0
  const lead = kitchen.prepMinutes + (delivery ? rideMinutes(km) : 0)
  if (input.scheduledFor) {
    if (input.scheduledFor < now + lead * 60_000 || !isOpenAt(kitchen.hours, input.scheduledFor - lead * 60_000)) {
      throw new ApiError('That time is no longer available. Pick a later one.')
    }
  } else if (!isOpenAt(kitchen.hours, now)) throw new ApiError(`${kitchen.name} has closed. Schedule the order for later instead.`)

  const past = liveOrders(db.orders)
  const priced = quote({
    lines: input.lines, fulfilment: input.fulfilment, km, tip: Math.max(0, input.tip), promoCode: input.promoCode,
    pastOrders: past.length, stamps: stampsOf(past), usedPromos: past.flatMap((o) => (o.quote.promo?.ok ? [o.quote.promo.code] : [])),
  })
  const brief = currentBrief(now)
  const order: Order = {
    id: uid() + uid(),
    code: Array.from({ length: 4 }, () => 'ACDEFGHJKLMNPQRTUVWXY3479'[Math.floor(Math.random() * 25)]).join(''),
    pin: String(Math.floor(1000 + Math.random() * 9000)),
    kitchenId: kitchen.id,
    status: 'placed',
    fulfilment: input.fulfilment,
    customer: { name: input.customer.name.trim(), phone: input.customer.phone.trim() },
    address: delivery ? input.address : null,
    distanceKm: km,
    contactless: input.contactless,
    lines: input.lines.map(describeLine),
    cart: input.lines,
    quote: priced,
    payment: { method: input.payment, state: input.payment === 'cash' ? 'on_delivery' : 'paid' },
    scheduledFor: input.scheduledFor,
    promisedAt: input.scheduledFor ?? now + lead * 60_000,
    prepMinutes: kitchen.prepMinutes,
    rider: null,
    history: [{ status: 'placed', at: now }],
    reason: null,
    rating: null,
    briefId: input.lines.some((l) => l.kind === 'studio' && brief.met(l.recipe)) ? brief.id : null,
  }
  db.orders.unshift(order)
  return order
}

function act(db: Db, id: string, action: OrderAction): Order {
  const i = db.orders.findIndex((o) => o.id === id)
  if (i < 0) throw new ApiError('We could not find that order')
  return (db.orders[i] = applyAction(db.orders[i], action, Date.now()))
}

/** Plays the kitchen and the rider whenever no person has taken those roles. */
function tick() {
  const db = read()
  const due = db.orders.filter(isActive).flatMap((o) => {
    const action = autopilot(o, { kitchen: db.kitchens[o.kitchenId].staffed, rider: db.riderOnline }, Date.now())
    return action ? [{ id: o.id, action }] : []
  })
  if (!due.length) return
  write((latest) => {
    for (const { id, action } of due) {
      try {
        act(latest, id, action)
      } catch (e) {
        // Another tab got there first.
        if (!(e instanceof OrderError)) throw e
      }
    }
  })
}

export const mockApi: BazarApi = {
  async listKitchens() {
    await network()
    return kitchens
  },
  async kitchenStates() {
    return read().kitchens
  },
  async updateKitchen(id, patch) {
    write((db) => void (db.kitchens[id] = { ...db.kitchens[id], ...patch }))
  },
  async listOrders() {
    return read().orders
  },
  async placeOrder(input) {
    await network()
    return write((db) => place(db, input))
  },
  async act(id, action) {
    await network()
    return write((db) => act(db, id, action))
  },
  async riderOnline() {
    return read().riderOnline
  },
  async setRiderOnline(online) {
    write((db) => void (db.riderOnline = online))
  },
  subscribe(onChange) {
    const onStorage = (e: StorageEvent) => e.key === KEY && onChange()
    listeners.add(onChange)
    window.addEventListener('storage', onStorage)
    const timer = setInterval(tick, 1000)
    return () => {
      listeners.delete(onChange)
      window.removeEventListener('storage', onStorage)
      clearInterval(timer)
    }
  },
}
