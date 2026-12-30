import type { Order, OrderStatus, Rider } from '@/types'
import { rideMinutes } from './geo'

export type OrderAction =
  | { type: 'accept'; prepMinutes: number }
  | { type: 'reject'; reason: string }
  | { type: 'ready' }
  | { type: 'assign_rider'; rider: Rider }
  | { type: 'pick_up' }
  /** Hands the food over: at the door for delivery, at the counter for pickup. */
  | { type: 'hand_over'; pin: string }
  | { type: 'cancel' }
  | { type: 'rate'; stars: number; comment: string }

export class OrderError extends Error {}

const MIN = 60_000
export const isActive = (o: Order) => ['placed', 'preparing', 'ready', 'on_the_way'].includes(o.status)
export const at = (o: Order, step: Order['history'][number]['status']) => o.history.find((h) => h.status === step)?.at ?? null

const refund = (o: Order): Order['payment'] => (o.payment.state === 'paid' ? { ...o.payment, state: 'refunded' } : o.payment)

/** The only place an order changes state. Throws when a move is not allowed. */
export function applyAction(o: Order, a: OrderAction, now: number): Order {
  const need = (...from: OrderStatus[]) => {
    if (!from.includes(o.status)) throw new OrderError(`Order ${o.code} has already moved on`)
  }
  const to = (status: OrderStatus, patch: Partial<Order> = {}): Order => ({
    ...o, ...patch, status, history: [...o.history, { status, at: now }],
  })
  switch (a.type) {
    case 'accept': {
      need('placed')
      // A longer prep time moves the promise; a scheduled arrival stays as agreed.
      const promisedAt = o.scheduledFor ?? now + (a.prepMinutes + (o.promisedAt - at(o, 'placed')!) / MIN - o.prepMinutes) * MIN
      return to('preparing', { prepMinutes: a.prepMinutes, promisedAt })
    }
    case 'reject':
      need('placed')
      return to('rejected', { reason: a.reason, payment: refund(o) })
    case 'ready':
      need('preparing')
      return to('ready')
    case 'assign_rider':
      need('preparing', 'ready')
      if (o.fulfilment !== 'delivery') throw new OrderError('This order is for pickup')
      if (o.rider) throw new OrderError(`${o.rider.name} already has this order`)
      return { ...o, rider: a.rider, history: [...o.history, { status: 'rider_assigned', at: now }] }
    case 'pick_up':
      need('ready')
      if (!o.rider) throw new OrderError('No rider has taken this order yet')
      return to('on_the_way')
    case 'hand_over':
      need(o.fulfilment === 'delivery' ? 'on_the_way' : 'ready')
      if (a.pin !== o.pin) throw new OrderError('That PIN does not match. Ask the customer to check their order page.')
      return to('delivered', { payment: { ...o.payment, state: 'paid' } })
    case 'cancel':
      need('placed')
      return to('cancelled', { payment: refund(o) })
    case 'rate':
      need('delivered')
      if (a.stars < 1 || a.stars > 5) throw new OrderError('Choose between one and five stars')
      return { ...o, rating: { stars: a.stars, comment: a.comment.slice(0, 280) } }
  }
}

/** Demo pacing, in seconds. A real backend has no autopilot. */
export const DEMO = { accept: 8, rider: 12, cook: 30, pickUp: 8, ride: 45, collect: 25 }

export const demoRiders: Rider[] = [
  { id: 'r1', name: 'Kojo A.', vehicle: 'Motorbike', plate: 'M-24 GR 118' },
  { id: 'r2', name: 'Efua B.', vehicle: 'E-bike', plate: 'M-25 GR 402' },
  { id: 'r3', name: 'Yaw T.', vehicle: 'Motorbike', plate: 'M-23 GT 907' },
]

/** When the kitchen should start cooking. */
export const startsAt = (o: Order) =>
  o.scheduledFor
    ? o.scheduledFor - (o.prepMinutes + (o.fulfilment === 'delivery' ? rideMinutes(o.distanceKm) : 0)) * MIN
    : at(o, 'placed')!

/** What the demo would do next for this order, or null while it should wait. */
export function autopilot(o: Order, humans: { kitchen: boolean; rider: boolean }, now: number): OrderAction | null {
  const past = (from: number | null, seconds: number) => from !== null && now - from >= seconds * 1000
  if (!humans.kitchen) {
    if (o.status === 'placed' && past(startsAt(o), DEMO.accept)) return { type: 'accept', prepMinutes: o.prepMinutes }
    if (o.status === 'preparing' && past(at(o, 'preparing'), DEMO.cook)) return { type: 'ready' }
    if (o.status === 'ready' && o.fulfilment === 'pickup' && past(at(o, 'ready'), DEMO.collect)) return { type: 'hand_over', pin: o.pin }
  }
  if (o.fulfilment === 'delivery') {
    const human = o.rider?.id === 'you'
    if (!o.rider && !humans.rider && (o.status === 'preparing' || o.status === 'ready') && past(at(o, 'preparing'), DEMO.rider)) {
      return { type: 'assign_rider', rider: demoRiders[o.code.charCodeAt(0) % demoRiders.length] }
    }
    if (o.rider && !human && o.status === 'ready' && past(Math.max(at(o, 'ready')!, at(o, 'rider_assigned')!), DEMO.pickUp)) return { type: 'pick_up' }
    if (!human && o.status === 'on_the_way' && past(at(o, 'on_the_way'), DEMO.ride)) return { type: 'hand_over', pin: o.pin }
  }
  return null
}

/** 0 at the kitchen, 1 at the door. */
export function rideProgress(o: Order, now: number) {
  if (o.status === 'delivered') return 1
  const from = at(o, 'on_the_way')
  return from === null ? 0 : Math.min(1, (now - from) / (DEMO.ride * 1000))
}

/** One stamp per delivered order, one more when a dish met the weekly brief. */
export const stampsOf = (orders: Order[]) =>
  orders.filter((o) => o.status === 'delivered').reduce((n, o) => n + (o.briefId ? 2 : 1), 0)

export const liveOrders = (orders: Order[]) => orders.filter((o) => o.status !== 'cancelled' && o.status !== 'rejected')
