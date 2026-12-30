import { useState } from 'react'
import { DishArt } from '@/art/DishArt'
import { ingredients } from '@/data/ingredients'
import { optionsByFormat } from '@/data/options'
import { money } from '@/lib/format'
import { describeLine } from '@/lib/pricing'
import { allergensIn } from '@/lib/recipe'
import { useCart } from '@/stores/cart'
import { useProfile } from '@/stores/profile'
import { toast, useUi } from '@/stores/ui'
import type { Kitchen, MenuItem } from '@/types'
import { Button, Choice, Dialog, Note, Stepper } from './ui'

export function ItemDialog({ item, kitchen, soldOut, onClose }: { item: MenuItem; kitchen: Kitchen; soldOut: string[]; onClose: () => void }) {
  const groups = optionsByFormat[item.art.format]
  const [options, setOptions] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(groups.map((g) => [g.id, g.type === 'single' ? [g.choices[0].id] : []])),
  )
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const add = useCart((s) => s.add)
  const avoid = useProfile((s) => s.avoid)
  const line = { kind: 'menu' as const, itemId: item.id, options, qty, note: note.trim() }
  const total = describeLine({ ...line, id: '' }).total
  const art = [...item.art.picks, ...(options.extras ?? [])]
  const allergens = allergensIn(art)
  const clash = allergens.filter((a) => avoid.includes(a))

  function submit() {
    if (add(kitchen.id, [line])) toast(`${item.name} is in your basket`, 'info', { label: 'View', run: () => useUi.getState().set({ cartOpen: true }) })
    onClose()
  }
  const toggle = (g: string, id: string, single: boolean) =>
    setOptions((o) => ({ ...o, [g]: single ? [id] : o[g].includes(id) ? o[g].filter((x) => x !== id) : [...o[g], id] }))

  return (
    <Dialog
      open wide onClose={onClose} title={item.name} description={item.description}
      footer={<div className="flex items-center gap-3"><Stepper value={qty} min={1} onChange={setQty} label={item.name} /><Button size="lg" className="flex-1 justify-between! px-4! text-base! whitespace-nowrap sm:px-6! sm:text-lg!" onClick={submit}><span>Add to basket</span><span className="tabular-nums">{money(total)}</span></Button></div>}
    >
      <div className="grid gap-6 sm:grid-cols-[260px_1fr]">
        <div>
          <DishArt live format={item.art.format} picks={art} className="mx-auto w-52 sm:sticky sm:top-0 sm:w-full" title={`Drawing of ${item.name}`} />
        </div>
        <div className="space-y-6">
          {clash.length > 0 && <Note tone="bad"><b>Contains {clash.join(' and ')}</b>, which you asked to avoid.</Note>}
          {groups.map((g) => (
            <fieldset key={g.id}>
              <legend className="mb-2 font-semibold">{g.label}</legend>
              <div className="space-y-2">
                {g.choices.map((c) => {
                  const out = g.type === 'multi' && soldOut.includes(c.id)
                  return (
                    <Choice key={c.id} type={g.type === 'single' ? 'radio' : 'checkbox'} name={g.id} disabled={out} checked={options[g.id].includes(c.id)} onChange={() => toggle(g.id, c.id, g.type === 'single')} aside={out ? 'Sold out' : c.price ? `+ ${money(c.price)}` : undefined}>{c.label}</Choice>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <div>
            <label htmlFor="note" className="mb-1.5 block font-semibold">Note for the kitchen</label>
            <textarea id="note" className="field" rows={2} maxLength={140} placeholder="Sauce on the side, please" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <p className="text-sm text-muted">
            Made with {item.art.picks.map((p) => ingredients[p].name.toLowerCase()).filter((p, i, a) => a.indexOf(p) === i).join(', ')}. {allergens.length ? `Contains ${allergens.join(', ')}.` : 'No listed allergens.'} If you have a severe allergy, call the kitchen before ordering.
          </p>
        </div>
      </div>
    </Dialog>
  )
}
