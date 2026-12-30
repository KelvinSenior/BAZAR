import { formats } from '@/data/formats'
import { ingredients } from '@/data/ingredients'
import { kitchenById } from '@/data/kitchens'
import type { Allergen, Diet, FormatGroup, Recipe } from '@/types'

export const LARGE = 1.35

export const groupOf = (r: Pick<Recipe, 'format'>, id: string): FormatGroup | undefined =>
  formats[r.format].groups.find((g) => g.options.includes(id))

export const countIn = (r: Pick<Recipe, 'picks'>, g: FormatGroup) => r.picks.filter((p) => g.options.includes(p)).length

/** Groups still short of their minimum. */
export const missing = (r: Recipe) => formats[r.format].groups.filter((g) => countIn(r, g) < g.min)

export type AddResult = { ok: true; picks: string[] } | { ok: false; reason: string }

/** Adds an ingredient. A single-choice group swaps; a full group refuses. */
export function addPick(r: Recipe, id: string): AddResult {
  const g = groupOf(r, id)
  if (!g) return { ok: false, reason: `${ingredients[id].name} does not go in a ${formats[r.format].noun}` }
  if (g.max === 1) {
    const at = r.picks.findIndex((p) => g.options.includes(p))
    // Bases always sit first so the drawing and the ticket start from the bottom.
    if (at < 0) return { ok: true, picks: g.min ? [id, ...r.picks] : [...r.picks, id] }
    return { ok: true, picks: r.picks.map((p, i) => (i === at ? id : p)) }
  }
  if (countIn(r, g) >= g.max) return { ok: false, reason: `${g.label} is full: ${g.max} is the most` }
  if (r.picks.filter((p) => p === id).length >= 2) return { ok: false, reason: `Two portions of ${ingredients[id].name.toLowerCase()} is the most` }
  return { ok: true, picks: [...r.picks, id] }
}

export function studioPrice(r: Recipe) {
  const sum = r.picks.reduce((n, p) => n + ingredients[p].price, formats[r.format].basePrice)
  // Round to the nearest 50 pesewas so prices are payable in cash.
  return r.size === 'large' ? Math.round((sum * LARGE) / 50) * 50 : sum
}

export function nutrition(r: Pick<Recipe, 'picks' | 'size'>) {
  const m = r.size === 'large' ? LARGE : 1
  const sum = (k: 'kcal' | 'protein') => Math.round(r.picks.reduce((n, p) => n + ingredients[p][k], 0) * m)
  return { kcal: sum('kcal'), protein: sum('protein') }
}

export const allergensIn = (picks: string[]): Allergen[] => [...new Set(picks.flatMap((p) => ingredients[p].allergens))]

const strictness: Diet[] = ['vegan', 'vegetarian', 'fish', 'meat']
/** The least strict ingredient decides what the whole dish is. */
export const dietOf = (picks: string[]): Diet =>
  strictness[Math.max(0, ...picks.map((p) => strictness.indexOf(ingredients[p].diet)))]
export const suits = (picks: string[], diet: Diet | 'any') =>
  diet === 'any' || strictness.indexOf(dietOf(picks)) <= strictness.indexOf(diet)

/** A plain name for an untitled dish: "Waakye bowl with boiled egg". */
export function suggestName(r: Pick<Recipe, 'format' | 'picks'>) {
  const named = r.picks.map((p) => ingredients[p])
  const lead = named.find((i) => i.role === 'main')
  const base = named.find((i) => i.role === 'base')
  if (r.format === 'bowl') {
    const start = base ? `${base.name.replace(' rice', '')} bowl` : 'Rice bowl'
    return lead ? `${start} with ${lead.name.toLowerCase()}` : start
  }
  const { name } = formats[r.format]
  return lead ? `${lead.name} ${name.toLowerCase()}` : `House ${name.toLowerCase()}`
}

/** Collapses doubles for display: ["Boiled egg ×2", "Shito"]. */
export function pickLabels(picks: string[]) {
  const counts = new Map<string, number>()
  for (const p of picks) counts.set(p, (counts.get(p) ?? 0) + 1)
  return [...counts].map(([id, n]) => ingredients[id].name + (n > 1 ? ` ×${n}` : ''))
}

/** Recipes travel in the link itself, so sharing needs no server. */
export function encodeRecipe(r: Recipe) {
  const json = JSON.stringify([r.format, r.kitchenId, r.size, r.picks, r.name])
  return btoa(String.fromCharCode(...new TextEncoder().encode(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Rebuilds a shared recipe pick by pick, so a tampered link cannot break the rules. */
export function decodeRecipe(code: string): Recipe | null {
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    const [format, kitchenId, size, picks, name] = JSON.parse(new TextDecoder().decode(bytes))
    if (!Object.hasOwn(formats, format) || !kitchenById[kitchenId]?.studio.includes(format) || !Array.isArray(picks)) return null
    const r: Recipe = { format, kitchenId, size: size === 'large' ? 'large' : 'regular', picks: [], name: String(name ?? '').slice(0, 48) }
    for (const p of picks.slice(0, 30)) {
      if (!Object.hasOwn(ingredients, p)) return null
      const added = addPick(r, p)
      if (added.ok) r.picks = added.picks
    }
    return r.picks.length ? r : null
  } catch {
    return null
  }
}
