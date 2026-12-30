import type { Allergen, Diet, Ingredient, Look, SideLook } from '@/types'

type Row = [
  id: string, name: string, price: number, kcal: number, protein: number, diet: Diet,
  allergens: Allergen[], role: Ingredient['role'], look: Look, side?: SideLook,
]

// Price is per portion in pesewas. Nutrition is an estimate per portion.
const rows: Row[] = [
  // Bases
  ['jollof', 'Jollof rice', 1800, 340, 7, 'vegan', [], 'base', { k: 'grain', c: ['#e2612a', '#c9481c', '#f58a45'] }],
  ['waakye', 'Waakye', 1600, 330, 11, 'vegan', [], 'base', { k: 'grain', c: ['#8d4a38', '#6d3228', '#b06a50'] }],
  ['plain-rice', 'Plain rice', 1200, 290, 6, 'vegan', [], 'base', { k: 'grain', c: ['#f4efe2', '#ded6c2', '#ffffff'] }],
  ['fried-rice', 'Fried rice', 1900, 370, 8, 'vegetarian', ['egg', 'soy'], 'base', { k: 'grain', c: ['#e9c25a', '#d19f35', '#f6dc8c'] }],
  ['banku', 'Banku', 1200, 310, 6, 'vegan', [], 'base', { k: 'mound', c: ['#f0e6cf', '#d5c5a2'] }],
  ['fufu', 'Fufu', 1400, 330, 4, 'vegan', [], 'base', { k: 'mound', c: ['#f3dfa0', '#d8bd70'] }],
  ['light-soup', 'Light soup', 1500, 120, 5, 'vegan', [], 'base', { k: 'liquid', c: ['#d9501f', '#f08a45'] }],
  ['groundnut-soup', 'Groundnut soup', 1700, 260, 10, 'vegan', ['peanut'], 'base', { k: 'liquid', c: ['#b9702f', '#d99a55'] }],

  // Mains
  ['chicken', 'Grilled chicken', 2500, 240, 32, 'meat', [], 'main', { k: 'chunk', c: ['#d98a3d', '#a85a1f', '#f1b468'], r: 21, grill: true }, { k: 'patty', h: 30, c: ['#d98a3d', '#a85a1f', '#f1b468'] }],
  ['beef', 'Suya beef', 2800, 270, 28, 'meat', ['peanut'], 'main', { k: 'chunk', c: ['#87432a', '#5b2717', '#b1684a'], r: 18, grill: true }],
  ['goat', 'Tender goat', 3200, 280, 27, 'meat', [], 'main', { k: 'chunk', c: ['#7a4128', '#4f2415', '#a4643f'], r: 20 }],
  ['tilapia', 'Grilled tilapia', 4500, 230, 34, 'fish', ['fish'], 'main', { k: 'fish', c: ['#b98a5a', '#7d5430', '#e2bd8c'] }],
  ['prawns', 'Pepper prawns', 3800, 150, 24, 'fish', ['shellfish'], 'main', { k: 'prawn', c: ['#f4845a', '#d4552d', '#ffb393'] }],
  ['egg', 'Boiled egg', 500, 78, 6, 'vegetarian', ['egg'], 'main', { k: 'round', c: ['#ffffff', '#dfe3ea', '#f9b320'], r: 22, detail: 'yolk' }, { k: 'egg', h: 16, c: ['#ffffff', '#dfe3ea', '#f9b320'] }],
  ['tofu', 'Crisp tofu', 1800, 160, 15, 'vegan', ['soy'], 'main', { k: 'chunk', c: ['#ecc886', '#c89749', '#fae3b4'], r: 17 }],
  ['black-beans', 'Black beans', 900, 130, 8, 'vegan', [], 'main', { k: 'dot', c: ['#3a2430', '#5e4250'], r: 6.5 }],

  // Sides and vegetables
  ['plantain', 'Fried plantain', 1000, 180, 1, 'vegan', [], 'side', { k: 'round', c: ['#f2a92c', '#b8651a', '#ffcf6b'], r: 19, detail: 'char' }, { k: 'slab', h: 14, c: ['#f2a92c', '#b8651a', '#ffcf6b'] }],
  ['beans-stew', 'Beans stew', 900, 190, 10, 'vegan', [], 'side', { k: 'dot', c: ['#a5422a', '#cf6f4c'], r: 7.5 }],
  ['macaroni', 'Talia', 600, 160, 5, 'vegan', ['gluten'], 'side', { k: 'strip', c: ['#f4d88b', '#e3bb5c'], len: 44, w: 4.5 }],
  ['kontomire', 'Palava sauce', 1400, 170, 6, 'fish', ['fish'], 'side', { k: 'leaf', c: ['#3f7a34', '#2a5923', '#5f9d4d'], r: 15 }],
  ['avocado', 'Avocado', 1200, 120, 1, 'vegan', [], 'side', { k: 'avocado', c: ['#c3d86a', '#6d9a36', '#e6efab'] }, { k: 'slab', h: 11, c: ['#b9d263', '#6d9a36', '#e6efab'] }],
  ['slaw', 'Cabbage slaw', 700, 60, 1, 'vegetarian', ['egg'], 'side', { k: 'strip', c: ['#dff0c2', '#a87bc4', '#f0935a'], len: 22, w: 4 }],
  ['lettuce', 'Lettuce', 400, 8, 1, 'vegan', [], 'side', { k: 'leaf', c: ['#86c44c', '#5a9a2d', '#b2dd80'], r: 25 }, { k: 'wavy', h: 13, c: ['#86c44c', '#5a9a2d', '#b2dd80'] }],
  ['spinach', 'Baby spinach', 600, 12, 2, 'vegan', [], 'side', { k: 'leaf', c: ['#4c9440', '#2f6d29', '#74b765'], r: 18 }],
  ['tomato', 'Tomato', 400, 14, 1, 'vegan', [], 'side', { k: 'round', c: ['#ee4a34', '#c22d1d', '#ff9076'], r: 19, detail: 'seeds' }, { k: 'slab', h: 13, c: ['#ee4a34', '#c22d1d', '#ff8d78'] }],
  ['cucumber', 'Cucumber', 400, 8, 0, 'vegan', [], 'side', { k: 'round', c: ['#d8efb0', '#4f9440', '#f0fadb'], r: 16, detail: 'seeds' }, { k: 'slab', h: 9, c: ['#bfe08c', '#4f9440', '#e4f5c4'] }],
  ['onion', 'Red onion', 300, 12, 0, 'vegan', [], 'side', { k: 'round', c: ['#f3dcec', '#a84a86', '#fff'], r: 15, detail: 'ring' }, { k: 'rings', h: 8, c: ['#f0d3e6', '#a84a86', '#ffffff'] }],
  ['carrot', 'Carrot', 300, 16, 0, 'vegan', [], 'side', { k: 'strip', c: ['#f58427', '#dc6413'], len: 20, w: 5 }],
  ['sweetcorn', 'Sweetcorn', 500, 60, 2, 'vegan', [], 'side', { k: 'dot', c: ['#ffd23c', '#f0ae14'], r: 6 }],
  ['peppers', 'Sweet peppers', 600, 14, 0, 'vegan', [], 'side', { k: 'strip', c: ['#e53a2c', '#f7b51f', '#55a03a'], len: 26, w: 7 }],
  ['mushroom', 'Mushroom', 900, 20, 2, 'vegan', [], 'side', { k: 'round', c: ['#e9d9c3', '#a98a68', '#c9ae8d'], r: 15, detail: 'ring' }, { k: 'slab', h: 11, c: ['#c9ab86', '#8d6b48', '#e5cfb2'] }],
  ['olives', 'Olives', 700, 45, 0, 'vegan', [], 'side', { k: 'round', c: ['#4b4460', '#2c273d', '#8c84a5'], r: 9, detail: 'ring' }],
  ['pineapple', 'Pineapple', 700, 40, 0, 'vegan', [], 'side', { k: 'chunk', c: ['#ffd84d', '#e5a81f', '#fff0a6'], r: 14 }],
  ['salsa', 'Tomato salsa', 500, 18, 1, 'vegan', [], 'side', { k: 'dot', c: ['#e8452f', '#fff1e6', '#5aa23f'], r: 7 }],

  // Buns, doughs, shells
  ['sesame-bun', 'Sesame bun', 900, 210, 7, 'vegan', ['gluten', 'sesame'], 'base', { k: 'round', c: ['#e8a24c', '#b86f22', '#ffd193'], r: 30 }, { k: 'bun', h: 0, c: ['#e8a24c', '#b86f22', '#ffd193'] }],
  ['brioche-bun', 'Brioche bun', 1200, 250, 7, 'vegetarian', ['gluten', 'dairy', 'egg'], 'base', { k: 'round', c: ['#cf7a2a', '#93480f', '#f3b067'], r: 30 }, { k: 'bun', h: 0, c: ['#cf7a2a', '#93480f', '#f3b067'] }],
  ['wholewheat-bun', 'Wholewheat bun', 1000, 190, 9, 'vegan', ['gluten'], 'base', { k: 'round', c: ['#a8733f', '#74481f', '#d3a470'], r: 30 }, { k: 'bun', h: 0, c: ['#a8733f', '#74481f', '#d3a470'] }],
  ['classic-dough', 'Hand-stretched dough', 1500, 520, 17, 'vegan', ['gluten'], 'base', { k: 'round', c: ['#efbd74', '#c17f33', '#fbe0ae'], r: 30 }],
  ['wholewheat-dough', 'Wholewheat dough', 1700, 480, 20, 'vegan', ['gluten'], 'base', { k: 'round', c: ['#c08a51', '#855427', '#e6bd8a'], r: 30 }],
  ['corn-tortilla', 'Corn tortillas', 900, 150, 4, 'vegan', [], 'base', { k: 'round', c: ['#f5c552', '#cf9124', '#ffe39b'], r: 30 }],
  ['flour-tortilla', 'Flour tortillas', 900, 190, 5, 'vegan', ['gluten'], 'base', { k: 'round', c: ['#f4e3c3', '#cdae7c', '#fff6e2'], r: 30 }],

  // Patties and cheese
  ['beef-patty', 'Beef patty', 2600, 290, 25, 'meat', [], 'main', { k: 'round', c: ['#7b4227', '#4c2413', '#a9673f'], r: 24, detail: 'speck' }, { k: 'patty', h: 28, c: ['#7b4227', '#4c2413', '#a9673f'] }],
  ['bean-patty', 'Black bean patty', 2000, 210, 13, 'vegan', [], 'main', { k: 'round', c: ['#5a3b34', '#37211d', '#8a5f52'], r: 24, detail: 'speck' }, { k: 'patty', h: 26, c: ['#5a3b34', '#37211d', '#a07465'] }],
  ['bacon', 'Beef bacon', 1400, 110, 8, 'meat', [], 'side', { k: 'strip', c: ['#a93527', '#e5a08a'], len: 34, w: 9 }, { k: 'bacon', h: 11, c: ['#a93527', '#e9a893', '#7c1f16'] }],
  ['cheddar', 'Cheddar', 800, 110, 7, 'vegetarian', ['dairy'], 'side', { k: 'strip', c: ['#ffb52b', '#ffd062'], len: 15, w: 5 }, { k: 'melt', h: 8, c: ['#ffb52b', '#e8920f', '#ffd883'] }],
  ['mozzarella', 'Mozzarella', 1100, 140, 10, 'vegetarian', ['dairy'], 'side', { k: 'round', c: ['#fff6dc', '#f0d99a', '#ffffff'], r: 27, detail: 'speck' }, { k: 'melt', h: 9, c: ['#fff1cc', '#e6cf95', '#ffffff'] }],
  ['pepperoni', 'Pepperoni', 1500, 150, 7, 'meat', [], 'side', { k: 'round', c: ['#c9372a', '#8f1f17', '#ea6a55'], r: 18, detail: 'speck' }],

  // Sauces
  ['shito', 'Shito', 500, 90, 2, 'fish', ['fish', 'shellfish'], 'sauce', { k: 'drizzle', c: ['#3b1a12', '#6d3421'] }, { k: 'sauce', h: 6, c: ['#3b1a12', '#6d3421'] }],
  ['tomato-stew', 'Tomato stew', 700, 110, 2, 'vegan', [], 'sauce', { k: 'drizzle', c: ['#c8351c', '#ea6c42'] }],
  ['pepper-sauce', 'Fresh pepper', 400, 20, 0, 'vegan', [], 'sauce', { k: 'drizzle', c: ['#e23a1c', '#ff8a55'] }, { k: 'sauce', h: 6, c: ['#e23a1c', '#ff8a55'] }],
  ['burger-sauce', 'House burger sauce', 400, 90, 0, 'vegetarian', ['egg'], 'sauce', { k: 'drizzle', c: ['#f0a070', '#ffc9a3'] }, { k: 'sauce', h: 6, c: ['#f09a66', '#ffc9a3'] }],
  ['bbq-sauce', 'Smoky BBQ', 400, 60, 0, 'vegan', [], 'sauce', { k: 'drizzle', c: ['#5e2312', '#93452a'] }, { k: 'sauce', h: 6, c: ['#5e2312', '#93452a'] }],
  ['pizza-sauce', 'Tomato pizza sauce', 700, 50, 1, 'vegan', [], 'sauce', { k: 'liquid', c: ['#cf3a1f', '#e96544'] }],
  ['shito-base', 'Shito pizza sauce', 900, 110, 2, 'fish', ['fish', 'shellfish'], 'sauce', { k: 'liquid', c: ['#5a2415', '#8a4128'] }],
  ['yoghurt-dressing', 'Yoghurt dressing', 500, 60, 2, 'vegetarian', ['dairy'], 'sauce', { k: 'drizzle', c: ['#fdfaf0', '#ffffff'] }, { k: 'sauce', h: 6, c: ['#f6f1df', '#ffffff'] }],
  ['citrus-dressing', 'Citrus dressing', 400, 45, 0, 'vegan', [], 'sauce', { k: 'drizzle', c: ['#f5c22e', '#ffe48a'] }],
  ['peanut-dressing', 'Groundnut dressing', 600, 120, 4, 'vegan', ['peanut'], 'sauce', { k: 'drizzle', c: ['#c17a35', '#e4a867'] }],
  ['sour-cream', 'Sour cream', 500, 70, 1, 'vegetarian', ['dairy'], 'sauce', { k: 'drizzle', c: ['#ffffff', '#ffffff'] }],

  // Finishes
  ['spring-onion', 'Spring onion', 200, 4, 0, 'vegan', [], 'finish', { k: 'dot', c: ['#6fb23f', '#c4e69a'], r: 4.5 }],
  ['sesame', 'Toasted sesame', 200, 40, 1, 'vegan', ['sesame'], 'finish', { k: 'dot', c: ['#fff0c9', '#e4c27d'], r: 3 }],
  ['crispy-onion', 'Crispy onion', 400, 60, 1, 'vegan', ['gluten'], 'finish', { k: 'strip', c: ['#c0762b', '#9a5517'], len: 12, w: 4 }],
  ['chilli', 'Fresh chilli', 200, 3, 0, 'vegan', [], 'finish', { k: 'round', c: ['#f0402c', '#b71f12', '#ffd9b0'], r: 7, detail: 'ring' }],
  ['basil', 'Basil', 300, 2, 0, 'vegan', [], 'finish', { k: 'leaf', c: ['#3f9445', '#226b2b', '#69b76b'], r: 13 }],
  ['groundnuts', 'Roasted groundnuts', 400, 90, 4, 'vegan', ['peanut'], 'finish', { k: 'dot', c: ['#d59a56', '#b27534'], r: 5 }],

  // Smoothies and drinks
  ['yoghurt', 'Natural yoghurt', 1200, 120, 8, 'vegetarian', ['dairy'], 'base', { k: 'liquid', c: ['#fff6ea', '#ffffff'] }],
  ['coconut-milk', 'Coconut milk', 1300, 140, 1, 'vegan', [], 'base', { k: 'liquid', c: ['#fbf7f0', '#ffffff'] }],
  ['orange-juice', 'Orange juice', 1000, 110, 2, 'vegan', [], 'base', { k: 'liquid', c: ['#ffa51f', '#ffc55e'] }],
  ['sobolo', 'Sobolo', 900, 70, 0, 'vegan', [], 'base', { k: 'liquid', c: ['#8e1238', '#c13560'] }],
  ['mango', 'Mango', 900, 70, 1, 'vegan', [], 'main', { k: 'chunk', c: ['#ffab1f', '#e6860c', '#ffd16f'], r: 15 }],
  ['banana', 'Banana', 600, 90, 1, 'vegan', [], 'main', { k: 'round', c: ['#fff1b8', '#ecc85a', '#c79a3a'], r: 15, detail: 'seeds' }],
  ['strawberry', 'Strawberry', 1400, 35, 1, 'vegan', [], 'main', { k: 'round', c: ['#f23a4b', '#c21d31', '#ffb3a8'], r: 14, detail: 'speck' }],
  ['blueberry', 'Blueberry', 1600, 45, 1, 'vegan', [], 'main', { k: 'round', c: ['#4b57b0', '#2c357c', '#8892db'], r: 9, detail: 'ring' }],
  ['pawpaw', 'Pawpaw', 700, 45, 0, 'vegan', [], 'main', { k: 'chunk', c: ['#ff7d3c', '#e05a1c', '#ffb286'], r: 15 }],
  ['watermelon', 'Watermelon', 700, 40, 1, 'vegan', [], 'main', { k: 'chunk', c: ['#ff5163', '#d92f45', '#ff96a0'], r: 15 }],
  ['ginger', 'Ginger', 300, 5, 0, 'vegan', [], 'side', { k: 'dot', c: ['#e8c77c', '#c99c45'], r: 5 }],
  ['honey', 'Honey', 400, 60, 0, 'vegetarian', [], 'side', { k: 'drizzle', c: ['#e8a013', '#ffcb52'] }],
  ['oats', 'Oats', 500, 100, 4, 'vegan', ['gluten'], 'side', { k: 'dot', c: ['#e9d3a6', '#cdae75'], r: 4.5 }],
  ['peanut-butter', 'Peanut butter', 700, 150, 6, 'vegan', ['peanut'], 'side', { k: 'drizzle', c: ['#b97535', '#d99f62'] }],
  ['coconut-flakes', 'Coconut flakes', 500, 60, 1, 'vegan', [], 'finish', { k: 'strip', c: ['#ffffff', '#f1ead9'], len: 13, w: 4.5 }],
  ['granola', 'Granola', 700, 110, 3, 'vegan', ['gluten'], 'finish', { k: 'dot', c: ['#c08646', '#8b5826', '#e7bd80'], r: 5 }],
]

export const ingredients: Record<string, Ingredient> = Object.fromEntries(
  rows.map(([id, name, price, kcal, protein, diet, allergens, role, look, side]) => [
    id,
    { id, name, price, kcal, protein, diet, allergens, role, look, side },
  ]),
)
