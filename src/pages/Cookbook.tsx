import { Pencil, Share2, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { Button, ButtonLink, Empty, IconButton, useTitle } from '@/components/ui'
import { kitchenById } from '@/data/kitchens'
import { money } from '@/lib/format'
import { pickLabels, studioPrice } from '@/lib/recipe'
import { shareDish } from '@/lib/share'
import { useCart } from '@/stores/cart'
import { useCookbook, useStudio } from '@/stores/studio'
import { toast, useUi } from '@/stores/ui'

export default function Cookbook() {
  useTitle('Cookbook')
  const { dishes, remove, restore } = useCookbook()
  const open = useStudio((s) => s.open)
  const add = useCart((s) => s.add)
  const navigate = useNavigate()
  return (
    <div className="wrap pt-8 sm:pt-12">
      <h1 className="display text-4xl sm:text-5xl">Cookbook</h1>
      <p className="mt-3 text-lg text-muted">Dishes you designed, ready to order again.</p>
      {!dishes.length && <Empty art={<DishArt format="salad" picks={['lettuce']} />} title="No dishes saved yet" action={<ButtonLink to="/studio">Build a dish</ButtonLink>}>Make something in the Studio and press Save. It stays on this device.</Empty>}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dishes.map((d) => {
          const r = d.recipe
          return (
            <article key={d.id} className="flex flex-col rounded-card bg-card p-5 shadow-lift">
              <DishArt format={r.format} picks={r.picks} className="mx-auto w-44" />
              <h2 className="mt-4 text-lg font-bold break-words">{r.name}</h2>
              <p className="mt-1 flex-1 text-muted">{pickLabels(r.picks).join(', ')}</p>
              <p className="mt-2 text-sm text-muted">{kitchenById[r.kitchenId]?.name}</p>
              <div className="mt-4 flex items-center gap-1">
                <Button className="mr-auto" onClick={() => { if (add(r.kitchenId, [{ kind: 'studio', recipe: r, qty: 1, note: '' }])) useUi.getState().set({ cartOpen: true }) }}>Order, {money(studioPrice(r))}</Button>
                <IconButton label={`Edit ${r.name}`} onClick={() => { open(r); navigate('/studio/build') }}><Pencil size={18} /></IconButton>
                <IconButton label={`Share ${r.name}`} onClick={() => void shareDish(r)}><Share2 size={18} /></IconButton>
                <IconButton label={`Delete ${r.name}`} onClick={() => { remove(d.id); toast(`${r.name} deleted`, 'info', { label: 'Undo', run: () => restore(d) }) }}><Trash2 size={18} /></IconButton>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
