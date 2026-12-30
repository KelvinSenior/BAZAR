import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { Button, ButtonLink, Empty, useTitle } from '@/components/ui'
import { kitchenById } from '@/data/kitchens'
import { money } from '@/lib/format'
import { decodeRecipe, missing, nutrition, pickLabels, studioPrice, suggestName } from '@/lib/recipe'
import { useCart } from '@/stores/cart'
import { useStudio } from '@/stores/studio'
import { useUi } from '@/stores/ui'

export default function SharedDish() {
  const { code = '' } = useParams()
  const r = useMemo(() => decodeRecipe(code), [code])
  const navigate = useNavigate()
  const open = useStudio((s) => s.open)
  const add = useCart((s) => s.add)
  const name = r ? r.name || suggestName(r) : 'Shared dish'
  useTitle(name)
  if (!r) return <div className="wrap"><Empty art={<DishArt format="bowl" picks={[]} />} title="We could not read this dish" action={<ButtonLink to="/studio">Build your own</ButtonLink>}>The link may have been cut short. Ask for it again, or start fresh.</Empty></div>
  return (
    <div className="wrap grid items-center gap-8 pt-10 md:grid-cols-2">
      <DishArt live format={r.format} picks={r.picks} className="mx-auto w-full max-w-md" title={name} />
      <div>
        <p className="font-semibold text-muted">Someone built this for you</p>
        <h1 className="display mt-1 text-4xl break-words sm:text-5xl">{name}</h1>
        <p className="mt-4 text-lg">{pickLabels(r.picks).join(', ')}.</p>
        <p className="mt-2 text-muted">{r.size === 'large' ? 'Large' : 'Regular'}, about {nutrition(r).kcal} kcal. Cooked by {kitchenById[r.kitchenId].name}.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" disabled={missing(r).length > 0} onClick={() => { if (add(r.kitchenId, [{ kind: 'studio', recipe: { ...r, name }, qty: 1, note: '' }])) useUi.getState().set({ cartOpen: true }) }}>Add to basket, {money(studioPrice(r))}</Button>
          <Button size="lg" variant="outline" onClick={() => { open(r); navigate('/studio/build') }}>Change it</Button>
        </div>
      </div>
    </div>
  )
}
