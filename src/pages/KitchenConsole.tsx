import { BellRing, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DishArt } from '@/art/DishArt'
import { Badge, Button, Choice, Dialog, Note, Segmented, Switch, useTitle } from '@/components/ui'
import { formats } from '@/data/formats'
import { ingredients } from '@/data/ingredients'
import { kitchenById, kitchens } from '@/data/kitchens'
import { cx, fold, money, plural, sameDay, time, when } from '@/lib/format'
import { at, isActive } from '@/lib/orders'
import { play } from '@/lib/sound'
import { useKitchenStates, useNow, useOrderAction, useOrders, useUpdateKitchen } from '@/services/hooks'
import type { Order } from '@/types'

const KEY = 'bazar.console.kitchen'
const reasons = ['We are out of an ingredient', 'Too busy to cook this in time', 'Closing early today']

export default function KitchenConsole() {
  useTitle('Kitchen console')
  const [id, setId] = useState(() => { const saved = localStorage.getItem(KEY); return saved && kitchenById[saved] ? saved : kitchens[0].id })
  const kitchen = kitchenById[id]
  const state = useKitchenStates()?.[id]
  const update = useUpdateKitchen()
  const { data: orders = [] } = useOrders()
  const now = useNow(1000)
  const [view, setView] = useState<'orders' | 'stock'>('orders')
  const mine = orders.filter((o) => o.kitchenId === id)
  const waiting = mine.filter((o) => o.status === 'placed')
  const today = mine.filter((o) => sameDay(at(o, 'placed')!, now) && o.status !== 'cancelled' && o.status !== 'rejected')

  const heard = useRef<Set<string> | null>(null)
  const ids = waiting.map((o) => o.id).join()
  useEffect(() => {
    const list = ids ? ids.split(',') : []
    if (heard.current && list.some((x) => !heard.current!.has(x))) play('bell')
    heard.current = new Set([...(heard.current ?? []), ...list])
  }, [ids])

  if (!state) return null
  const columns = [
    { title: 'New', orders: waiting.toReversed(), empty: 'New orders ring and appear here.' },
    { title: 'Cooking', orders: mine.filter((o) => o.status === 'preparing').toReversed(), empty: 'Nothing on the stove.' },
    { title: 'Ready', orders: mine.filter((o) => o.status === 'ready').toReversed(), empty: 'Nothing waiting to leave.' },
  ]
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pt-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-card bg-card p-5 shadow-lift">
        <div className="min-w-60 flex-1">
          <h1 className="sr-only">Kitchen console</h1>
          <label htmlFor="kitchen" className="mb-1 block text-sm text-muted">Kitchen</label>
          <select id="kitchen" className="field max-w-sm text-lg font-bold" value={id} onChange={(e) => { setId(e.target.value); heard.current = null; localStorage.setItem(KEY, e.target.value) }}>
            {kitchens.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </div>
        <Switch checked={state.staffed} onChange={(staffed) => update.mutate({ id, patch: { staffed } })} label="I am on shift" hint="Off: the demo runs this kitchen" />
        <Switch checked={!state.paused} onChange={(open) => update.mutate({ id, patch: { paused: !open } })} label="Taking orders" hint={state.paused ? 'Customers cannot order' : 'Customers can order'} />
        <p className="tabular-nums"><b className="block text-lg">{money(today.reduce((n, o) => n + o.quote.subtotal, 0))}</b><span className="text-sm text-muted">{plural(today.length, 'order')} today</span></p>
      </div>

      <Segmented label="View" className="mt-5 max-w-xs" value={view} onChange={setView} options={[{ value: 'orders', label: `Orders${waiting.length ? ` (${waiting.length} new)` : ''}` }, { value: 'stock', label: 'Stock' }]} />

      {view === 'stock' ? <Stock key={id} id={id} soldOut={state.soldOut} onChange={(soldOut) => update.mutate({ id, patch: { soldOut } })} /> : (
        <>
          {!state.staffed && <Note className="mt-5">Go on shift to accept and cook orders yourself. Then open the customer app in another tab and order from {kitchen.name}: it will appear here straight away.</Note>}
          <div className="mt-5 grid items-start gap-5 lg:grid-cols-3">
            {columns.map((c) => (
              <section key={c.title} aria-label={c.title} className="rounded-card bg-[#e7ecf7] p-3">
                <h2 className="flex items-center gap-2 px-1 pb-3 text-lg font-bold">{c.title}<span className="text-muted tabular-nums">{c.orders.length}</span>{c.title === 'New' && c.orders.length > 0 && <BellRing size={18} className="text-pepper" aria-hidden />}</h2>
                <div className="space-y-3">{c.orders.map((o) => <Ticket key={o.id} order={o} now={now} />)}{!c.orders.length && <p className="px-1 pb-6 text-muted">{c.empty}</p>}</div>
              </section>
            ))}
          </div>
          <Finished orders={mine.filter((o) => !isActive(o) || o.status === 'on_the_way').slice(0, 8)} />
        </>
      )}
    </div>
  )
}

