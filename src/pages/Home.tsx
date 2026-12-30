import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Awning } from '@/art/Awning'
import { DishArt } from '@/art/DishArt'
import { KitchenCard, kitchenStatus } from '@/components/KitchenCard'
import { Badge, Button, ButtonLink, Chip, Empty, Skeleton, useTitle } from '@/components/ui'
import { market } from '@/config/market'
import { formatList } from '@/data/formats'
import { cuisines, kitchenById } from '@/data/kitchens'
import { cx, fold, money, time } from '@/lib/format'
import { suits } from '@/lib/recipe'
import { useKitchens, useKitchenStates, useNow, useOrderHistory } from '@/services/hooks'
import { useAddress, useProfile } from '@/stores/profile'
import { useUi } from '@/stores/ui'
import type { FormatId } from '@/types'
import { statusCopy } from './orderCopy'

type Sort = 'best' | 'fast' | 'rated' | 'fee'

export default function Home() {
  useTitle('Order it, or build it')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const cuisine = params.get('cuisine') ?? ''
  const { data: kitchens } = useKitchens()
  const states = useKitchenStates()
  const address = useAddress()
  const { diet, favourites } = useProfile()
  const now = useNow()
  const [sort, setSort] = useState<Sort>('best')
  const [openNow, setOpenNow] = useState(false)
  const [quick, setQuick] = useState(false)

  const setParam = (key: string, value: string) =>
    setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p }, { replace: true, preventScrollReset: true })

  const rows = useMemo(
    () => (kitchens ?? []).map((k) => ({ k, s: kitchenStatus(k, states?.[k.id], address, now) })),
    [kitchens, states, address, now],
  )
  const query = fold(q.trim())
  const matches = (text: string) => query.split(/\s+/).every((w) => fold(text).includes(w))
  const list = rows
    .filter(({ k, s }) => (!cuisine || k.cuisine === cuisine) && (!openNow || s.orderable) && (!quick || (s.eta ?? k.prepMinutes) <= 30))
    .filter(({ k }) => !query || matches(`${k.name} ${k.cuisine} ${k.area}`) || k.menu.some((m) => matches(`${m.name} ${m.description}`)))
    .sort((a, b) => {
      const open = Number(b.s.orderable) - Number(a.s.orderable)
      if (open) return open
      if (sort === 'fast') return (a.s.eta ?? a.k.prepMinutes) - (b.s.eta ?? b.k.prepMinutes)
      if (sort === 'fee') return (a.s.fee ?? 0) - (b.s.fee ?? 0)
      const favourite = sort === 'best' ? Number(favourites.includes(b.k.id)) - Number(favourites.includes(a.k.id)) : 0
      return favourite || b.k.rating - a.k.rating
    })
  const dishes = query
    ? rows.filter(({ s }) => s.reach).flatMap(({ k, s }) => k.menu.filter((m) => matches(`${m.name} ${m.description}`) && suits(m.art.picks, diet)).map((m) => ({ m, k, s }))).slice(0, 8)
    : []
  const reset = () => { setParams({}, { replace: true, preventScrollReset: true }); setOpenNow(false); setQuick(false) }

  return (
    <>
      <Hero q={q} onSearch={(v) => setParam('q', v)} />
      <ActiveOrders />
      <section id="kitchens" aria-label="Kitchens" className="wrap scroll-mt-20 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="display text-2xl sm:text-3xl">{query ? `Results for “${q.trim()}”` : address ? `Kitchens for ${address.area}` : `Kitchens in ${market.city}`}</h2>
          <label className="flex items-center gap-2 text-sm font-semibold">Sort by
            <select className="field w-auto py-2 text-sm" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="best">Recommended</option><option value="fast">Fastest</option><option value="rated">Top rated</option>{address && <option value="fee">Lowest delivery fee</option>}
            </select>
          </label>
        </div>
        <div className="no-bar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <SlidersHorizontal size={18} className="hidden shrink-0 self-center text-muted sm:block" aria-hidden />
          <Chip active={openNow} onClick={() => setOpenNow(!openNow)}>Open now</Chip>
          <Chip active={quick} onClick={() => setQuick(!quick)}>30 min or less</Chip>
          <span className="mx-1 w-px shrink-0 self-stretch bg-line" aria-hidden />
          {cuisines.map((c) => <Chip key={c} active={cuisine === c} onClick={() => setParam('cuisine', cuisine === c ? '' : c)}>{c}</Chip>)}
        </div>

        {dishes.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {dishes.map(({ m, k, s }) => (
              <Link key={m.id} to={`/k/${k.slug}?item=${m.id}`} className="flex items-center gap-3 rounded-card bg-card p-3 shadow-lift hover:bg-[#fafbff]">
                <DishArt format={m.art.format} picks={m.art.picks} className="size-18 shrink-0" />
                <span className="min-w-0"><b className="block leading-snug">{m.name}</b><span className="block truncate text-sm text-muted">{k.name}</span><span className="text-sm font-semibold tabular-nums">{money(m.price)}{!s.orderable && <span className="font-normal text-muted">, {s.paused ? 'paused' : s.label.toLowerCase()}</span>}</span></span>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {!kitchens && Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-72" />)}
          {list.map(({ k, s }) => <KitchenCard key={k.id} kitchen={k} status={s} />)}
        </div>
        {kitchens && !list.length && !dishes.length && (
          <Empty art={<DishArt format="bowl" picks={[]} />} title="No kitchen matches that" action={<Button variant="quiet" onClick={reset}>Clear search and filters</Button>}>Try a dish such as jollof or pizza, or build what you want in the Studio.</Empty>
        )}
      </section>
      {!query && <StudioBand />}
    </>
  )
}

const showcase: { format: FormatId; picks: string[]; label: string }[] = [
  { format: 'bowl', picks: ['jollof', 'chicken', 'plantain', 'avocado', 'egg', 'shito', 'spring-onion'], label: 'jollof bowl' },
  { format: 'burger', picks: ['sesame-bun', 'lettuce', 'beef-patty', 'cheddar', 'tomato', 'beef-patty', 'mozzarella', 'onion', 'pepper-sauce'], label: 'double burger' },
  { format: 'pizza', picks: ['classic-dough', 'pizza-sauce', 'mozzarella', 'beef', 'peppers', 'onion', 'basil'], label: 'suya pizza' },
]

/** The plate in the hero fills itself, one ingredient at a time. */
function SelfBuildingDish() {
  const [step, setStep] = useState({ dish: 0, n: 2 })
  const dish = showcase[step.dish]
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (still) return
    const done = step.n >= dish.picks.length
    const t = setTimeout(() => setStep(done ? { dish: (step.dish + 1) % showcase.length, n: 1 } : { ...step, n: step.n + 1 }), done ? 3200 : 620)
    return () => clearTimeout(t)
  }, [step, dish, still])
  return <DishArt key={step.dish} live format={dish.format} picks={still ? dish.picks : dish.picks.slice(0, step.n)} className="w-full drop-shadow-[0_24px_30px_rgb(5_12_50/.35)]" title={`A ${dish.label} being put together`} />
}

function Hero({ q, onSearch }: { q: string; onSearch: (v: string) => void }) {
  const address = useAddress()
  const set = useUi((s) => s.set)
  return (
    <section className="on-cobalt relative">
      <div className="bg-cobalt text-white">
        <div className="wrap grid items-center gap-x-10 pt-8 pb-6 sm:pt-12 md:grid-cols-[1.15fr_1fr] md:pb-8">
          <div>
            <h1 className="display text-[clamp(2.5rem,6.4vw,4.75rem)]">Order it.<br />Or build it.</h1>
            <p className="mt-4 max-w-[34ch] text-lg text-[#d9e1ff]">{market.city}’s kitchens, brought to your gate. Can’t find your dish? Design it, and one of them will cook it.</p>
            <form role="search" className="mt-6 flex max-w-lg items-center gap-2 rounded-full bg-white p-1.5 pl-5 text-ink" onSubmit={(e) => { e.preventDefault(); document.getElementById('kitchens')?.scrollIntoView({ behavior: 'smooth' }) }}>
              <Search size={20} className="shrink-0 text-muted" aria-hidden />
              <input type="search" aria-label="Search dishes and kitchens" placeholder="Waakye, pizza, smoothie" value={q} onChange={(e) => onSearch(e.target.value)} className="min-w-0 flex-1 bg-transparent py-2 focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
              {q && <button type="button" aria-label="Clear search" onClick={() => onSearch('')} className="p-2"><X size={18} /></button>}
              <Button type="submit" variant="sun">Search</Button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold">
              <Link to="/studio" className="inline-flex items-center gap-1.5 py-1 text-sun hover:underline">Open the Studio<ArrowRight size={18} aria-hidden /></Link>
              {!address && <button type="button" onClick={() => set({ addressOpen: true })} className="py-1 underline decoration-white/40 underline-offset-4 hover:decoration-white">Set your address to see delivery times</button>}
            </div>
          </div>
          <div className="mx-auto -mb-16 w-[min(78vw,430px)] md:mb-[-5.5rem]"><SelfBuildingDish /></div>
        </div>
      </div>
      <Awning colors={['#1a37b8', '#ffc42e']} height={52} stripe={44} className="relative -z-10" />
    </section>
  )
}

function ActiveOrders() {
  const { active } = useOrderHistory()
  if (!active.length) return null
  return (
    <div className="wrap space-y-2 pt-8">
      {active.slice(0, 3).map((o) => (
        <Link key={o.id} to={`/orders/${o.id}`} className="flex items-center gap-4 rounded-card bg-card p-3 pr-5 shadow-lift hover:bg-[#fafbff]">
          <DishArt format={o.lines[0].art.format} picks={o.lines[0].art.picks} className="size-14 shrink-0" />
          <span className="min-w-0 flex-1"><b className="block">{statusCopy(o).title}</b><span className="block truncate text-sm text-muted">{kitchenById[o.kitchenId].name}, due {time(o.promisedAt)}</span></span>
          <Badge>Track</Badge>
        </Link>
      ))}
    </div>
  )
}

function StudioBand() {
  return (
    <section aria-labelledby="band" className="wrap pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 id="band" className="display text-2xl sm:text-3xl">Nothing quite right? Build it.</h2><p className="mt-2 max-w-[56ch] text-muted">Pick what goes in, see it on the plate and know the price before you order. A real kitchen gets your exact build.</p></div>
        <ButtonLink to="/studio">Open the Studio</ButtonLink>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3 lg:grid-cols-6">
        {formatList.map((f) => (
          <Link key={f.id} to={`/studio?make=${f.id}`} className={cx('group rounded-card p-3 text-center font-semibold hover:bg-card hover:shadow-lift')}>
            <DishArt format={f.id} picks={f.starter} className="mx-auto w-full max-w-36 transition-transform group-hover:-rotate-3" />
            <span className="mt-2 block">{f.name}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
