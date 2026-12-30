import { Check, Phone, Star } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { Receipt } from '@/components/Receipt'
import { Button, ButtonLink, Dialog, Empty, Note, Skeleton, useTitle } from '@/components/ui'
import { market } from '@/config/market'
import { kitchenById } from '@/data/kitchens'
import { cx, time, when } from '@/lib/format'
import { sketchRoute } from '@/lib/geo'
import { at, isActive, rideProgress } from '@/lib/orders'
import { useKitchenStates, useNow, useOrderAction, useOrders, useRiderOnline } from '@/services/hooks'
import type { Order } from '@/types'
import { statusCopy } from './orderCopy'
import { useReorder } from './Orders'

const MapView = lazy(() => import('@/components/MapView'))

export default function OrderPage() {
  const { id } = useParams()
  const { data } = useOrders()
  if (!data) return <div className="wrap pt-8"><Skeleton className="h-96" /></div>
  const order = data.find((o) => o.id === id)
  return order ? <Tracking order={order} /> : <div className="wrap"><Empty title="We could not find that order" action={<ButtonLink to="/orders">See your orders</ButtonLink>}>Orders are kept on the device that placed them.</Empty></div>
}

function Tracking({ order: o }: { order: Order }) {
  const kitchen = kitchenById[o.kitchenId]
  const copy = statusCopy(o)
  useTitle(copy.title)
  const active = isActive(o)
  const now = useNow(active ? 500 : 60_000)
  const act = useOrderAction()
  const reorder = useReorder()
  const [cancelling, setCancelling] = useState(false)
  const delivery = o.fulfilment === 'delivery'
  const route = useMemo(() => (o.address ? sketchRoute(kitchen.location, o.address.location) : []), [kitchen, o.address])
  const rider = o.status === 'on_the_way' ? route[Math.round(rideProgress(o, now) * (route.length - 1))] : null
  const failed = o.status === 'cancelled' || o.status === 'rejected'
  const paidLabel = { paid: 'Paid', on_delivery: delivery ? 'To pay on delivery' : 'To pay on pickup', refunded: 'Refunded' }[o.payment.state]

  return (
    <div className="wrap pt-8">
      <div aria-live="polite">
        <h1 className="display text-3xl sm:text-5xl">{copy.title}</h1>
        <p className="mt-2 text-lg text-muted">{copy.detail}</p>
      </div>
      {active && <DemoHint order={o} />}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          {delivery && !failed && (
            <div className="overflow-hidden rounded-card bg-card shadow-lift">
              <Suspense fallback={<Skeleton className="h-72 rounded-none sm:h-96" />}>
                <MapView
                  label="Delivery map" className="h-72 sm:h-96" route={route}
                  points={[
                    { kind: 'kitchen', at: kitchen.location, label: kitchen.name },
                    { kind: 'home', at: o.address!.location, label: o.address!.label },
                    ...(rider ? [{ kind: 'rider' as const, at: rider, label: 'Rider' }] : []),
                  ]}
                />
              </Suspense>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 p-5">
                {o.status !== 'delivered' && <div><p className="text-sm text-muted">{o.scheduledFor ? 'Booked for' : 'Arriving'}</p><p className="text-xl font-bold tabular-nums">{o.scheduledFor ? when(o.scheduledFor) : `${time(o.promisedAt)} to ${time(o.promisedAt + 600_000)}`}</p></div>}
                <div className="min-w-0"><p className="text-sm text-muted">{o.address!.label}, {o.address!.area}</p><p className="truncate font-semibold">{o.address!.directions}</p></div>
                {o.rider && <div className="sm:ml-auto"><p className="text-sm text-muted">{o.rider.vehicle}, {o.rider.plate}</p><p className="font-semibold">{o.rider.id === 'you' ? 'You are riding this one' : o.rider.name}</p></div>}
              </div>
            </div>
          )}
          {!failed && <Timeline order={o} />}
          {o.status === 'delivered' && <Rate order={o} />}
        </div>

        <div className="space-y-6">
          {active && (
            <div className="on-cobalt rounded-card bg-cobalt p-5 text-white">
              <p className="font-semibold">{delivery ? 'Give the rider this PIN' : 'Give the counter this PIN'}</p>
              <p className="display mt-1 text-5xl tracking-[.12em]">{o.pin}</p>
              <p className="mt-2 text-[#d9e1ff]">{o.contactless ? 'The rider will call for it, then leave your food at the door.' : 'Only share it once the food is in front of you.'}</p>
            </div>
          )}
          <div className="rounded-card bg-card p-5 shadow-lift">
            <div className="flex items-baseline justify-between"><h2 className="text-lg font-bold">Order {o.code}</h2><Link to={`/k/${kitchen.slug}`} className="font-semibold text-cobalt hover:underline">{kitchen.name}</Link></div>
            <ul className="mt-3 divide-y divide-line">
              {o.lines.map((l, i) => (
                <li key={i} className="flex gap-3 py-3"><DishArt format={l.art.format} picks={l.art.picks} className="size-13 shrink-0" /><div className="min-w-0"><p className="font-semibold">{l.qty > 1 && `${l.qty} × `}{l.title}</p><p className="text-sm text-muted">{l.details.join(', ')}</p>{l.note && <p className="text-sm">Note: {l.note}</p>}</div></li>
              ))}
            </ul>
            <div className="border-t border-line pt-3"><Receipt quote={o.quote} fulfilment={o.fulfilment} paid={paidLabel} /></div>
            <p className="mt-2 text-sm text-muted">{market.payments.find((p) => p.id === o.payment.method)!.name}, {when(at(o, 'placed')!)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {o.status === 'placed' && <Button variant="danger" className="flex-1" onClick={() => setCancelling(true)}>Cancel order</Button>}
            {!active && <Button className="flex-1" onClick={() => reorder(o)}>Order again</Button>}
          </div>
          {active && <p className="flex items-start gap-2 text-sm text-muted"><Phone size={16} className="mt-0.5 shrink-0" aria-hidden />Calls and chat with the rider need a phone provider, so they are not part of this demo.</p>}
        </div>
      </div>
      <Dialog
        open={cancelling && o.status === 'placed'} onClose={() => setCancelling(false)} title="Cancel this order?"
        description={o.payment.state === 'paid' ? 'The kitchen has not started, so you get a full refund.' : 'The kitchen has not started, so there is nothing to pay.'}
        footer={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => setCancelling(false)}>Keep order</Button><Button variant="danger" className="flex-1" disabled={act.isPending} onClick={() => act.mutate({ id: o.id, action: { type: 'cancel' } }, { onSettled: () => setCancelling(false) })}>Cancel order</Button></div>}
      >{null}</Dialog>
    </div>
  )
}

