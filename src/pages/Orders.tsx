import { useNavigate, Link } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { Badge, Button, ButtonLink, Empty, useTitle } from '@/components/ui'
import { itemById, kitchenById } from '@/data/kitchens'
import { money, when } from '@/lib/format'
import { at, isActive } from '@/lib/orders'
import { useOrders } from '@/services/hooks'
import { useCart } from '@/stores/cart'
import { useUi } from '@/stores/ui'
import type { NewLine, Order } from '@/types'
import { statusCopy } from './orderCopy'

export function useReorder() {
  const add = useCart((s) => s.add)
  return (o: Order) => {
    const lines: NewLine[] = o.cart.filter((l) => l.kind === 'studio' || itemById.has(l.itemId)).map(({ id: _, ...l }) => l as NewLine)
    if (add(o.kitchenId, lines)) useUi.getState().set({ cartOpen: true })
  }
}

export default function Orders() {
  useTitle('Orders')
  const { data } = useOrders()
  const reorder = useReorder()
  const navigate = useNavigate()
  if (!data) return null
  return (
    <div className="wrap max-w-4xl pt-8 sm:pt-12">
      <h1 className="display text-4xl sm:text-5xl">Orders</h1>
      {!data.length && <Empty art={<DishArt format="bowl" picks={['waakye', 'egg', 'plantain']} />} title="Nothing ordered yet" action={<ButtonLink to="/">Browse kitchens</ButtonLink>}>Your orders will show here with live tracking and receipts.</Empty>}
      <ul className="mt-8 space-y-4">
        {data.map((o) => (
          <li key={o.id} className="relative flex flex-wrap items-center gap-4 rounded-card bg-card p-4 shadow-lift hover:bg-[#fafbff]">
            <DishArt format={o.lines[0].art.format} picks={o.lines[0].art.picks} className="size-20 shrink-0" />
            <div className="min-w-0 flex-1 basis-52">
              <Link to={`/orders/${o.id}`} className="text-lg font-bold after:absolute after:inset-0">{kitchenById[o.kitchenId].name}</Link>
              <p className="truncate text-muted">{o.lines.map((l) => (l.qty > 1 ? `${l.qty} × ` : '') + l.title).join(', ')}</p>
              <p className="mt-1 text-sm text-muted">{when(at(o, 'placed')!)}, <span className="tabular-nums">{money(o.quote.total)}</span></p>
            </div>
            <Badge tone={isActive(o) ? 'info' : o.status === 'delivered' ? 'good' : 'plain'}>{statusCopy(o).title}</Badge>
            {isActive(o) ? <Button className="relative z-10" onClick={() => navigate(`/orders/${o.id}`)}>Track</Button> : <Button variant="quiet" className="relative z-10" onClick={() => reorder(o)}>Order again</Button>}
          </li>
        ))}
      </ul>
    </div>
  )
}
