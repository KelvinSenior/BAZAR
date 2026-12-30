import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { formats } from '@/data/formats'
import { kitchens } from '@/data/kitchens'
import { uid } from '@/lib/format'
import type { FormatId, Recipe } from '@/types'

interface Studio {
  recipe: Recipe | null
  past: Recipe[]
  future: Recipe[]
  /** Loads a dish without adding it to the undo history. */
  open: (r: Recipe) => void
  start: (format: FormatId, kitchenId?: string) => void
  change: (patch: Partial<Recipe>) => void
  /** Renaming is not worth an undo step per keystroke. */
  rename: (name: string) => void
  undo: () => void
  redo: () => void
}

export const useStudio = create<Studio>()(
  persist(
    (set) => ({
      recipe: null,
      past: [],
      future: [],
      open: (recipe) => set({ recipe, past: [], future: [] }),
      start: (format, kitchenId) =>
        set({
          recipe: {
            format,
            kitchenId: kitchenId ?? kitchens.find((k) => k.studio.includes(format))!.id,
            size: 'regular',
            picks: [...formats[format].starter],
            name: '',
          },
          past: [],
          future: [],
        }),
      change: (patch) =>
        set((s) => (s.recipe ? { recipe: { ...s.recipe, ...patch }, past: [...s.past.slice(-39), s.recipe], future: [] } : s)),
      rename: (name) => set((s) => (s.recipe ? { recipe: { ...s.recipe, name } } : s)),
      undo: () =>
        set((s) => (s.past.length && s.recipe ? { recipe: s.past.at(-1)!, past: s.past.slice(0, -1), future: [s.recipe, ...s.future] } : s)),
      redo: () =>
        set((s) => (s.future.length && s.recipe ? { recipe: s.future[0], past: [...s.past, s.recipe], future: s.future.slice(1) } : s)),
    }),
    { name: 'bazar.studio.v1', partialize: (s) => ({ recipe: s.recipe }) },
  ),
)

interface Cookbook {
  dishes: { id: string; savedAt: number; recipe: Recipe }[]
  save: (r: Recipe) => void
  remove: (id: string) => void
  restore: (d: Cookbook['dishes'][number]) => void
}

export const useCookbook = create<Cookbook>()(
  persist(
    (set) => ({
      dishes: [],
      save: (recipe) => set((s) => ({ dishes: [{ id: uid(), savedAt: Date.now(), recipe }, ...s.dishes] })),
      remove: (id) => set((s) => ({ dishes: s.dishes.filter((d) => d.id !== id) })),
      restore: (d) => set((s) => ({ dishes: [d, ...s.dishes].sort((a, b) => b.savedAt - a.savedAt) })),
    }),
    { name: 'bazar.cookbook.v1' },
  ),
)
