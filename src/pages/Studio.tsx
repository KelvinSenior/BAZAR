import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, MouseSensor, pointerWithin, TouchSensor, useDraggable, useDroppable, useSensor, useSensors,
  type CollisionDetection, type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BookmarkPlus, Check, Dices, GripVertical, Redo2, Share2, Trash2, Undo2, Volume2, VolumeX, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Navigate } from 'react-router'
import { DishArt, IngredientArt } from '@/art/DishArt'
import { kitchenStatus } from '@/components/KitchenCard'
import { Button, IconButton, Note, Segmented, useTitle } from '@/components/ui'
import { currentBrief } from '@/data/briefs'
import { formats } from '@/data/formats'
import { ingredients } from '@/data/ingredients'
import { kitchenById, kitchens } from '@/data/kitchens'
import { cx, money } from '@/lib/format'
import { addPick, allergensIn, countIn, dietOf, groupOf, missing, nutrition, studioPrice, suggestName, suits } from '@/lib/recipe'
import { shareDish } from '@/lib/share'
import { play } from '@/lib/sound'
import { useKitchenStates, useNow } from '@/services/hooks'
import { useCart } from '@/stores/cart'
import { useAddress, useProfile } from '@/stores/profile'
import { useCookbook, useStudio } from '@/stores/studio'
import { toast, useUi } from '@/stores/ui'
import type { Recipe } from '@/types'

const pinned = (r: Recipe, id: string) => { const g = groupOf(r, id); return g?.min === 1 && g.max === 1 }

// Tray items must land on the plate itself; ticket rows only sort among themselves.
const collide: CollisionDetection = (args) => {
  const row = String(args.active.id).startsWith('row:')
  const droppableContainers = args.droppableContainers.filter((c) => String(c.id).startsWith('row:') === row)
  return row ? closestCenter({ ...args, droppableContainers }) : pointerWithin({ ...args, droppableContainers })
}

export default function Studio() {
  useTitle('Studio')
  const recipe = useStudio((s) => s.recipe)
  return recipe ? <Builder recipe={recipe} /> : <Navigate to="/studio" replace />
}