/** Says plainly who is playing the kitchen and the rider, so a demo never looks stuck. */
function DemoHint({ order: o }: { order: Order }) {
  const staffed = useKitchenStates()?.[o.kitchenId]?.staffed
  const riderOnline = useRiderOnline()
  const kitchenTurn = o.status === 'placed' || o.status === 'preparing' || (o.status === 'ready' && o.fulfilment === 'pickup')
  const riderTurn = !kitchenTurn && (o.rider ? o.rider.id === 'you' : riderOnline)
  if (staffed && kitchenTurn) return <Note tone="warn" className="mt-5">Demo: someone is on shift in this kitchen, so the order waits for them. <Link to="/work/kitchen" className="font-semibold underline">Open the kitchen console</Link></Note>
  if (riderTurn) return <Note tone="warn" className="mt-5">Demo: this delivery is waiting for you to ride it. <Link to="/work/rider" className="font-semibold underline">Open the rider console</Link></Note>
  if (o.scheduledFor && o.status === 'placed') return null
  return <Note className="mt-5">Demo: the kitchen and rider run themselves here, so this order finishes in about two minutes.</Note>
}

function Timeline({ order: o }: { order: Order }) {
  const steps: [string, number | null][] =
    o.fulfilment === 'delivery'
      ? [['Order sent', at(o, 'placed')], ['Kitchen cooking', at(o, 'preparing')], ['Packed', at(o, 'ready')], ['On the way', at(o, 'on_the_way')], ['Delivered', at(o, 'delivered')]]
      : [['Order sent', at(o, 'placed')], ['Kitchen cooking', at(o, 'preparing')], ['Ready to collect', at(o, 'ready')], ['Collected', at(o, 'delivered')]]
  const current = steps.findLastIndex(([, t]) => t !== null)
  const finished = o.status === 'delivered'
  return (
    <ol className="flex flex-col rounded-card bg-card p-5 shadow-lift sm:flex-row">
      {steps.map(([label, t], i) => (
        <li key={label} aria-current={i === current ? 'step' : undefined} className="relative flex flex-1 items-start gap-3 pb-5 last:pb-0 sm:flex-col sm:gap-2 sm:pb-0">
          {i < steps.length - 1 && <span aria-hidden className={cx('absolute top-7 bottom-0 left-[13px] w-0.5 sm:top-[13px] sm:right-0 sm:bottom-auto sm:left-7 sm:h-0.5 sm:w-auto', i < current ? 'bg-cobalt' : 'bg-line')} />}
          <span className={cx('grid size-7 shrink-0 place-items-center rounded-full', t ? 'bg-cobalt text-white' : 'border-2 border-line bg-card', i === current && !finished && 'pulse-dot')}>{t && <Check size={16} strokeWidth={3} aria-hidden />}</span>
          <span><span className={cx('block leading-tight', t ? 'font-semibold' : 'text-muted')}>{label}</span>{t && <span className="text-sm text-muted tabular-nums">{time(t)}</span>}</span>
        </li>
      ))}
    </ol>
  )
}

function Rate({ order: o }: { order: Order }) {
  const act = useOrderAction()
  const [stars, setStars] = useState(0)
  const [comment, setComment] = useState('')
  if (o.rating) return <Note tone="good">You gave this order {o.rating.stars} out of 5.{o.rating.comment && ` “${o.rating.comment}”`} Thank you.</Note>
  return (
    <form className="rounded-card bg-card p-5 shadow-lift" onSubmit={(e) => { e.preventDefault(); act.mutate({ id: o.id, action: { type: 'rate', stars, comment: comment.trim() } }) }}>
      <fieldset>
        <legend className="text-lg font-bold">How was it?</legend>
        <div className="mt-2 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="p-1.5 has-focus-visible:outline-3 has-focus-visible:outline-cobalt">
              <input type="radio" name="stars" className="sr-only" checked={stars === n} onChange={() => setStars(n)} />
              <span className="sr-only">{n} out of 5</span><Star size={32} className={n <= stars ? 'fill-sun text-[#d99a00]' : 'text-[#aab3cc]'} aria-hidden />
            </label>
          ))}
        </div>
      </fieldset>
      {stars > 0 && (
        <div className="mt-3 space-y-3">
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Anything to tell the kitchen? (optional)</span><textarea className="field" rows={2} maxLength={280} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
          <Button type="submit" disabled={act.isPending}>Send rating</Button>
        </div>
      )}
    </form>
  )
}
