import type { FormatId, Kitchen, MenuItem } from '@/types'

/** Demo catalogue. These kitchens, ratings and prices are invented. */

type Dish = [name: string, description: string, price: number, format: FormatId, picks: string, popular?: 1]

const menu = (prefix: string, sections: Record<string, Dish[]>): MenuItem[] =>
  Object.entries(sections).flatMap(([section, dishes], s) =>
    dishes.map(([name, description, price, format, picks, popular], i) => ({
      id: `${prefix}-${s}${i}`,
      section,
      name,
      description,
      price,
      art: { format, picks: picks.split(' ') },
      popular: Boolean(popular),
    })),
  )

const daily = (open: string, close: string): Kitchen['hours'] => Array.from({ length: 7 }, () => [open, close])

export const kitchens: Kitchen[] = [
  {
    id: 'dede', slug: 'auntie-dedes-pot', name: "Auntie Dede's Pot", cuisine: 'Ghanaian',
    tagline: 'Waakye from first light, jollof until the pot is empty.',
    area: 'Osu', location: [5.5562, -0.1795], awning: ['#d8392b', '#ffffff'],
    hours: daily('06:30', '21:00'), prepMinutes: 18, minOrder: 2500, rating: 4.8, ratingCount: 1240,
    studio: ['bowl'],
    menu: menu('dede', {
      Waakye: [
        ['Waakye, the full works', 'Egg, talia, fried plantain, slaw and a spoon of shito.', 5200, 'bowl', 'waakye egg macaroni plantain slaw shito', 1],
        ['Waakye and grilled tilapia', 'Half a tilapia off the charcoal with fresh pepper.', 7900, 'bowl', 'waakye tilapia tomato onion pepper-sauce'],
        ['Small waakye', 'Waakye, beans stew and shito. Breakfast size.', 3000, 'bowl', 'waakye beans-stew shito'],
      ],
      'Rice and stew': [
        ['Party jollof with chicken', 'Smoky bottom-pot jollof, grilled quarter chicken, slaw.', 6200, 'bowl', 'jollof chicken slaw cucumber', 1],
        ['Jollof with goat', 'Slow-cooked goat, plantain and tomato stew.', 7200, 'bowl', 'jollof goat plantain tomato-stew'],
        ['Plain rice and palava sauce', 'Kontomire stew with egg and avocado.', 5400, 'bowl', 'plain-rice kontomire egg avocado'],
        ['Red red', 'Beans stew and soft fried plantain. No meat, no fish.', 4200, 'bowl', 'beans-stew plantain plantain avocado'],
      ],
      Drinks: [
        ['Sobolo with ginger', 'Hibiscus, ginger and clove over ice.', 1500, 'smoothie', 'sobolo ginger', 1],
        ['Pineapple and ginger', 'Pressed this morning.', 1800, 'smoothie', 'orange-juice pineapple ginger'],
      ],
    }),
  },
  {
    id: 'banku', slug: 'banku-junction', name: 'Banku Junction', cuisine: 'Ghanaian',
    tagline: 'Charcoal tilapia, hot banku, soups with patience in them.',
    area: 'Dzorwulu', location: [5.6118, -0.1985], awning: ['#0d7a5f', '#ffe9b0'],
    hours: ['12:00-22:00', '11:00-22:00', '11:00-22:00', '11:00-22:00', '11:00-23:00', '11:00-23:59', '11:00-23:59'].map((h) => h.split('-') as [string, string]),
    prepMinutes: 28, minOrder: 4000, rating: 4.7, ratingCount: 860, studio: [],
    menu: menu('banku', {
      'From the grill': [
        ['Banku and tilapia', 'Whole tilapia, fresh pepper, onion and tomato.', 9500, 'bowl', 'banku tilapia tomato onion pepper-sauce', 1],
        ['Banku and pepper prawns', 'Prawns tossed in green pepper and garlic.', 8800, 'bowl', 'banku prawns cucumber pepper-sauce'],
        ['Suya beef and plantain', 'Groundnut-spiced beef skewers, fried plantain.', 6800, 'bowl', 'beef plantain onion slaw'],
      ],
      Soups: [
        ['Fufu and goat light soup', 'Pounded fufu, tender goat, a clear peppery soup.', 7800, 'bowl', 'light-soup fufu goat chilli', 1],
        ['Fufu and groundnut soup', 'Thick groundnut soup with grilled chicken.', 7400, 'bowl', 'groundnut-soup fufu chicken spring-onion'],
        ['Banku and palava sauce', 'Kontomire and egg, with banku.', 5200, 'bowl', 'banku kontomire egg pepper-sauce'],
      ],
      Drinks: [['Iced sobolo', 'Hibiscus, not too sweet.', 1400, 'smoothie', 'sobolo']],
    }),
  },
  {
    id: 'patty', slug: 'patty-republic', name: 'Patty Republic', cuisine: 'Burgers',
    tagline: 'Smashed, seared and stacked in the order you say.',
    area: 'Labone', location: [5.5672, -0.1688], awning: ['#ffb71a', '#1f2430'],
    hours: daily('11:00', '23:30'), prepMinutes: 16, minOrder: 3000, rating: 4.6, ratingCount: 1530, studio: ['burger'],
    menu: menu('patty', {
      Burgers: [
        ['The Republic', 'Beef patty, cheddar, lettuce, tomato, house sauce.', 6500, 'burger', 'sesame-bun lettuce beef-patty cheddar tomato burger-sauce', 1],
        ['Double Republic', 'Two patties, two cheeses, beef bacon, BBQ.', 9200, 'burger', 'brioche-bun beef-patty cheddar beef-patty cheddar bacon bbq-sauce', 1],
        ['Shito chicken', 'Grilled chicken, shito, avocado and red onion.', 6900, 'burger', 'brioche-bun lettuce chicken shito avocado onion'],
        ['Kelewele smash', 'Beef patty, fried plantain, fresh pepper, mozzarella.', 7100, 'burger', 'sesame-bun beef-patty mozzarella plantain pepper-sauce onion'],
        ['Black bean and mushroom', 'Bean patty, mushrooms, tomato. Fully plant based.', 6000, 'burger', 'wholewheat-bun lettuce bean-patty mushroom tomato'],
        ['Sunrise burger', 'Fried egg, beef bacon, cheddar.', 7300, 'burger', 'brioche-bun beef-patty cheddar bacon egg'],
      ],
      Drinks: [
        ['Mango shake', 'Yoghurt, mango and honey.', 2600, 'smoothie', 'yoghurt mango honey'],
        ['Strawberry shake', 'Yoghurt and strawberries.', 2800, 'smoothie', 'yoghurt strawberry'],
      ],
    }),
  },
  {
    id: 'forno', slug: 'forno-adabraka', name: 'Forno Adabraka', cuisine: 'Pizza',
    tagline: 'A wood oven, a long dough, a few local ideas.',
    area: 'Adabraka', location: [5.5608, -0.2102], awning: ['#157a3c', '#ffffff'],
    hours: [['12:00', '22:00'], null, ['12:00', '22:00'], ['12:00', '22:00'], ['12:00', '22:30'], ['12:00', '23:30'], ['12:00', '23:30']],
    prepMinutes: 22, minOrder: 5000, rating: 4.5, ratingCount: 690, studio: ['pizza'],
    menu: menu('forno', {
      Pizza: [
        ['Margherita', 'Tomato, mozzarella, basil.', 7500, 'pizza', 'classic-dough pizza-sauce mozzarella basil'],
        ['Pepperoni and chilli', 'Beef pepperoni, fresh chilli, mozzarella.', 9200, 'pizza', 'classic-dough pizza-sauce mozzarella pepperoni chilli', 1],
        ['Suya', 'Suya beef, red onion, sweet peppers, groundnut spice.', 10200, 'pizza', 'classic-dough pizza-sauce mozzarella beef onion peppers', 1],
        ['Shito prawn', 'Shito in place of tomato, prawns, spring onion.', 11500, 'pizza', 'classic-dough shito-base mozzarella prawns spring-onion'],
        ['Garden', 'Mushroom, olives, sweetcorn, peppers.', 8600, 'pizza', 'wholewheat-dough pizza-sauce mozzarella mushroom olives sweetcorn peppers'],
        ['Chicken and pineapple', 'Yes. And it sells out.', 9400, 'pizza', 'classic-dough pizza-sauce mozzarella chicken pineapple'],
      ],
      'On the side': [['Tomato and basil salad', 'Tomato, cucumber, olives, citrus dressing.', 3800, 'salad', 'lettuce tomato cucumber olives basil citrus-dressing']],
    }),
  },
  {
    id: 'basin', slug: 'green-basin', name: 'Green Basin', cuisine: 'Salads',
    tagline: 'Leaves cut this morning, dressed when you order.',
    area: 'Airport Residential', location: [5.6048, -0.1812], awning: ['#74b816', '#ffffff'],
    hours: [null, ['07:30', '20:30'], ['07:30', '20:30'], ['07:30', '20:30'], ['07:30', '20:30'], ['07:30', '20:30'], ['09:00', '18:00']],
    prepMinutes: 12, minOrder: 3000, rating: 4.7, ratingCount: 540, studio: ['salad', 'smoothie'],
    menu: menu('basin', {
      Salads: [
        ['Avocado and egg', 'Mixed leaves, egg, tomato, yoghurt dressing.', 5200, 'salad', 'lettuce spinach avocado egg tomato yoghurt-dressing', 1],
        ['Chicken groundnut', 'Grilled chicken, slaw, carrot, groundnut dressing.', 6400, 'salad', 'slaw lettuce chicken carrot peanut-dressing groundnuts', 1],
        ['Prawn and pineapple', 'Prawns, pineapple, cucumber, citrus.', 7600, 'salad', 'lettuce prawns pineapple cucumber citrus-dressing'],
        ['Tofu crunch', 'Crisp tofu, sweetcorn, peppers, sesame.', 5600, 'salad', 'spinach tofu sweetcorn peppers sesame citrus-dressing'],
      ],
      Smoothies: [
        ['Accra sunrise', 'Orange, mango and pawpaw.', 2800, 'smoothie', 'orange-juice mango pawpaw'],
        ['Green light', 'Coconut, banana, spinach, ginger.', 3000, 'smoothie', 'coconut-milk banana spinach ginger'],
      ],
    }),
  },
  {
    id: 'taco', slug: 'taco-tro-tro', name: 'Taco Tro-Tro', cuisine: 'Tacos',
    tagline: 'Three to a box. Hold on tight.',
    area: 'Osu', location: [5.5531, -0.1846], awning: ['#e0247a', '#ffd84d'],
    hours: daily('12:00', '02:00'), prepMinutes: 14, minOrder: 3000, rating: 4.4, ratingCount: 720, studio: ['taco'],
    menu: menu('taco', {
      Tacos: [
        ['Suya beef tacos', 'Suya beef, salsa, red onion, sour cream.', 5800, 'taco', 'corn-tortilla beef salsa onion sour-cream', 1],
        ['Chicken and avocado', 'Grilled chicken, avocado, lettuce.', 5600, 'taco', 'flour-tortilla chicken avocado lettuce sour-cream'],
        ['Pepper prawn tacos', 'Prawns, slaw, pineapple, fresh pepper.', 6900, 'taco', 'corn-tortilla prawns slaw pineapple pepper-sauce', 1],
        ['Plantain and black bean', 'Fried plantain, beans, sweetcorn. Plant based.', 4600, 'taco', 'corn-tortilla plantain black-beans sweetcorn salsa'],
      ],
      Bowls: [['Burrito bowl', 'Plain rice, beef, beans, salsa, avocado.', 6200, 'bowl', 'plain-rice beef black-beans salsa avocado']],
      Drinks: [['Watermelon cooler', 'Watermelon and ginger over ice.', 2000, 'smoothie', 'orange-juice watermelon ginger']],
    }),
  },
  {
    id: 'press', slug: 'cold-press-kiosk', name: 'Cold Press Kiosk', cuisine: 'Smoothies',
    tagline: 'Fruit, ice, a very loud blender.',
    area: 'Cantonments', location: [5.5802, -0.1708], awning: ['#ff7a1a', '#ffffff'],
    hours: daily('07:00', '20:00'), prepMinutes: 8, minOrder: 2000, rating: 4.9, ratingCount: 410, studio: ['smoothie'],
    menu: menu('press', {
      Smoothies: [
        ['Mango lassi', 'Yoghurt, mango, honey.', 2700, 'smoothie', 'yoghurt mango honey', 1],
        ['Berry street', 'Yoghurt, strawberry, blueberry, granola.', 3400, 'smoothie', 'yoghurt strawberry blueberry granola', 1],
        ['Breakfast in a cup', 'Banana, oats, peanut butter.', 3200, 'smoothie', 'yoghurt banana oats peanut-butter'],
        ['Coconut pine', 'Coconut milk, pineapple, coconut flakes.', 2900, 'smoothie', 'coconut-milk pineapple coconut-flakes'],
        ['Sobolo berry', 'Hibiscus, strawberry, ginger.', 2600, 'smoothie', 'sobolo strawberry ginger'],
      ],
      'Something to eat': [['Fruit bowl', 'Mango, pawpaw, pineapple, watermelon.', 3000, 'salad', 'mango pawpaw pineapple watermelon']],
    }),
  },
  {
    id: 'night', slug: 'night-rice', name: 'Night Rice', cuisine: 'Rice and grill',
    tagline: 'Fried rice, grilled chicken, no closing time.',
    area: 'Kokomlemle', location: [5.5752, -0.2048], awning: ['#1a37b8', '#ffffff'],
    hours: daily('00:00', '24:00'), prepMinutes: 15, minOrder: 2500, rating: 4.3, ratingCount: 1980, studio: ['bowl', 'burger'],
    menu: menu('night', {
      'Rice bowls': [
        ['Fried rice and chicken', 'Grilled chicken, slaw, shito. The usual.', 5000, 'bowl', 'fried-rice chicken slaw shito', 1],
        ['Assorted fried rice', 'Chicken, beef and egg over fried rice.', 6500, 'bowl', 'fried-rice chicken beef egg spring-onion', 1],
        ['Jollof and beef', 'Jollof, suya beef, fresh pepper.', 5600, 'bowl', 'jollof beef pepper-sauce cucumber'],
        ['Tofu fried rice', 'Crisp tofu, peppers, sesame.', 4900, 'bowl', 'fried-rice tofu peppers sesame'],
      ],
      'Late bites': [
        ['2am burger', 'Beef, cheddar, egg, no questions.', 5900, 'burger', 'sesame-bun beef-patty cheddar egg burger-sauce'],
        ['Kelewele box', 'Spiced fried plantain with groundnuts.', 2600, 'bowl', 'plantain plantain groundnuts chilli'],
      ],
      Drinks: [['Orange and mango', 'Cold and strong enough to wake you.', 2200, 'smoothie', 'orange-juice mango']],
    }),
  },
  {
    id: 'madina', slug: 'madina-basin-house', name: 'Madina Basin House', cuisine: 'Ghanaian',
    tagline: 'Market portions, served out of the big enamel basins.',
    area: 'Madina', location: [5.6662, -0.1672], awning: ['#7a2fb5', '#ffd84d'],
    hours: [null, ['08:00', '20:00'], ['08:00', '20:00'], ['08:00', '20:00'], ['08:00', '20:00'], ['08:00', '21:00'], ['08:00', '21:00']],
    prepMinutes: 20, minOrder: 2500, rating: 4.6, ratingCount: 930, studio: ['bowl', 'salad'],
    menu: menu('madina', {
      'From the basins': [
        ['Jollof, egg and plantain', 'A heaped basin plate.', 4200, 'bowl', 'jollof egg plantain shito', 1],
        ['Waakye and suya', 'Waakye with suya beef, onion and tomato.', 5600, 'bowl', 'waakye beef onion tomato shito'],
        ['Rice and beans stew', 'Plain rice, beans stew, avocado.', 3600, 'bowl', 'plain-rice beans-stew avocado tomato-stew'],
        ['Fufu and light soup', 'With goat, as it should be.', 7000, 'bowl', 'light-soup fufu goat spring-onion', 1],
      ],
      Fresh: [
        ['Market salad', 'Lettuce, tomato, egg, sweetcorn, carrot.', 3900, 'salad', 'lettuce tomato egg sweetcorn carrot yoghurt-dressing'],
        ['Sobolo', 'A half-litre, cold.', 1200, 'smoothie', 'sobolo'],
      ],
    }),
  },
]

export const kitchenById = Object.fromEntries(kitchens.map((k) => [k.id, k]))
export const cuisines = [...new Set(kitchens.map((k) => k.cuisine))]
export const itemById = new Map(kitchens.flatMap((k) => k.menu.map((m) => [m.id, { item: m, kitchen: k }] as const)))