function Builder({ recipe: r }: { recipe: Recipe }) {
  const { change, rename, undo, redo, past, future } = useStudio()
  const states = useKitchenStates()
  const { diet, avoid, sound, set: setProfile } = useProfile()
  const save = useCookbook((s) => s.save)
  const addToCart = useCart((s) => s.add)
  const address = useAddress()
  const now = useNow()
  const format = formats[r.format]
  const [groupId, setGroupId] = useState(format.groups[0].id)
  const [dragging, setDragging] = useState<string | null>(null)
  const group = format.groups.find((g) => g.id === groupId) ?? format.groups[0]
  const soldOut = states?.[r.kitchenId]?.soldOut ?? []
  const unavailable = [...new Set(r.picks.filter((p) => soldOut.includes(p)))]
  const short = missing(r)
  const facts = nutrition(r)
  const price = studioPrice(r)
  const brief = currentBrief()
  const allergens = allergensIn(r.picks)
  const clash = allergens.filter((a) => avoid.includes(a))
  const name = r.name.trim() || suggestName(r)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function add(id: string) {
    const result = addPick(r, id)
    if (!result.ok) return toast(result.reason)
    if (result.picks.join() === r.picks.join()) return
    change({ picks: result.picks })
    play('drop')
  }
  function remove(index: number) {
    change({ picks: r.picks.filter((_, i) => i !== index) })
    play('remove')
  }

  // Rows carry a stable id even when the same ingredient appears twice.
  const rows = useMemo(() => {
    const seen: Record<string, number> = {}
    const all = r.picks.map((id, index) => ({ id, index, key: `row:${id}:${(seen[id] = (seen[id] ?? 0) + 1)}`, fixed: pinned(r, id) }))
    // A burger ticket reads top to bottom, the same way the stack looks.
    return r.format === 'burger' ? all.reverse() : all
  }, [r])
  const movable = rows.filter((x) => !x.fixed)

  function onDragEnd({ active, over }: DragEndEvent) {
    setDragging(null)
    const id = String(active.id)
    if (!over) return
    if (!id.startsWith('row:')) return add(id)
    const from = movable.findIndex((x) => x.key === id)
    const to = movable.findIndex((x) => x.key === over.id)
    if (from === to || from < 0 || to < 0) return
    const sorted = arrayMove(movable, from, to).map((x) => x.id)
    change({ picks: [...r.picks.filter((p) => pinned(r, p)), ...(r.format === 'burger' ? sorted.reverse() : sorted)] })
    play('drop')
  }

  function surprise() {
    let next: Recipe = { ...r, picks: [] }
    for (const g of format.groups) {
      const pool = g.options.filter((o) => !soldOut.includes(o) && suits([o], diet) && !ingredients[o].allergens.some((a) => avoid.includes(a)))
      const count = Math.max(g.min, Math.min(g.max, 3, Math.floor(Math.random() * (g.max + 1))))
      for (const id of pool.sort(() => Math.random() - 0.5).slice(0, count)) {
        const result = addPick(next, id)
        if (result.ok) next = { ...next, picks: result.picks }
      }
    }
    change({ picks: next.picks, name: '' })
    play('drop')
  }

  function order() {
    if (short.length) {
      setGroupId(short[0].id)
      return toast(`Choose a ${short[0].label.toLowerCase()} first`)
    }
    if (addToCart(r.kitchenId, [{ kind: 'studio', recipe: { ...r, name }, qty: 1, note: '' }])) {
      toast(`${name} is in your basket`, 'info', { label: 'View', run: () => useUi.getState().set({ cartOpen: true }) })
    }
  }
  const blocked = unavailable.length > 0

  return (
    <DndContext sensors={sensors} collisionDetection={collide} onDragStart={(e) => setDragging(String(e.active.id))} onDragEnd={onDragEnd} onDragCancel={() => setDragging(null)}>
      <h1 className="sr-only">Build a {format.noun}</h1>
      <div className="mx-auto grid max-w-[1500px] grid-cols-[minmax(0,1fr)] pb-20 md:pb-0 lg:h-[calc(100dvh-4rem)] lg:min-h-[640px] lg:grid-cols-[340px_minmax(0,1fr)_350px]">
        {/* Plate */}
        <section aria-label="Your plate" className="flex flex-col bg-cobalt-soft lg:order-2">
          <div className="flex items-center gap-0.5 px-3 pt-3">
            <IconButton label="Undo" disabled={!past.length} onClick={undo}><Undo2 size={20} /></IconButton>
            <IconButton label="Redo" disabled={!future.length} onClick={redo}><Redo2 size={20} /></IconButton>
            <IconButton label="Clear the plate" disabled={!r.picks.length} onClick={() => { change({ picks: [] }); play('remove') }}><Trash2 size={19} /></IconButton>
            <IconButton label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => setProfile({ sound: !sound })}>{sound ? <Volume2 size={20} /> : <VolumeX size={20} />}</IconButton>
            <Button variant="outline" size="sm" className="ml-auto" onClick={surprise}><Dices size={17} aria-hidden />Surprise me</Button>
          </div>
          <Plate over={Boolean(dragging && !dragging.startsWith('row:'))}>
            <DishArt live format={r.format} picks={r.picks} className="mx-auto aspect-square w-[min(66vw,34dvh)] lg:h-full lg:max-h-[min(56dvh,560px)] lg:w-full" title={`${name}, as it will be made`} />
            {!r.picks.length && <p className="pointer-events-none absolute inset-0 m-auto h-fit max-w-44 text-center font-semibold text-muted">Tap an ingredient, or drag it here</p>}
          </Plate>
          <dl className="flex justify-center gap-x-8 gap-y-1 px-4 pb-4 text-center">
            {[[`${facts.kcal}`, 'kcal'], [`${facts.protein} g`, 'protein'], [{ vegan: 'Plant based', vegetarian: 'Vegetarian', fish: 'Fish', meat: 'Meat' }[dietOf(r.picks)], 'diet']].map(([v, k]) => (
              <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-muted">{k}</dt><dd className="text-lg font-bold tabular-nums">{v}</dd></div>
            ))}
          </dl>
        </section>

        {/* Tray */}
        <section aria-label="Ingredients" className="flex min-h-0 flex-col border-line bg-card lg:order-1 lg:border-r">
          <div className="no-bar flex gap-1.5 overflow-x-auto border-b border-line p-3 lg:flex-wrap" role="tablist" aria-label="Ingredient groups">
            {format.groups.map((g) => {
              const n = countIn(r, g)
              return (
                <button key={g.id} type="button" role="tab" id={`tab-${g.id}`} aria-controls="tray" aria-selected={g.id === group.id} onClick={() => setGroupId(g.id)} className={cx('inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-colors', g.id === group.id ? 'bg-ink text-white' : 'bg-ground hover:bg-cobalt-soft')}>
                  {g.label}<span className={cx('tabular-nums', n < g.min ? 'text-pepper' : g.id === group.id ? 'text-sun' : 'text-muted')}>{n}/{g.max}</span>
                </button>
              )
            })}
          </div>
          <p className="px-4 pt-3 text-sm text-muted">{group.min === group.max ? `Choose ${group.min}` : group.min ? `Choose ${group.min} to ${group.max}` : `Up to ${group.max}`}{group.max > 1 && '. Tap twice for a double portion.'}</p>
          <div id="tray" role="tabpanel" aria-labelledby={`tab-${group.id}`} className="grid min-h-0 grid-cols-3 content-start gap-2 p-3 sm:grid-cols-5 lg:flex-1 lg:grid-cols-2 lg:overflow-y-auto xl:grid-cols-3">
            {group.options.map((id) => <Tile key={id} id={id} stacked={r.format === 'burger'} count={r.picks.filter((p) => p === id).length} soldOut={soldOut.includes(id)} warn={ingredients[id].allergens.some((a) => avoid.includes(a)) ? 'Avoid' : !suits([id], diet) ? 'Off diet' : null} onAdd={() => add(id)} />)}
          </div>
        </section>

        {/* Ticket */}
        <section aria-label="Your ticket" className="flex min-h-0 flex-col border-line bg-card lg:order-3 lg:border-l">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
            <div>
              <label htmlFor="dish" className="mb-1.5 block text-sm font-semibold">Name your dish</label>
              <input id="dish" className="field font-semibold" maxLength={48} placeholder={suggestName(r)} value={r.name} onChange={(e) => rename(e.target.value)} />
            </div>
            <div>
              <label htmlFor="cook" className="mb-1.5 block text-sm font-semibold">Cooked by</label>
              <select id="cook" className="field" value={r.kitchenId} onChange={(e) => change({ kitchenId: e.target.value })}>
                {kitchens.filter((k) => k.studio.includes(r.format)).map((k) => {
                  const s = kitchenStatus(k, states?.[k.id], address, now)
                  return <option key={k.id} value={k.id}>{k.name} ({!s.reach ? 'pickup only' : s.paused ? 'paused' : s.open && s.eta ? `${s.eta} min` : s.label})</option>
                })}
              </select>
            </div>
            <Segmented label="Size" value={r.size} onChange={(size) => change({ size })} options={[{ value: 'regular', label: 'Regular' }, { value: 'large', label: 'Large' }]} />

            <div>
              <h2 className="text-sm font-semibold">{r.format === 'burger' ? 'The stack, top to bottom' : 'What goes in'}</h2>
              {rows.length ? (
                <SortableContext items={movable.map((x) => x.key)} strategy={verticalListSortingStrategy}>
                  <ol className="mt-1.5 divide-y divide-line border-y border-line">
                    {rows.map((x) => <Row key={x.key} row={x} stacked={r.format === 'burger'} out={soldOut.includes(x.id)} onRemove={() => remove(x.index)} />)}
                  </ol>
                </SortableContext>
              ) : <p className="mt-2 text-muted">Nothing yet. Start with a {format.groups[0].label.toLowerCase()}.</p>}
              {movable.length > 1 && <p className="mt-2 text-sm text-muted">Drag a handle to change the build order.</p>}
            </div>

            {clash.length > 0 && <Note tone="bad"><b>Contains {clash.join(' and ')}</b>, which you asked to avoid.</Note>}
            {blocked && <Note tone="warn">{kitchenById[r.kitchenId].name} has run out of {unavailable.map((p) => ingredients[p].name.toLowerCase()).join(' and ')}. Swap it, or choose another kitchen.</Note>}
            {brief.format === r.format && (
              brief.met(r) ? <Note tone="good"><span className="flex items-center gap-2 font-semibold"><Check size={18} aria-hidden />Brief met. This earns an extra stamp.</span></Note>
                : <Note><b>This week’s brief:</b> {brief.rule}</Note>
            )}
            <p className="text-sm text-muted">{allergens.length ? `Contains ${allergens.join(', ')}. ` : ''}Nutrition figures are estimates.</p>
            <div className="flex gap-2">
              <Button variant="quiet" size="sm" className="flex-1" disabled={!r.picks.length} onClick={() => { save({ ...r, name }); toast(`${name} is in your cookbook`) }}><BookmarkPlus size={17} aria-hidden />Save</Button>
              <Button variant="quiet" size="sm" className="flex-1" disabled={!r.picks.length} onClick={() => void shareDish({ ...r, name })}><Share2 size={17} aria-hidden />Share</Button>
            </div>
          </div>
          <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 border-t border-line bg-card p-3 md:bottom-0 lg:static lg:p-4">
            <Button size="lg" className="w-full justify-between!" disabled={blocked || !r.picks.length} onClick={order}><span>Add to basket</span><span className="tabular-nums">{money(price)}</span></Button>
          </div>
        </section>
      </div>
      <DragOverlay dropAnimation={null}>
        {dragging && !dragging.startsWith('row:') && <IngredientArt id={dragging} stacked={r.format === 'burger'} className="w-28 cursor-grabbing drop-shadow-xl" />}
      </DragOverlay>
    </DndContext>
  )
}

