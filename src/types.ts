export type FormatId = 'bowl' | 'burger' | 'pizza' | 'salad' | 'taco' | 'smoothie'
export type Diet = 'vegan' | 'vegetarian' | 'fish' | 'meat'
export type Allergen = 'gluten' | 'dairy' | 'egg' | 'fish' | 'shellfish' | 'peanut' | 'soy' | 'sesame'
export type LatLng = [lat: number, lng: number]

/** How an ingredient is drawn. The same look powers menus, tickets and the Studio. */
export type Look =
  | { k: 'grain'; c: string[] }
  | { k: 'mound'; c: string[] }
  | { k: 'liquid'; c: string[] }
  | { k: 'round'; c: string[]; r: number; detail?: 'seeds' | 'ring' | 'char' | 'yolk' | 'speck' }
  | { k: 'chunk'; c: string[]; r: number; grill?: boolean }
  | { k: 'leaf'; c: string[]; r: number }
  | { k: 'strip'; c: string[]; len: number; w: number }
  | { k: 'dot'; c: string[]; r: number }
  | { k: 'drizzle'; c: string[] }
  | { k: 'avocado'; c: string[] }
  | { k: 'prawn'; c: string[] }
  | { k: 'fish'; c: string[] }

export type SideLook = {
  k: 'bun' | 'patty' | 'melt' | 'wavy' | 'slab' | 'rings' | 'sauce' | 'egg' | 'bacon'
  h: number
  c: string[]
}

export interface Ingredient {
  id: string
  name: string
  /** Minor units (pesewas). */
  price: number
  kcal: number
  protein: number
  diet: Diet
  allergens: Allergen[]
  role: 'base' | 'main' | 'side' | 'sauce' | 'finish'
  look: Look
  side?: SideLook
}

export interface FormatGroup {
  id: string
  label: string
  min: number
  max: number
  options: string[]
}

export interface Format {
  id: FormatId
  name: string
  noun: string
  blurb: string
  /** Covers vessel, prep and packaging. Minor units. */
  basePrice: number
  groups: FormatGroup[]
  starter: string[]
}

export interface Recipe {
  format: FormatId
  kitchenId: string
  size: 'regular' | 'large'
  /** Ingredient ids in build order. A repeated id is a double portion. */
  picks: string[]
  name: string
}

export interface MenuItem {
  id: string
  section: string
  name: string
  description: string
  price: number
  art: { format: FormatId; picks: string[] }
  popular?: boolean
}

export interface Kitchen {
  id: string
  slug: string
  name: string
  cuisine: string
  tagline: string
  area: string
  location: LatLng
  awning: [string, string]
  /** Opening hours by weekday, Sunday first. null means closed. */
  hours: ([open: string, close: string] | null)[]
  prepMinutes: number
  minOrder: number
  rating: number
  ratingCount: number
  studio: FormatId[]
  menu: MenuItem[]
}

/** The part of a kitchen that staff change during service. */
export interface KitchenState {
  paused: boolean
  /** Staff are on shift in the console, so the demo autopilot leaves this kitchen alone. */
  staffed: boolean
  /** Sold-out menu item ids and ingredient ids. */
  soldOut: string[]
}

export interface Address {
  id: string
  label: string
  area: string
  /** Landmark or directions the rider will read. */
  directions: string
  location: LatLng
}

interface LineBase {
  id: string
  qty: number
  note: string
}
export interface MenuLine extends LineBase {
  kind: 'menu'
  itemId: string
  options: Record<string, string[]>
}
export interface StudioLine extends LineBase {
  kind: 'studio'
  recipe: Recipe
}
export type CartLine = MenuLine | StudioLine
/** Omit that keeps the union, so a new line is still either menu or studio. */
export type NewLine = Omit<MenuLine, 'id'> | Omit<StudioLine, 'id'>

export type Fulfilment = 'delivery' | 'pickup'
export type PaymentMethod = 'momo-mtn' | 'momo-telecel' | 'momo-at' | 'card' | 'cash'

export interface Quote {
  subtotal: number
  delivery: number
  service: number
  discount: number
  tip: number
  total: number
  promo: { code: string; ok: boolean; message: string } | null
}

export type OrderStatus =
  | 'placed'
  | 'preparing'
  | 'ready'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled'
  | 'rejected'

export interface OrderLine {
  title: string
  details: string[]
  /** Build order for the pass, bottom to top. Studio lines only. */
  build?: string[]
  art: { format: FormatId; picks: string[] }
  note: string
  qty: number
  total: number
}

export interface Rider {
  id: string
  name: string
  vehicle: string
  plate: string
}

export interface Order {
  id: string
  code: string
  /** The customer reads this out to receive the food. */
  pin: string
  kitchenId: string
  status: OrderStatus
  fulfilment: Fulfilment
  customer: { name: string; phone: string }
  address: Address | null
  distanceKm: number
  contactless: boolean
  lines: OrderLine[]
  /** Kept so the order can be repeated. */
  cart: CartLine[]
  quote: Quote
  payment: { method: PaymentMethod; state: 'paid' | 'on_delivery' | 'refunded' }
  scheduledFor: number | null
  promisedAt: number
  prepMinutes: number
  rider: Rider | null
  history: { status: OrderStatus | 'rider_assigned'; at: number }[]
  reason: string | null
  rating: { stars: number; comment: string } | null
  briefId: string | null
}

export interface PlaceOrderInput {
  kitchenId: string
  lines: CartLine[]
  fulfilment: Fulfilment
  address: Address | null
  customer: { name: string; phone: string }
  contactless: boolean
  payment: PaymentMethod
  scheduledFor: number | null
  promoCode: string
  tip: number
}
