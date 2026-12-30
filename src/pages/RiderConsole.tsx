import { lazy, Suspense, useMemo, useState } from 'react'
import { DishArt } from '@/art/DishArt'
import { Badge, Button, Empty, Note, Skeleton, Switch, useTitle } from '@/components/ui'
import { kitchenById } from '@/data/kitchens'
import { money, plural, sameDay } from '@/lib/format'
import { sketchRoute } from '@/lib/geo'
import { at, rideProgress } from '@/lib/orders'
import { deliveryFee } from '@/lib/pricing'
import { queryClient, useNow, useOrderAction, useOrders, useRiderOnline } from '@/services/hooks'
import { api } from '@/services'
import type { Order, Rider } from '@/types'

const MapView = lazy(() => import('@/components/MapView'))
const you: Rider = { id: 'you', name: 'You', vehicle: 'Motorbike', plate: 'Demo rider' }
/** Riders are paid the full distance fee, even when the customer's delivery was free. */
const pay = (o: Order) => deliveryFee(o.distanceKm) + o.quote.tip

export default function RiderConsole() {
  useTitle('Rider console')
  const online = useRiderOnline()
  const { data: orders = [] } = useOrders()
  const act = useOrderAction()
  const now = useNow(1000)
  const job = orders.find((o) => o.rider?.id === 'you' && ['preparing', 'ready', 'on_the_way'].includes(o.status))
  const offers = orders.filter((o) => o.fulfilment === 'delivery' && !o.rider && (o.status === 'preparing' || o.status === 'ready')).toReversed()
  const done = orders.filter((o) => o.rider?.id === 'you' && o.status === 'delivered' && sameDay(at(o, 'delivered')!, now))
  const toggle = async (v: boolean) => { await api.setRiderOnline(v); void queryClient.invalidateQueries({ queryKey: ['live', 'rider'] }) }

  return (
    <div className="wrap max-w-3xl pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-card p-5 shadow-lift">
        <h1 className="display text-2xl">Rider</h1>
        <Switch checked={online} onChange={(v) => void toggle(v)} label={online ? 'Online' : 'Offline'} hint={online ? 'New deliveries come to you' : 'The demo rides for you'} />
        <p className="tabular-nums"><b className="block text-lg">{money(done.reduce((n, o) => n + pay(o), 0))}</b><span className="text-sm text-muted">{plural(done.length, 'delivery', 'deliveries')} today</span></p>
      </div>

      {job ? <Job key={job.id} order={job} now={now} /> : !online ? (
        <Empty art={<DishArt format="taco" picks={['corn-tortilla', 'beef', 'salsa']} />} title="You are offline" action={<Button size="lg" onClick={() => void toggle(true)}>Go online</Button>}>Go online, then place an order in the customer app in another tab. It will be offered to you here.</Empty>
      ) : offers.length ? (
        <section aria-labelledby="offers" className="mt-6">
          <h2 id="offers" className="text-xl font-bold">Deliveries near you</h2>
          <ul className="mt-3 space-y-3">
            {offers.map((o) => (
              <li key={o.id} className="anim-rise flex flex-wrap items-center gap-4 rounded-card bg-card p-5 shadow-lift">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-lg font-bold">{kitchenById[o.kitchenId].name} to {o.address!.area}</p>
                  <p className="text-muted">{o.distanceKm.toFixed(1)} km, {plural(o.lines.reduce((n, l) => n + l.qty, 0), 'dish', 'dishes')}, {o.status === 'ready' ? 'ready now' : 'still cooking'}</p>
                </div>
                <b className="text-xl tabular-nums">{money(pay(o))}</b>
                <Button disabled={act.isPending} onClick={() => act.mutate({ id: o.id, action: { type: 'assign_rider', rider: you } })}>Take it</Button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <Empty art={<DishArt format="burger" picks={['sesame-bun', 'lettuce', 'beef-patty', 'cheddar']} />} title="Waiting for a delivery">Keep this open. Deliveries appear as soon as a kitchen accepts an order.</Empty>
      )}
    </div>
  )
}

function Job({ order: o, now }: { order: Order; now: number }) {
  const act = useOrderAction()
  const [pin, setPin] = useState('')
  const kitchen = kitchenById[o.kitchenId]
  const riding = o.status === 'on_the_way'
  const route = useMemo(() => sketchRoute(kitchen.location, o.address!.location), [kitchen, o.address])
  const progress = rideProgress(o, now)
  const here = riding ? route[Math.round(progress * (route.length - 1))] : kitchen.location
  const [lat, lng] = riding ? o.address!.location : kitchen.location
  return (
    <section aria-label="Current delivery" className="mt-6 overflow-hidden rounded-card bg-card shadow-lift">
      <Suspense fallback={<Skeleton className="h-72 rounded-none" />}>
        <MapView label="Route" className="h-72" route={route} points={[{ kind: 'kitchen', at: kitchen.location, label: kitchen.name }, { kind: 'home', at: o.address!.location, label: 'Customer' }, { kind: 'rider', at: here, label: 'You' }]} />
      </Suspense>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-muted">{riding ? 'Deliver to' : 'Collect from'}</p>
            <h2 className="text-2xl font-bold">{riding ? `${o.customer.name}, ${o.address!.area}` : `${kitchen.name}, ${kitchen.area}`}</h2>
            {riding && <p className="mt-1 text-lg">{o.address!.directions}</p>}
          </div>
          <a className="inline-flex h-11 items-center rounded-full bg-cobalt-soft px-5 font-semibold text-cobalt-deep hover:bg-[#d5defa]" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}>Directions</a>
        </div>
        <p>Order <b>{o.code}</b>: {o.lines.map((l) => `${l.qty} × ${l.title}`).join(', ')}</p>
        {o.payment.state === 'on_delivery' && <Note tone="warn">Collect <b>{money(o.quote.total)}</b> in cash.</Note>}
        {o.contactless && riding && <Note>Call {o.customer.phone} for the PIN, then leave the food at the door.</Note>}
        {riding ? (
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); act.mutate({ id: o.id, action: { type: 'hand_over', pin } }) }}>
            <input className="field text-lg tabular-nums" inputMode="numeric" maxLength={4} aria-label="Customer PIN" placeholder="Customer’s 4-digit PIN" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
            <Button type="submit" className="h-13" disabled={pin.length < 4 || act.isPending}>Delivered</Button>
          </form>
        ) : o.status === 'ready' ? <Button size="lg" className="w-full" disabled={act.isPending} onClick={() => act.mutate({ id: o.id, action: { type: 'pick_up' } })}>I have the food</Button>
          : <Note>The kitchen is still cooking. You can collect as soon as it is packed.</Note>}
        <Badge tone="good">You earn {money(pay(o))}</Badge>
      </div>
    </section>
  )
}
