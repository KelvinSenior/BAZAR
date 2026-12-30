import { useNavigate } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { kitchenById } from '@/data/kitchens'
import { money } from '@/lib/format'
import { describeLine, subtotalOf } from '@/lib/pricing'
import { useCart } from '@/stores/cart'
import { useUi } from '@/stores/ui'
import { Button, Dialog, Empty, Stepper } from './ui'

export function BasketLines() {
  const { lines, setQty } = useCart()
  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => {
        const d = describeLine(l)
        return (
          <li key={l.id} className="flex gap-3 py-4">
            <DishArt format={d.art.format} picks={d.art.picks} className="size-17 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3"><h3 className="font-semibold">{d.title}</h3><span className="font-semibold tabular-nums">{money(d.total)}</span></div>
              {d.details.length > 0 && <p className="text-sm text-muted">{d.details.join(', ')}</p>}
              {d.note && <p className="mt-0.5 text-sm">Note: {d.note}</p>}
              <div className="mt-2"><Stepper value={l.qty} onChange={(n) => setQty(l.id, n)} label={d.title} /></div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function Basket() {
  const open = useUi((s) => s.cartOpen)
  const set = useUi((s) => s.set)
  const { lines, kitchenId } = useCart()
  const navigate = useNavigate()
  const kitchen = kitchenId ? kitchenById[kitchenId] : null
  const subtotal = subtotalOf(lines)
  const short = kitchen ? kitchen.minOrder - subtotal : 0
  const go = (to: string) => { set({ cartOpen: false }); navigate(to) }
  return (
    <Dialog
      side="right" open={open} onClose={() => set({ cartOpen: false })}
      title={kitchen ? `Basket from ${kitchen.name}` : 'Your basket'}
      footer={kitchen && (
        <div className="space-y-3">
          {short > 0 && (
            <div>
              <p className="mb-1.5 text-sm">Add <b className="tabular-nums">{money(short)}</b> more to reach the minimum order.</p>
              <div className="h-2 overflow-hidden rounded-full bg-cobalt-soft"><div className="h-full rounded-full bg-sun transition-[width]" style={{ width: `${(subtotal / kitchen.minOrder) * 100}%` }} /></div>
            </div>
          )}
          <Button size="lg" className="w-full justify-between!" disabled={short > 0} onClick={() => go('/checkout')}><span>Go to checkout</span><span className="tabular-nums">{money(subtotal)}</span></Button>
          <Button variant="quiet" className="w-full" onClick={() => go(`/k/${kitchen.slug}`)}>Add more dishes</Button>
        </div>
      )}
    >
      {kitchen ? <BasketLines /> : (
        <Empty art={<DishArt format="bowl" picks={[]} />} title="An empty plate" action={<div className="flex gap-2"><Button onClick={() => go('/')}>Browse kitchens</Button><Button variant="quiet" onClick={() => go('/studio')}>Build a dish</Button></div>}>
          Choose something from a kitchen, or design it yourself in the Studio.
        </Empty>
      )}
    </Dialog>
  )
}

export function BasketConflict() {
  const { pending, kitchenId, resolve } = useCart()
  const set = useUi((s) => s.set)
  const from = kitchenId ? kitchenById[kitchenId]?.name : ''
  const to = pending ? kitchenById[pending.kitchenId]?.name : ''
  return (
    <Dialog
      open={Boolean(pending)} onClose={() => resolve(false)} title={`Start a new basket from ${to}?`}
      description={`One rider collects from one kitchen. Your basket from ${from} will be emptied.`}
      footer={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => resolve(false)}>Keep my basket</Button><Button className="flex-1" onClick={() => { resolve(true); set({ cartOpen: true }) }}>Start new basket</Button></div>}
    >{null}</Dialog>
  )
}
