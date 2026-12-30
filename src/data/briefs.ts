import type { Recipe } from '@/types'
import { ingredients } from './ingredients'
import { nutrition } from '@/lib/recipe'

/** A weekly challenge for the Studio. Ordering a dish that meets it earns an extra stamp. */
export interface Brief {
  id: string
  title: string
  rule: string
  format: Recipe['format']
  met: (r: Recipe) => boolean
}

const has = (r: Recipe, id: string) => r.picks.includes(id)

export const briefs: Brief[] = [
  { id: 'light-lift', title: 'Light but serious', rule: 'A salad with 25 g of protein, under 450 kcal.', format: 'salad',
    met: (r) => r.format === 'salad' && nutrition(r).protein >= 25 && nutrition(r).kcal < 450 },
  { id: 'plant-pot', title: 'No meat, no fish', rule: 'A plant-based rice bowl with at least five ingredients.', format: 'bowl',
    met: (r) => r.format === 'bowl' && new Set(r.picks).size >= 5 && r.picks.every((p) => ingredients[p].diet === 'vegan') },
  { id: 'local-stack', title: 'A burger from here', rule: 'A burger with fried plantain and shito in the stack.', format: 'burger',
    met: (r) => r.format === 'burger' && has(r, 'plantain') && has(r, 'shito') },
  { id: 'sweet-heat', title: 'Sweet and hot', rule: 'A pizza with pineapple and fresh chilli.', format: 'pizza',
    met: (r) => r.format === 'pizza' && has(r, 'pineapple') && has(r, 'chilli') },
]

export const currentBrief = (now = Date.now()) => briefs[Math.floor(now / (7 * 864e5)) % briefs.length]
