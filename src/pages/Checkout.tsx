import { Loader2, MapPin, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { BasketLines } from '@/components/Basket'
import { kitchenStatus } from '@/components/KitchenCard'
import { Receipt } from '@/components/Receipt'
import { Button, ButtonLink, Choice, Dialog, Empty, Field, Note, Segmented, Switch, useTitle } from '@/components/ui'
import { market } from '@/config/market'
import { kitchenById } from '@/data/kitchens'
import { cx, money, time, when } from '@/lib/format'
import { rideMinutes, roadKm } from '@/lib/geo'
import { slots } from '@/lib/hours'
import { quote } from '@/lib/pricing'
import { useKitchenStates, useNow, useOrderHistory, usePlaceOrder } from '@/services/hooks'
import { useCart } from '@/stores/cart'
import { useAddress, useProfile } from '@/stores/profile'
import { useUi } from '@/stores/ui'
import type { Fulfilment, Kitchen } from '@/types'

export default function Checkout() {
  useTitle('Checkout')
  const { lines, kitchenId } = useCart()
  const kitchen = kitchenId ? kitchenById[kitchenId] : null
  if (!kitchen || !lines.length) {
    return <div className="wrap"><Empty art={<DishArt format="bowl" picks={[]} />} title="Your basket is empty" action={<ButtonLink to="/">Browse kitchens</ButtonLink>}>Add a dish, then come back here to order it.</Empty></div>
  }
  return <Form kitchen={kitchen} />
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-card bg-card p-5 shadow-lift sm:p-6"><h2 className="mb-4 text-xl font-bold">{title}</h2>{children}</section>
)

function Form({ kitchen: k }: { kitchen: Kitchen }) {
  const lines = useCart((s) => s.lines)
  const clear = useCart((s) => s.clear)
  const profile = useProfile()
  const address = useAddress()
  const openAddress = () => useUi.getState().set({ addressOpen: true })
  const state = useKitchenStates()?.[k.id]
  const now = useNow()
  const status = kitchenStatus(k, state, address, now)
  const history = useOrderHistory()
  const place = usePlaceOrder()
  const navigate = useNavigate()

  const [fulfilment, setFulfilment] = useState<Fulfilment>('delivery')
  const [slot, setSlot] = useState<number | null>(null)
  const [contactless, setContactless] = useState(false)
  const [tip, setTip] = useState(0)
  const [code, setCode] = useState('')
  const [applied, setApplied] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string; time?: string }>({})
  const [paying, setPaying] = useState(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const delivery = fulfilment === 'delivery'
  const km = delivery && address ? roadKm(k.location, address.location) : 0
  const lead = k.prepMinutes + (delivery && address ? rideMinutes(km) : 0)
  const times = slots(k, lead, now)
  // A slot can lapse while the form is open.
  const chosen = slot && times.includes(slot) ? slot : null
  const later = !status.open || chosen !== null
  const q = quote({ lines, fulfilment, km, tip, promoCode: applied, ...history })
  const momo = profile.payment.startsWith('momo')
  const below = k.minOrder - q.subtotal

  async function submit() {
    const found: typeof errors = {}
    if (delivery && !address) found.address = 'Choose where to deliver'
    else if (delivery && !status.reach) found.address = `${k.name} does not deliver to ${address!.area}. Switch to pickup or change the address.`
    if (!profile.name.trim()) found.name = 'Add the name the rider should ask for'
    if (!market.phonePattern.test(profile.phone.replace(/\s/g, ''))) found.phone = `Enter a number like ${market.phoneExample}`
    if (!status.open && !chosen) found.time = 'The kitchen is closed, so choose a time'
    setErrors(found)
    if (Object.keys(found).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')?.focus())
      return
    }
    place.reset()
    setPaying(true)
    try {
      // Stands in for the payment provider: a phone prompt or a hosted card page.
      if (profile.payment !== 'cash') await new Promise((r) => setTimeout(r, 2200))
      const order = await place.mutateAsync({
        kitchenId: k.id, lines, fulfilment, address: delivery ? address : null, customer: { name: profile.name, phone: profile.phone },
        contactless: delivery && contactless && profile.payment !== 'cash', payment: profile.payment, scheduledFor: chosen, promoCode: applied, tip,
      })
      clear()
      if (alive.current) navigate(`/orders/${order.id}`, { replace: true })
    } catch {
      // The message is shown beside the button.
    } finally {
      if (alive.current) setPaying(false)
    }
  }

  return (
    <div className="wrap pt-8">
      <h1 className="display text-3xl sm:text-5xl">Checkout</h1>
      <p className="mt-2 text-lg text-muted">Your order from {k.name}.</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_400px]">
        <form className="min-w-0 space-y-5" id="checkout" noValidate onSubmit={(e) => { e.preventDefault(); void submit() }}>
          <Section title={delivery ? 'Where to' : 'Collect from'}>
            <Segmented label="How you get it" value={fulfilment} onChange={setFulfilment} options={[{ value: 'delivery', label: 'Delivery' }, { value: 'pickup', label: 'Pickup' }]} />
            {delivery ? (
              <>
                <button type="button" data-invalid={errors.address ? '' : undefined} onClick={openAddress} className={cx('mt-4 flex w-full items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-left hover:border-cobalt', errors.address ? 'border-pepper' : 'border-line')}>
                  <MapPin size={20} className="shrink-0 text-cobalt" aria-hidden />
                  <span className="min-w-0 flex-1">{address ? <><b className="block">{address.label}, {address.area}</b><span className="block truncate text-muted">{address.directions}</span></> : <b>Set your delivery address</b>}</span>
                  <span className="font-semibold text-cobalt">{address ? 'Change' : 'Add'}</span>
                </button>
                {errors.address && <p className="mt-1.5 text-sm font-medium text-pepper" role="alert">{errors.address}</p>}
                {profile.payment !== 'cash' && <div className="mt-4"><Switch checked={contactless} onChange={setContactless} label="Leave it at the door" hint="The rider will call when they drop it off" /></div>}
              </>
            ) : <p className="mt-4 flex items-center gap-3"><MapPin size={20} className="text-cobalt" aria-hidden /><span><b>{k.name}</b>, {k.area}</span></p>}
          </Section>

          <Section title="When">
            <div className="space-y-2">
              <Choice type="radio" name="when" checked={!later} disabled={!status.open} onChange={() => setSlot(null)} aside={status.open ? undefined : status.label}>
                <b>As soon as possible</b>{status.open && <span className="block text-sm text-muted">Around {time(now + lead * 60_000)} to {time(now + (lead + 10) * 60_000)}</span>}
              </Choice>
              <Choice type="radio" name="when" checked={later} disabled={!times.length} onChange={() => setSlot(times[0])}><b>Schedule for later</b></Choice>
              {later && (
                <div>
                  <label htmlFor="slot" className="sr-only">Time</label>
                  <select id="slot" className="field" aria-invalid={Boolean(errors.time)} value={chosen ?? ''} onChange={(e) => { setSlot(Number(e.target.value)); setErrors((x) => ({ ...x, time: undefined })) }}>
                    <option value="" disabled>Choose a time</option>
                    {times.map((t) => <option key={t} value={t}>{when(t, now)}</option>)}
                  </select>
                  {errors.time && <p className="mt-1.5 text-sm font-medium text-pepper" role="alert">{errors.time}</p>}
                </div>
              )}
            </div>
          </Section>

          <Section title="Who to ask for">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" autoComplete="name" value={profile.name} error={errors.name} onChange={(e) => profile.set({ name: e.target.value })} />
              <Field label="Phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={market.phoneExample} value={profile.phone} error={errors.phone} onChange={(e) => profile.set({ phone: e.target.value })} />
            </div>
          </Section>

          <Section title="Pay with">
            <div className="space-y-2">
              {market.payments.map((p) => (
                <Choice key={p.id} type="radio" name="pay" checked={profile.payment === p.id} onChange={() => profile.set({ payment: p.id })}><b>{p.name}</b><span className="block text-sm text-muted">{p.id === 'cash' && !delivery ? 'Pay when you collect' : p.hint}</span></Choice>
              ))}
            </div>
          </Section>

          {delivery && (
            <Section title="Tip your rider">
              <Segmented label="Tip" value={String(tip)} onChange={(v) => setTip(Number(v))} options={market.tips.map((t) => ({ value: String(t), label: t ? money(t).replace('.00', '') : 'No tip' }))} />
              <p className="mt-3 text-sm text-muted">All of it goes to the rider.</p>
            </Section>
          )}
        </form>

        <aside aria-label="Order summary" className="rounded-card bg-card p-5 shadow-lift sm:p-6 lg:sticky lg:top-22">
          <h2 className="text-xl font-bold">Your order</h2>
          <BasketLines />
          <form className="border-t border-line py-4" onSubmit={(e) => { e.preventDefault(); setApplied(code) }}>
            <label htmlFor="promo" className="mb-1.5 block text-sm font-semibold">Promo code</label>
            <div className="flex gap-2">
              <input id="promo" className="field uppercase placeholder:normal-case" placeholder={history.pastOrders ? 'Enter a code' : 'FIRSTPLATE'} value={code} onChange={(e) => setCode(e.target.value)} />
              <Button type="submit" variant="quiet" className="h-12.5" disabled={!code.trim() && !applied}>Apply</Button>
            </div>
            {q.promo && <p role="status" className={cx('mt-2 text-sm font-medium', q.promo.ok ? 'text-leaf' : 'text-pepper')}>{q.promo.message}</p>}
          </form>
          <Receipt quote={q} fulfilment={fulfilment} />
          {status.paused && <Note tone="warn" className="mt-4">{k.name} has paused new orders. Your basket will keep until it is back.</Note>}
          {below > 0 && <Note tone="warn" className="mt-4">Add {money(below)} more to reach the minimum order.</Note>}
          {place.error && <Note tone="bad" className="mt-4"><span role="alert">{place.error.message}</span></Note>}
          <Button type="submit" form="checkout" size="lg" className="mt-4 w-full" disabled={paying || status.paused || below > 0}>
            {profile.payment === 'cash' ? `Place order, ${money(q.total)}` : `Pay ${money(q.total)}`}
          </Button>
          <p className="mt-3 text-center text-sm text-muted">This is a demo, so no money moves.</p>
        </aside>
      </div>
      <Dialog open={paying && profile.payment !== 'cash'} onClose={() => {}} title={momo ? 'Check your phone' : 'Confirming with your bank'} description={momo ? `Approve ${money(q.total)} to BAZAR on ${profile.phone}.` : `Paying ${money(q.total)} to BAZAR.`}>
        <div className="flex items-center gap-4 rounded-2xl bg-cobalt-soft p-5"><Smartphone size={32} className="text-cobalt" aria-hidden /><p className="flex-1">Demo mode approves this for you in a moment.</p><Loader2 className="animate-spin text-cobalt" aria-hidden /></div>
      </Dialog>
    </div>
  )
}
