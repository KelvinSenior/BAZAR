import { kitchenById } from '@/data/kitchens'
import { when } from '@/lib/format'
import type { Order } from '@/types'

/** One voice for order status, used on every screen the customer sees. */
export function statusCopy(o: Order): { title: string; detail: string } {
  const kitchen = kitchenById[o.kitchenId].name
  const rider = o.rider?.id === 'you' ? 'Your rider' : o.rider?.name
  switch (o.status) {
    case 'placed':
      return o.scheduledFor
        ? { title: `Scheduled for ${when(o.scheduledFor)}`, detail: `${kitchen} will confirm and start cooking in time.` }
        : { title: 'Waiting for the kitchen', detail: `${kitchen} has your order and will confirm in a moment.` }
    case 'preparing':
      return { title: 'Your food is being made', detail: o.rider ? `${rider} will collect it when it is ready.` : `${kitchen} is cooking.` }
    case 'ready':
      return o.fulfilment === 'pickup'
        ? { title: 'Ready to collect', detail: `Go to ${kitchen} in ${kitchenById[o.kitchenId].area} and give them your PIN.` }
        : { title: 'Packed and waiting for the rider', detail: rider ? `${rider} is on the way to the kitchen.` : 'We are finding you a rider.' }
    case 'on_the_way':
      return { title: 'On the way to you', detail: `${rider} has your food.` }
    case 'delivered':
      return o.fulfilment === 'pickup' ? { title: 'Collected', detail: 'Enjoy your food.' } : { title: 'Delivered', detail: 'Enjoy your food.' }
    case 'cancelled':
      return { title: 'Order cancelled', detail: o.payment.state === 'refunded' ? 'Your payment has been refunded.' : 'You have not been charged.' }
    case 'rejected':
      return { title: 'The kitchen could not take this order', detail: `${o.reason ?? ''} ${o.payment.state === 'refunded' ? 'Your payment has been refunded.' : 'You have not been charged.'}`.trim() }
  }
}
