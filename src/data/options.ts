import type { FormatId } from '@/types'
import { ingredients } from './ingredients'

export interface OptionGroup {
  id: string
  label: string
  /** single: pick exactly one, the first is the default. multi: pick any. */
  type: 'single' | 'multi'
  choices: { id: string; label: string; price: number }[]
}

const extras = (ids: string[]): OptionGroup => ({
  id: 'extras', label: 'Add extras', type: 'multi',
  choices: ids.map((id) => ({ id, label: ingredients[id].name, price: ingredients[id].price })),
})
const size = (regular: string, large: string, price: number): OptionGroup => ({
  id: 'size', label: 'Size', type: 'single',
  choices: [{ id: 'regular', label: regular, price: 0 }, { id: 'large', label: large, price }],
})
const pepper: OptionGroup = {
  id: 'pepper', label: 'Pepper', type: 'single',
  choices: [{ id: 'mild', label: 'Mild', price: 0 }, { id: 'medium', label: 'Medium', price: 0 }, { id: 'hot', label: 'Hot', price: 0 }],
}

/** Every menu item takes the options of its format. */
export const optionsByFormat: Record<FormatId, OptionGroup[]> = {
  bowl: [size('Regular', 'Large', 1500), pepper, extras(['egg', 'plantain', 'avocado', 'chicken'])],
  burger: [extras(['beef-patty', 'cheddar', 'bacon', 'egg', 'avocado'])],
  pizza: [size('12 inch', '16 inch', 3500), extras(['mozzarella', 'pepperoni', 'mushroom', 'chilli'])],
  salad: [size('Regular', 'Large', 1500), extras(['chicken', 'egg', 'avocado'])],
  taco: [pepper, extras(['avocado', 'salsa', 'sour-cream'])],
  smoothie: [size('Half litre', '750 ml', 900), extras(['ginger', 'honey', 'oats'])],
}
