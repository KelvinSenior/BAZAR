import { ChefHat, Clock, MapPin } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Awning } from '@/art/Awning'
import { DishArt } from '@/art/DishArt'
import { ItemDialog } from '@/components/ItemDialog'
import { kitchenStatus } from '@/components/KitchenCard'
import { Badge, Note, Rating, Skeleton, useTitle } from '@/components/ui'
import { formats } from '@/data/formats'
import { cx, money } from '@/lib/format'
import { allergensIn, dietOf, suits } from '@/lib/recipe'
import { useKitchens, useKitchenStates, useNow } from '@/services/hooks'
import { useAddress, useProfile } from '@/stores/profile'
import type { Kitchen as K, MenuItem } from '@/types'
import { NotFound } from './Fallbacks'

export default function Kitchen() {
  const { slug } = useParams()
  const { data } = useKitchens()
  const kitchen = data?.find((k) => k.slug === slug)
  if (!data) return <div className="wrap space-y-4 pt-6"><Skeleton className="h-40" /><Skeleton className="h-96" /></div>
  return kitchen ? <Menu kitchen={kitchen} /> : <NotFound />
}

function Menu({ kitchen: k }: { kitchen: K }) {
  useTitle(k.name)
  const [params, setParams] = useSearchParams()
  const state = useKitchenStates()?.[k.id]
  const address = useAddress()
  const status = kitchenStatus(k, state, address, useNow())
  const soldOut = state?.soldOut ?? []
  const sections = [...new Set(k.menu.map((m) => m.section))]
  const open = k.menu.find((m) => m.id === params.get('item') && !soldOut.includes(m.id))
  const show = (id: string) => setParams({ item: id }, { preventScrollReset: true })

  return (
    <>
      <Awning colors={k.awning} height={76} stripe={46} />
      <div className="wrap pt-5">
        <h1 className="display text-3xl sm:text-5xl">{k.name}</h1>
        <p className="mt-2 max-w-[52ch] text-lg text-muted">{k.tagline}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Rating value={k.rating} count={k.ratingCount} />
          <span className="inline-flex items-center gap-1.5"><MapPin size={17} aria-hidden />{k.area}</span>
          <span className="inline-flex items-center gap-1.5"><Clock size={17} aria-hidden />{status.label}</span>
          {status.eta && status.reach && status.open && <span><b>{status.eta} to {status.eta + 10} min</b>, {money(status.fee!)} delivery</span>}
          <span className="text-muted">Minimum order {money(k.minOrder)}</span>
        </div>
        {status.paused ? <Note tone="warn" className="mt-5">{k.name} has paused new orders. You can still look round the menu.</Note>
          : !status.reach ? <Note tone="warn" className="mt-5">{k.name} is too far from {address!.area} to deliver. You can still order for pickup.</Note>
          : !status.open && <Note tone="warn" className="mt-5">Closed right now. Fill your basket and schedule it for later at checkout.</Note>}

        {k.studio.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card bg-cobalt-soft px-5 py-4">
            <ChefHat size={24} className="text-cobalt" aria-hidden />
            <p className="min-w-0 flex-1 basis-56"><b>This kitchen cooks your own designs.</b> Build it and they follow your ticket.</p>
            <div className="flex flex-wrap gap-2">
              {k.studio.map((f) => <Link key={f} to={`/studio?make=${f}&kitchen=${k.id}`} className="inline-flex h-10 items-center rounded-full bg-cobalt px-4 text-sm font-semibold text-white hover:bg-cobalt-deep">Build {f === 'taco' ? 'tacos' : `a ${formats[f].noun}`}</Link>)}
            </div>
          </div>
        )}
      </div>

      <nav aria-label="Menu sections" className="sticky top-16 z-30 mt-6 border-y border-line bg-card">
        <div className="wrap no-bar flex gap-1 overflow-x-auto py-2 [&>:first-child]:-ml-4">
          {sections.map((s, i) => <a key={s} href={`#s${i}`} className="rounded-full px-4 py-2 font-semibold whitespace-nowrap hover:bg-cobalt-soft">{s}</a>)}
        </div>
      </nav>

      <div className="wrap">
        {sections.map((s, i) => (
          <section key={s} id={`s${i}`} aria-labelledby={`h${i}`} className="pt-8">
            <h2 id={`h${i}`} className="text-2xl font-bold">{s}</h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {k.menu.filter((m) => m.section === s).map((m) => <Item key={m.id} item={m} out={soldOut.includes(m.id)} onOpen={() => show(m.id)} />)}
            </div>
          </section>
        ))}
      </div>
      {open && <ItemDialog key={open.id} item={open} kitchen={k} soldOut={soldOut} onClose={() => setParams({}, { replace: true, preventScrollReset: true })} />}
    </>
  )
}

function Item({ item: m, out, onOpen }: { item: MenuItem; out: boolean; onOpen: () => void }) {
  const { diet, avoid } = useProfile()
  const clash = allergensIn(m.art.picks).filter((a) => avoid.includes(a))
  const kind = dietOf(m.art.picks)
  return (
    <button type="button" disabled={out} onClick={onOpen} className={cx('group flex items-center gap-4 rounded-card bg-card p-4 text-left shadow-lift transition-colors enabled:hover:bg-[#fafbff]', out && 'opacity-60')}>
      <span className="min-w-0 flex-1">
        <span className="block text-lg leading-snug font-semibold">{m.name}</span>
        <span className="mt-1 block text-muted">{m.description}</span>
        <span className="mt-3 flex flex-wrap items-center gap-2">
          <b className="mr-1 tabular-nums">{money(m.price)}</b>
          {out && <Badge tone="plain">Sold out today</Badge>}
          {m.popular && !out && <Badge tone="warn">Popular</Badge>}
          {(kind === 'vegan' || kind === 'vegetarian') && <Badge tone="good">{kind === 'vegan' ? 'Plant based' : 'Vegetarian'}</Badge>}
          {clash.length > 0 && <Badge tone="bad">Contains {clash.join(', ')}</Badge>}
          {!clash.length && !suits(m.art.picks, diet) && <Badge tone="plain">Outside your diet</Badge>}
        </span>
      </span>
      <DishArt format={m.art.format} picks={m.art.picks} className="size-28 shrink-0 transition-transform duration-300 group-enabled:group-hover:scale-105 sm:size-34" />
    </button>
  )
}
