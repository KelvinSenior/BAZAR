import type { Format, FormatId } from '@/types'

const list: Format[] = [
  {
    id: 'bowl', name: 'Rice bowl', noun: 'bowl', basePrice: 600,
    blurb: 'Jollof, waakye or plain rice with everything piled round it.',
    starter: ['waakye', 'egg', 'plantain', 'shito'],
    groups: [
      { id: 'base', label: 'Base', min: 1, max: 1, options: ['jollof', 'waakye', 'plain-rice', 'fried-rice'] },
      { id: 'protein', label: 'Protein', min: 0, max: 3, options: ['chicken', 'beef', 'tilapia', 'prawns', 'egg', 'tofu'] },
      { id: 'sides', label: 'Sides', min: 0, max: 4, options: ['plantain', 'beans-stew', 'macaroni', 'kontomire', 'avocado', 'slaw', 'tomato', 'cucumber'] },
      { id: 'sauce', label: 'Sauce', min: 0, max: 2, options: ['shito', 'tomato-stew', 'pepper-sauce', 'peanut-dressing'] },
      { id: 'finish', label: 'Finish', min: 0, max: 2, options: ['spring-onion', 'crispy-onion', 'sesame', 'chilli', 'groundnuts'] },
    ],
  },
  {
    id: 'burger', name: 'Burger', noun: 'burger', basePrice: 700,
    blurb: 'Stack it in any order. The kitchen follows your layers.',
    starter: ['sesame-bun', 'lettuce', 'beef-patty', 'cheddar', 'tomato'],
    groups: [
      { id: 'bun', label: 'Bun', min: 1, max: 1, options: ['sesame-bun', 'brioche-bun', 'wholewheat-bun'] },
      { id: 'patty', label: 'Patty', min: 1, max: 3, options: ['beef-patty', 'chicken', 'bean-patty'] },
      { id: 'cheese', label: 'Cheese', min: 0, max: 2, options: ['cheddar', 'mozzarella'] },
      { id: 'layers', label: 'Layers', min: 0, max: 6, options: ['lettuce', 'tomato', 'onion', 'cucumber', 'avocado', 'plantain', 'mushroom', 'egg', 'bacon'] },
      { id: 'sauce', label: 'Sauce', min: 0, max: 2, options: ['burger-sauce', 'shito', 'pepper-sauce', 'bbq-sauce'] },
    ],
  },
  {
    id: 'pizza', name: 'Pizza', noun: 'pizza', basePrice: 1500,
    blurb: 'Twelve inches, fired hot. Shito base if you dare.',
    starter: ['classic-dough', 'pizza-sauce', 'mozzarella', 'pepperoni', 'basil'],
    groups: [
      { id: 'dough', label: 'Dough', min: 1, max: 1, options: ['classic-dough', 'wholewheat-dough'] },
      { id: 'sauce', label: 'Sauce', min: 1, max: 1, options: ['pizza-sauce', 'shito-base'] },
      { id: 'cheese', label: 'Cheese', min: 0, max: 2, options: ['mozzarella', 'cheddar'] },
      { id: 'toppings', label: 'Toppings', min: 0, max: 6, options: ['pepperoni', 'beef', 'chicken', 'prawns', 'mushroom', 'peppers', 'onion', 'olives', 'sweetcorn', 'pineapple', 'tomato', 'plantain'] },
      { id: 'finish', label: 'Finish', min: 0, max: 2, options: ['basil', 'chilli', 'spring-onion'] },
    ],
  },
  {
    id: 'salad', name: 'Salad', noun: 'salad', basePrice: 600,
    blurb: 'Leaves first, then crunch, protein and a proper dressing.',
    starter: ['lettuce', 'spinach', 'avocado', 'tomato', 'citrus-dressing'],
    groups: [
      { id: 'greens', label: 'Greens', min: 1, max: 2, options: ['lettuce', 'spinach', 'slaw'] },
      { id: 'protein', label: 'Protein', min: 0, max: 2, options: ['chicken', 'egg', 'prawns', 'tofu', 'black-beans', 'tilapia'] },
      { id: 'veg', label: 'Crunch and veg', min: 0, max: 5, options: ['tomato', 'cucumber', 'carrot', 'onion', 'sweetcorn', 'avocado', 'peppers', 'pineapple'] },
      { id: 'dressing', label: 'Dressing', min: 0, max: 1, options: ['citrus-dressing', 'yoghurt-dressing', 'peanut-dressing'] },
      { id: 'finish', label: 'Finish', min: 0, max: 2, options: ['sesame', 'groundnuts', 'crispy-onion', 'basil'] },
    ],
  },
  {
    id: 'taco', name: 'Tacos', noun: 'tacos', basePrice: 600,
    blurb: 'Three to a box, folded round whatever you choose.',
    starter: ['corn-tortilla', 'beef', 'salsa', 'avocado', 'sour-cream'],
    groups: [
      { id: 'shell', label: 'Shell', min: 1, max: 1, options: ['corn-tortilla', 'flour-tortilla'] },
      { id: 'filling', label: 'Filling', min: 1, max: 2, options: ['beef', 'chicken', 'prawns', 'black-beans', 'tofu', 'plantain'] },
      { id: 'layers', label: 'Fresh layers', min: 0, max: 4, options: ['lettuce', 'salsa', 'onion', 'sweetcorn', 'avocado', 'cheddar', 'slaw', 'pineapple'] },
      { id: 'sauce', label: 'Sauce', min: 0, max: 2, options: ['sour-cream', 'pepper-sauce', 'shito'] },
      { id: 'finish', label: 'Finish', min: 0, max: 1, options: ['spring-onion', 'chilli', 'sesame'] },
    ],
  },
  {
    id: 'smoothie', name: 'Smoothie', noun: 'smoothie', basePrice: 500,
    blurb: 'Blend it by colour. The glass changes as you add fruit.',
    starter: ['yoghurt', 'mango', 'strawberry'],
    groups: [
      { id: 'liquid', label: 'Base', min: 1, max: 1, options: ['yoghurt', 'coconut-milk', 'orange-juice', 'sobolo'] },
      { id: 'fruit', label: 'Fruit', min: 1, max: 4, options: ['mango', 'banana', 'pineapple', 'strawberry', 'blueberry', 'pawpaw', 'watermelon'] },
      { id: 'boost', label: 'Boost', min: 0, max: 2, options: ['ginger', 'honey', 'oats', 'peanut-butter', 'spinach'] },
      { id: 'top', label: 'On top', min: 0, max: 2, options: ['coconut-flakes', 'granola'] },
    ],
  },
]

export const formats = Object.fromEntries(list.map((f) => [f.id, f])) as Record<FormatId, Format>
export const formatList = list