function Plate({ over, children }: { over: boolean; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'plate' })
  return (
    <div ref={setNodeRef} className="relative m-3 grid min-h-0 flex-1 place-items-center">
      <div className={cx('absolute inset-0 rounded-3xl border-2 border-dashed transition-colors', isOver ? 'border-cobalt bg-white/70' : over ? 'border-cobalt/40' : 'border-transparent')} />
      <div className={cx('relative grid h-full w-full place-items-center transition-transform', isOver && 'scale-[1.02]')}>{children}</div>
    </div>
  )
}

function Tile({ id, stacked, count, soldOut, warn, onAdd }: { id: string; stacked: boolean; count: number; soldOut: boolean; warn: 'Avoid' | 'Off diet' | null; onAdd: () => void }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id, disabled: soldOut })
  const ing = ingredients[id]
  return (
    <button
      ref={setNodeRef} type="button" disabled={soldOut} onClick={onAdd} {...listeners}
      aria-label={`Add ${ing.name}, ${money(ing.price)}${count ? `, ${count} added` : ''}${soldOut ? ', sold out' : ''}${warn === 'Avoid' ? ', contains something you avoid' : warn ? ', outside your diet' : ''}`}
      className={cx('relative flex touch-manipulation flex-col items-center rounded-2xl border-[1.5px] bg-[#eef2fb] p-2 text-center transition-colors select-none', count ? 'border-cobalt' : 'border-transparent hover:border-[#b9c4e6]', (soldOut || isDragging) && 'opacity-45')}
    >
      <IngredientArt id={id} stacked={stacked} className="pointer-events-none h-16 w-full" />
      <span className="mt-1 text-sm leading-tight font-semibold">{ing.name}</span>
      <span className="mt-0.5 text-[.8125rem] text-muted tabular-nums">{soldOut ? 'Sold out' : money(ing.price)}</span>
      {count > 0 && <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-cobalt text-xs font-bold text-white">{count}</span>}
      {warn && <span className={cx('absolute top-1.5 left-1.5 rounded-full px-1.5 py-0.5 text-[.6875rem] font-bold text-white', warn === 'Avoid' ? 'bg-pepper' : 'bg-muted')}>{warn}</span>}
    </button>
  )
}

function Row({ row, stacked, out, onRemove }: { row: { id: string; key: string; fixed: boolean }; stacked: boolean; out: boolean; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: row.key, disabled: row.fixed })
  const ing = ingredients[row.id]
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cx('relative flex items-center gap-2 bg-card py-1', isDragging && 'z-10 shadow-lift')}>
      {row.fixed ? <span className="w-9" /> : (
        <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Move ${ing.name}`} className="grid h-10 w-9 cursor-grab touch-none place-items-center text-muted hover:text-ink"><GripVertical size={18} /></button>
      )}
      <IngredientArt id={row.id} stacked={stacked} className="size-9 shrink-0" />
      <span className={cx('min-w-0 flex-1 leading-tight', out && 'text-pepper line-through')}>{ing.name}</span>
      <span className="text-sm text-muted tabular-nums">{money(ing.price)}</span>
      <IconButton label={`Remove ${ing.name}`} className="size-9" onClick={onRemove}><X size={17} /></IconButton>
    </li>
  )
}
