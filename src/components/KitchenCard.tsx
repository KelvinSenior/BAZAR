import { Bike, Clock, Heart } from 'lucide-react'
import { Link } from 'react-router'
import { Awning } from '@/art/Awning'
import { DishArt } from '@/art/DishArt'
import { cx, money } from '@/lib/format'
import { etaMinutes, inRange, roadKm } from '@/lib/geo'
import { openStatus } from '@/lib/hours'
import { deliveryFee } from '@/lib/pricing'
import { useProfile } from '@/stores/profile'
import type { Address, Kitchen, KitchenState } from '@/types'
import { Badge, Rating } from './ui'

export function kitchenStatus(k: Kitchen, state: KitchenState | undefined, address: Address | null, now: number) {
  const hours = openStatus(k.hours, now)
  const reach = !address || inRange(k.location, address.location)
  const eta = address ? etaMinutes(k, address.location) : null
  const fee = address ? deliveryFee(roadKm(k.location, address.location)) : null
  const paused = Boolean(state?.paused)
  return { ...hours, reach, eta, fee, paused, orderable: hours.open && reach && !paused }
}

export function KitchenCard({ kitchen: k, status }: { kitchen: Kitchen; status: ReturnType<typeof kitchenStatus> }) {
  const favourite = useProfile((s) => s.favourites.includes(k.id))
  const toggle = useProfile((s) => s.toggleFavourite)
  const show = k.menu.filter((m) => m.popular).concat(k.menu).filter((m, i, a) => a.indexOf(m) === i).slice(0, 3)
  return (
    <article className="group relative overflow-hidden rounded-card bg-card shadow-lift transition-transform duration-200 hover:-translate-y-1">
      <Awning colors={k.awning} height={44} stripe={28} />
      <div className={cx('grid grid-cols-3 items-end gap-1 px-4 pt-2', !status.orderable && 'opacity-55 saturate-[.35]')}>
        {show.map((m) => <DishArt key={m.id} format={m.art.format} picks={m.art.picks} className="w-full transition-transform duration-300 group-hover:scale-[1.04]" />)}
      </div>
      <div className="p-4 pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg font-bold"><Link to={`/k/${k.slug}`} className="after:absolute after:inset-0">{k.name}</Link></h3>
          <Rating value={k.rating} />
        </div>
        <p className="text-muted">{k.cuisine} in {k.area}</p>
        <div className="mt-3 flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1.5 text-[.9375rem]">
          {!status.reach ? <Badge tone="plain">Too far to deliver</Badge>
            : status.paused ? <Badge tone="warn">Paused for now</Badge>
            : !status.open ? <Badge tone="warn">{status.label}</Badge>
            : status.eta ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-semibold"><Clock size={16} aria-hidden />{status.eta} to {status.eta + 10} min</span>
                <span className="inline-flex items-center gap-1.5 text-muted"><Bike size={17} aria-hidden />{money(status.fee!)}</span>
              </>
            ) : <Badge tone="good">{status.label}</Badge>}
        </div>
      </div>
      <button type="button" aria-pressed={favourite} aria-label={`Save ${k.name} as a favourite`} onClick={() => toggle(k.id)} className="absolute top-2.5 right-2.5 grid size-10 place-items-center rounded-full bg-card shadow-md">
        <Heart size={18} className={favourite ? 'fill-pepper text-pepper' : ''} />
      </button>
    </article>
  )
}