function Ticket({ order: o, now }: { order: Order; now: number }) {
  const act = useOrderAction()
  const [prep, setPrep] = useState(o.prepMinutes)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState(reasons[0])
  const [pin, setPin] = useState('')
  const run = (action: Parameters<typeof act.mutate>[0]['action']) => act.mutate({ id: o.id, action })
  const cookingFor = at(o, 'preparing') ? Math.floor((now - at(o, 'preparing')!) / 60_000) : 0
  const late = o.status === 'preparing' && cookingFor >= o.prepMinutes && !o.scheduledFor
  return (
    <article aria-label={`Order ${o.code}`} className="anim-rise rounded-2xl bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div><h3 className="display text-2xl">{o.code}</h3><p className="text-sm text-muted">{o.customer.name}, {time(at(o, 'placed')!)}</p></div>
        <div className="flex flex-col items-end gap-1">
          <Badge tone={o.fulfilment === 'pickup' ? 'warn' : 'info'}>{o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'}</Badge>
          {o.scheduledFor && <Badge tone="plain">{when(o.scheduledFor, now)}</Badge>}
          {o.status === 'preparing' && <span className={cx('inline-flex items-center gap-1 text-sm font-semibold tabular-nums', late && 'text-pepper')}><Timer size={15} aria-hidden />{cookingFor} of {o.prepMinutes} min</span>}
        </div>
      </div>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {o.lines.map((l, i) => (
          <li key={i} className="flex gap-3 py-3">
            <DishArt format={l.art.format} picks={l.art.picks} className="size-16 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold">{l.qty} × {l.title}</p>
              {l.build ? (
                <>
                  <p className="text-sm font-semibold text-cobalt">Studio build, {l.details[0].toLowerCase()} {formats[l.art.format].noun}</p>
                  <ol className="mt-1 list-inside list-decimal text-[.9375rem]">{l.build.map((p, n) => <li key={n}>{ingredients[p].name}</li>)}</ol>
                </>
              ) : <p className="text-[.9375rem] text-muted">{l.details.join(', ')}</p>}
              {l.note && <p className="mt-1 rounded-lg bg-sun-soft px-2 py-1 text-[.9375rem] font-medium">{l.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3">
        {o.status === 'placed' && (
          <div className="space-y-2.5">
            <Segmented label="Time to cook" value={String(prep)} onChange={(v) => setPrep(Number(v))} options={[...new Set([Math.max(5, o.prepMinutes - 5), o.prepMinutes, o.prepMinutes + 10])].map((m) => ({ value: String(m), label: `${m} min` }))} />
            <div className="flex gap-2"><Button variant="danger" onClick={() => setRejecting(true)}>Reject</Button><Button className="flex-1" disabled={act.isPending} onClick={() => run({ type: 'accept', prepMinutes: prep })}>Accept, {money(o.quote.subtotal)}</Button></div>
          </div>
        )}
        {o.status === 'preparing' && <Button className="w-full" disabled={act.isPending} onClick={() => run({ type: 'ready' })}>Mark as ready</Button>}
        {o.status === 'ready' && (o.fulfilment === 'delivery' ? <p className="font-semibold">{o.rider ? `Hand to ${o.rider.id === 'you' ? 'the rider' : o.rider.name}, ${o.rider.plate}` : 'Waiting for a rider'}</p> : (
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run({ type: 'hand_over', pin }) }}>
            <input className="field tabular-nums" inputMode="numeric" maxLength={4} aria-label="Customer PIN" placeholder="Customer PIN" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
            <Button type="submit" className="h-12.5" disabled={pin.length < 4 || act.isPending}>Hand over</Button>
          </form>
        ))}
      </div>
      <Dialog open={rejecting} onClose={() => setRejecting(false)} title={`Reject order ${o.code}?`} description="The customer sees your reason and gets their money back." footer={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => setRejecting(false)}>Go back</Button><Button variant="danger" className="flex-1" disabled={act.isPending} onClick={() => run({ type: 'reject', reason: `${reason}.` })}>Reject order</Button></div>}>
        <div className="space-y-2">{reasons.map((x) => <Choice key={x} type="radio" name={`reason-${o.id}`} checked={reason === x} onChange={() => setReason(x)}>{x}</Choice>)}</div>
      </Dialog>
    </article>
  )
}

function Finished({ orders }: { orders: Order[] }) {
  if (!orders.length) return null
  return (
    <section aria-labelledby="done" className="mt-8">
      <h2 id="done" className="text-lg font-bold">Left the kitchen</h2>
      <ul className="mt-2 divide-y divide-line rounded-card bg-card px-5 shadow-lift">
        {orders.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-3"><b className="w-14">{o.code}</b><span className="min-w-0 flex-1 truncate">{o.lines.map((l) => `${l.qty} × ${l.title}`).join(', ')}</span>{o.rating && <span className="text-sm">Rated {o.rating.stars} of 5</span>}<span className="tabular-nums">{money(o.quote.subtotal)}</span><Badge tone={o.status === 'delivered' ? 'good' : o.status === 'on_the_way' ? 'info' : 'plain'}>{{ delivered: 'Delivered', on_the_way: 'With rider', cancelled: 'Cancelled', rejected: 'Rejected' }[o.status as 'delivered']}</Badge></li>
        ))}
      </ul>
    </section>
  )
}

function Stock({ id, soldOut, onChange }: { id: string; soldOut: string[]; onChange: (s: string[]) => void }) {
  const k = kitchenById[id]
  const [q, setQ] = useState('')
  const studio = [...new Set(k.studio.flatMap((f) => formats[f].groups.flatMap((g) => g.options)))]
  const lists = [
    { title: 'Dishes', items: k.menu.map((m) => ({ id: m.id, name: m.name })) },
    { title: 'Studio ingredients', items: studio.map((i) => ({ id: i, name: ingredients[i].name })) },
  ]
  return (
    <div className="mt-5">
      <p className="max-w-prose text-muted">Switch something off the moment it runs out. Customers see it as sold out straight away.</p>
      <input type="search" className="field mt-3 max-w-sm" aria-label="Find a dish or ingredient" placeholder="Find a dish or ingredient" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-2">
        {lists.filter((l) => l.items.length).map((l) => (
          <section key={l.title} className="rounded-card bg-card p-5 shadow-lift">
            <h2 className="text-lg font-bold">{l.title}</h2>
            <ul className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {l.items.filter((i) => fold(i.name).includes(fold(q))).map((i) => <li key={i.id}><Switch checked={!soldOut.includes(i.id)} onChange={(on) => onChange(on ? soldOut.filter((s) => s !== i.id) : [...soldOut, i.id])} label={i.name} hint={soldOut.includes(i.id) ? 'Sold out' : undefined} /></li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
