import type { OrderAction } from '@/lib/orders'
import type { Kitchen, KitchenState, Order, PlaceOrderInput } from '@/types'

export class ApiError extends Error {}

/**
 * The whole contract between the interface and a backend. The app only ever
 * talks to this. To go live, implement it over HTTP and swap it in services/index.ts.
 */
export interface BazarApi {
  listKitchens(): Promise<Kitchen[]>
  kitchenStates(): Promise<Record<string, KitchenState>>
  updateKitchen(id: string, patch: Partial<KitchenState>): Promise<void>

  listOrders(): Promise<Order[]>
  /** Prices are worked out again here; the client's total is never trusted. */
  placeOrder(input: PlaceOrderInput): Promise<Order>
  act(orderId: string, action: OrderAction): Promise<Order>

  riderOnline(): Promise<boolean>
  setRiderOnline(online: boolean): Promise<void>

  /** Calls back when anything changes, including in another tab. Use a WebSocket or SSE in production. */
  subscribe(onChange: () => void): () => void
}
