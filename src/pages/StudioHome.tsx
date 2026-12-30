import { ArrowRight, Check } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { ButtonLink, useTitle } from '@/components/ui'
import { currentBrief } from '@/data/briefs'
import { formatList, formats } from '@/data/formats'
import { kitchenById, kitchens } from '@/data/kitchens'
import { ingredients } from '@/data/ingredients'
import { money, plural } from '@/lib/format'
import { studioPrice, suggestName } from '@/lib/recipe'
import { useStudio } from '@/stores/studio'
import type { FormatId } from '@/types'

/** Cheapest valid build: one of the least expensive option for every required choice. */
const from = (f: (typeof formatList)[number]) =>
  f.basePrice + f.groups.filter((g) => g.min).reduce((n, g) => n + Math.min(...g.options.map((o) => ingredients[o].price)) * g.min, 0)

export default function StudioHome() {
  useTitle('Studio')
  const [params] = useSearchParams()
  const { recipe, start } = useStudio()
  const navigate = useNavigate()
  const brief = currentBrief()

  // Links such as /studio?make=pizza&kitchen=forno open straight into a new dish.
  const make = params.get('make')
  const kitchen = params.get('kitchen')
  useEffect(() => {
    if (!make || !Object.hasOwn(formats, make)) return
    const format = make as FormatId
    start(format, kitchen && kitchenById[kitchen]?.studio.includes(format) ? kitchen : undefined)
    navigate('/studio/build', { replace: true })
  }, [make, kitchen, start, navigate])

  const open = (f: FormatId) => { start(f); navigate('/studio/build') }
  return (
    <div className="wrap pt-8 sm:pt-12">
      <h1 className="display text-4xl sm:text-6xl">What are we making?</h1>
      <p className="mt-3 max-w-[56ch] text-lg text-muted">Pick a dish to start from. You choose what goes in and the order it goes in; the kitchen cooks to your ticket.</p>
      {recipe && (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-card bg-card p-4 shadow-lift">
          <DishArt format={recipe.format} picks={recipe.picks} className="size-18" />
          <p className="min-w-0 flex-1"><b className="block">{recipe.name || suggestName(recipe)}</b><span className="text-muted">Your last dish, {money(studioPrice(recipe))}</span></p>
          <ButtonLink to="/studio/build" variant="quiet">Carry on<ArrowRight size={18} aria-hidden /></ButtonLink>
        </div>
      )}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {formatList.map((f) => (
          <button key={f.id} type="button" onClick={() => open(f.id)} className="group flex items-center gap-4 rounded-card bg-card p-5 text-left shadow-lift transition-transform hover:-translate-y-1 lg:flex-col lg:items-stretch">
            <DishArt format={f.id} picks={f.starter} className="size-28 shrink-0 transition-transform duration-300 group-hover:scale-105 lg:mx-auto lg:size-52" />
            <span>
              <span className="display block text-xl">{f.name}</span>
              <span className="mt-1.5 block text-muted">{f.blurb}</span>
              <span className="mt-3 block font-semibold">From {money(from(f))} <span className="font-normal text-muted">at {plural(kitchens.filter((k) => k.studio.includes(f.id)).length, 'kitchen')}</span></span>
            </span>
          </button>
        ))}
      </div>
      <section aria-labelledby="brief" className="on-cobalt mt-10 flex flex-wrap items-center gap-6 rounded-card bg-cobalt p-6 text-white sm:p-8">
        <DishArt format={brief.format} picks={formats[brief.format].starter} className="w-32" />
        <div className="min-w-0 flex-1 basis-64">
          <h2 id="brief" className="display text-2xl">This week’s brief: {brief.title.toLowerCase()}</h2>
          <p className="mt-2 text-lg text-[#d9e1ff]">{brief.rule}</p>
          <p className="mt-2 inline-flex items-center gap-2 text-sun"><Check size={18} aria-hidden />Order a dish that meets it and get an extra stamp on your card.</p>
        </div>
        <button type="button" onClick={() => open(brief.format)} className="h-12 rounded-full bg-sun px-6 font-semibold text-ink hover:bg-[#ffb700]">Take the brief</button>
      </section>
    </div>
  )
}
