import { MapPin, Trash2 } from 'lucide-react'
import { Awning } from '@/art/Awning'
import { DishArt } from '@/art/DishArt'
import { Button, Chip, Field, IconButton, Segmented, Switch, useTitle } from '@/components/ui'
import { market } from '@/config/market'
import { currentBrief } from '@/data/briefs'
import { plural } from '@/lib/format'
import { STAMPS_PER_CARD } from '@/lib/pricing'
import { useOrderHistory } from '@/services/hooks'
import { useProfile } from '@/stores/profile'
import { useUi } from '@/stores/ui'
import type { Allergen, Diet } from '@/types'

const allergens: Allergen[] = ['gluten', 'dairy', 'egg', 'fish', 'shellfish', 'peanut', 'soy', 'sesame']

const Card = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="rounded-card bg-card p-5 shadow-lift sm:p-6"><h2 className="text-xl font-bold">{title}</h2>{hint && <p className="mt-1 text-muted">{hint}</p>}<div className="mt-4">{children}</div></section>
)

export default function Account() {
  useTitle('You')
  const p = useProfile()
  return (
    <div className="wrap pt-8 sm:pt-12">
      <h1 className="display text-4xl sm:text-5xl">{p.name.trim() ? `Hello, ${p.name.trim().split(' ')[0]}` : 'You'}</h1>
      <p className="mt-3 text-lg text-muted">Everything here stays on this device. There is no account to create.</p>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <StampCard />
          <Card title="Contact details" hint="Kitchens and riders use these for your orders.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" autoComplete="name" value={p.name} onChange={(e) => p.set({ name: e.target.value })} />
              <Field label="Phone" type="tel" autoComplete="tel" placeholder={market.phoneExample} value={p.phone} onChange={(e) => p.set({ phone: e.target.value })} error={p.phone && !market.phonePattern.test(p.phone.replace(/\s/g, '')) ? `Use a number like ${market.phoneExample}` : undefined} />
            </div>
          </Card>
          <Card title="Addresses">
            <ul className="divide-y divide-line">
              {p.addresses.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5"><MapPin size={19} className="shrink-0 text-cobalt" aria-hidden /><span className="min-w-0 flex-1"><b>{a.label}, {a.area}</b><span className="block truncate text-muted">{a.directions}</span></span><IconButton label={`Remove ${a.label}`} onClick={() => p.removeAddress(a.id)}><Trash2 size={18} /></IconButton></li>
              ))}
            </ul>
            <Button variant="quiet" className="mt-3" onClick={() => useUi.getState().set({ addressOpen: true })}>{p.addresses.length ? 'Change or add an address' : 'Add an address'}</Button>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="What you eat" hint="We mark dishes that fall outside this, on menus and in the Studio.">
            <Segmented<Diet | 'any'> label="Diet" className="flex-wrap" value={p.diet} onChange={(diet) => p.set({ diet })} options={[{ value: 'any', label: 'Everything' }, { value: 'fish', label: 'No meat' }, { value: 'vegetarian', label: 'Vegetarian' }, { value: 'vegan', label: 'Plant based' }]} />
          </Card>
          <Card title="What you avoid" hint="We warn you before you order anything that lists these. For a severe allergy, call the kitchen too.">
            <div className="flex flex-wrap gap-2">
              {allergens.map((a) => <Chip key={a} active={p.avoid.includes(a)} className="capitalize" onClick={() => p.set({ avoid: p.avoid.includes(a) ? p.avoid.filter((x) => x !== a) : [...p.avoid, a] })}>{a}</Chip>)}
            </div>
          </Card>
          <Card title="Sound"><Switch checked={p.sound} onChange={(sound) => p.set({ sound })} label="Play sounds" hint="A pop in the Studio and a bell in the consoles" /></Card>
        </div>
      </div>
    </div>
  )
}

function StampCard() {
  const { stamps, usedPromos } = useOrderHistory()
  const rewards = Math.floor(stamps / STAMPS_PER_CARD) - usedPromos.filter((x) => x === 'FULLCARD').length
  const filled = stamps % STAMPS_PER_CARD
  const brief = currentBrief()
  return (
    <section aria-labelledby="stamps" className="overflow-hidden rounded-card bg-card shadow-lift">
      <Awning colors={['#1a37b8', '#ffc42e']} height={34} stripe={26} />
      <div className="p-5 sm:p-6">
        <h2 id="stamps" className="text-xl font-bold">Stamp card</h2>
        <p className="mt-1 text-muted">Every delivered order earns a stamp. {STAMPS_PER_CARD} stamps make one free delivery.</p>
        <div className="mt-4 grid grid-cols-6 gap-2" role="img" aria-label={`${filled} of ${STAMPS_PER_CARD} stamps`}>
          {Array.from({ length: STAMPS_PER_CARD }, (_, i) => <DishArt key={i} format="bowl" picks={i < filled ? ['jollof', 'egg', 'plantain'] : []} className={i < filled ? '' : 'opacity-45'} />)}
        </div>
        <p className="mt-4 font-semibold">{rewards > 0 ? `You have ${plural(rewards, 'free delivery', 'free deliveries')}. Use the code FULLCARD at checkout.` : `${plural(STAMPS_PER_CARD - filled, 'stamp')} to go.`}</p>
        <p className="mt-1 text-muted">This week’s Studio brief is worth an extra stamp: {brief.rule.charAt(0).toLowerCase() + brief.rule.slice(1)}</p>
      </div>
    </section>
  )
}
