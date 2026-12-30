import { LocateFixed, Trash2 } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { market } from '@/config/market'
import { cx, uid } from '@/lib/format'
import { distanceKm, nearestArea } from '@/lib/geo'
import { useProfile } from '@/stores/profile'
import { toast, useUi } from '@/stores/ui'
import type { LatLng } from '@/types'
import { Button, Choice, Dialog, Field, IconButton, Skeleton } from './ui'

const MapView = lazy(() => import('./MapView'))

export function AddressDialog() {
  const open = useUi((s) => s.addressOpen)
  const set = useUi((s) => s.set)
  const { addresses, addressId, set: setProfile, removeAddress } = useProfile()
  const [adding, setAdding] = useState(false)
  const close = () => { set({ addressOpen: false }); setAdding(false) }
  const form = adding || !addresses.length
  return (
    <Dialog open={open} onClose={close} title={form ? 'Where should we deliver?' : 'Deliver to'}>
      {form ? <AddressForm onDone={close} onBack={addresses.length ? () => setAdding(false) : undefined} /> : (
        <div className="space-y-2.5">
          {addresses.map((a) => (
            <div key={a.id} className="flex items-center gap-1">
              <div className="min-w-0 flex-1">
                <Choice type="radio" name="address" checked={a.id === addressId} onChange={() => { setProfile({ addressId: a.id }); close() }}>
                  <span className="block font-semibold">{a.label}, {a.area}</span>
                  <span className="block truncate text-sm text-muted">{a.directions}</span>
                </Choice>
              </div>
              <IconButton label={`Remove ${a.label}`} onClick={() => removeAddress(a.id)}><Trash2 size={18} /></IconButton>
            </div>
          ))}
          <Button variant="quiet" className="mt-2 w-full" onClick={() => setAdding(true)}>Add another address</Button>
        </div>
      )}
    </Dialog>
  )
}

function AddressForm({ onDone, onBack }: { onDone: () => void; onBack?: () => void }) {
  const save = useProfile((s) => s.saveAddress)
  const [area, setArea] = useState(market.areas[0].name)
  const [at, setAt] = useState<LatLng>(market.areas[0].location)
  const [label, setLabel] = useState('Home')
  const [directions, setDirections] = useState('')
  const [error, setError] = useState('')
  const [locating, setLocating] = useState(false)

  const move = (to: LatLng) => { setAt(to); setArea(nearestArea(to).name) }
  function locate() {
    if (!navigator.geolocation) return toast('This browser cannot share your location. Drag the pin instead.', 'error')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        const here: LatLng = [coords.latitude, coords.longitude]
        if (distanceKm(here, market.center) > 25) toast(`You seem to be outside ${market.city}. Choose an area instead.`, 'error')
        else move(here)
      },
      () => { setLocating(false); toast('We could not get your location. Choose an area, then drag the pin.', 'error') },
      { enableHighAccuracy: true, timeout: 10_000 },
    )
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (directions.trim().length < 4) return setError('Add a landmark or house number so the rider can find you')
        save({ id: uid(), label: label.trim() || 'Home', area, directions: directions.trim(), location: at })
        onDone()
      }}
    >
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <label htmlFor="area" className="mb-1.5 block text-sm font-semibold">Area</label>
          <select id="area" className="field" value={area} onChange={(e) => { setArea(e.target.value); setAt(market.areas.find((a) => a.name === e.target.value)!.location) }}>
            {market.areas.map((a) => <option key={a.name}>{a.name}</option>)}
          </select>
        </div>
        <Button variant="quiet" className="h-12.5" onClick={locate} disabled={locating}><LocateFixed size={18} aria-hidden />{locating ? 'Finding you' : 'Use my location'}</Button>
      </div>
      <div>
        <Suspense fallback={<Skeleton className="h-52" />}>
          <MapView label="Delivery pin" className="h-52 rounded-2xl" pick={{ at, onPick: move }} />
        </Suspense>
        <p className="mt-1.5 text-sm text-muted">Tap the map or drag the pin to your gate.</p>
      </div>
      <Field label="Landmark or directions" placeholder="Blue gate opposite the pharmacy" value={directions} error={error} onChange={(e) => { setDirections(e.target.value); setError('') }} />
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Save as</legend>
        <div className="flex gap-2">
          {['Home', 'Work', 'Other'].map((l) => (
            <button key={l} type="button" aria-pressed={label === l} onClick={() => setLabel(l)} className={cx('h-10 rounded-full border-[1.5px] px-4 text-sm font-semibold', label === l ? 'border-ink bg-ink text-white' : 'border-line hover:border-cobalt')}>{l}</button>
          ))}
        </div>
      </fieldset>
      <div className="flex gap-2 pt-1">
        {onBack && <Button variant="outline" onClick={onBack}>Back</Button>}
        <Button type="submit" className="flex-1">Save address</Button>
      </div>
    </form>
  )
}
