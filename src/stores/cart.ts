import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { itemById } from '@/data/kitchens'
import { uid } from '@/lib/format'
import type { CartLine, NewLine } from '@/types'

interface Cart {
  kitchenId: string | null
  lines: CartLine[]
  /** Dishes from another kitchen, waiting for the customer to choose which basket to keep. */
  pending: { kitchenId: string; lines: NewLine[] } | null
  /** Returns false when the basket belongs to another kitchen. */
  add: (kitchenId: string, lines: NewLine[]) => boolean
  resolve: (replace: boolean) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
}

const signature = (l: NewLine | CartLine) =>
  JSON.stringify(l.kind === 'menu' ? [l.itemId, Object.entries(l.options).sort(), l.note] : [l.recipe, l.note])

function merge(existing: CartLine[], incoming: NewLine[]): CartLine[] {
  const lines = [...existing]
  for (const l of incoming) {
    const i = lines.findIndex((x) => signature(x) === signature(l))
    if (i >= 0) lines[i] = { ...lines[i], qty: Math.min(20, lines[i].qty + l.qty) }
    else lines.push({ ...l, id: uid() })
  }
  return lines
}

export const useCart = create<Cart>()(
  persist(
    (set, get) => ({
      kitchenId: null,
      lines: [],
      pending: null,
      add(kitchenId, lines) {
        const s = get()
        if (s.kitchenId && s.kitchenId !== kitchenId && s.lines.length) {
          set({ pending: { kitchenId, lines } })
          return false
        }
        set({ kitchenId, lines: merge(s.lines, lines) })
        return true
      },
      resolve(replace) {
        const { pending } = get()
        set(replace && pending ? { kitchenId: pending.kitchenId, lines: merge([], pending.lines), pending: null } : { pending: null })
      },
      setQty: (id, qty) =>
        set((s) => {
          const lines = qty < 1 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(20, qty) } : l))
          return { lines, kitchenId: lines.length ? s.kitchenId : null }
        }),
      clear: () => set({ kitchenId: null, lines: [], pending: null }),
    }),
    {
      name: 'bazar.cart.v1',
      partialize: (s) => ({ kitchenId: s.kitchenId, lines: s.lines }),
      // Drop dishes that have left the menu since the basket was saved.
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<Cart>
        const lines = (s.lines ?? []).filter((l) => l.kind === 'studio' || itemById.has(l.itemId))
        return { ...current, lines, kitchenId: lines.length ? (s.kitchenId ?? null) : null }
      },
    },
  ),
)

export const useCartCount = () => useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0))
