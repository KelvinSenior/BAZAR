import type { LatLng, PaymentMethod } from '@/types'

/**
 * Everything specific to the launch city lives here. To open in another city,
 * change this file and the kitchens in data/kitchens.ts.
 */
export const market = {
  city: 'Accra',
  timeZone: 'Africa/Accra',
  locale: 'en-GH',
  currencySymbol: 'GH₵',
  phoneExample: '024 123 4567',
  /** Accepts 0XXXXXXXXX or +233XXXXXXXXX, ignoring spaces. */
  phonePattern: /^(?:\+233|0)[2-5]\d{8}$/,
  center: [5.59, -0.187] as LatLng,
  deliveryRadiusKm: 9,
  riderSpeedKmh: 22,
  /** Minor units throughout. */
  fees: {
    deliveryBase: 900,
    freeKm: 2,
    perKm: 250,
    serviceRate: 0.05,
    serviceMax: 1200,
    freeDeliveryOver: 20000,
  },
  tips: [0, 300, 500, 1000],
  areas: [
    { name: 'Osu', location: [5.5575, -0.1822] },
    { name: 'Labone', location: [5.5665, -0.1702] },
    { name: 'Cantonments', location: [5.581, -0.1725] },
    { name: 'Adabraka', location: [5.5625, -0.2085] },
    { name: 'Kokomlemle', location: [5.5735, -0.2065] },
    { name: 'Airport Residential', location: [5.603, -0.184] },
    { name: 'Dzorwulu', location: [5.6135, -0.2015] },
    { name: 'East Legon', location: [5.6365, -0.1615] },
    { name: 'Legon Campus', location: [5.6505, -0.187] },
    { name: 'Achimota', location: [5.6145, -0.2325] },
    { name: 'Kaneshie', location: [5.5685, -0.2365] },
    { name: 'Madina', location: [5.668, -0.1655] },
  ] as { name: string; location: LatLng }[],
  payments: [
    { id: 'momo-mtn', name: 'MTN MoMo', hint: 'Approve the prompt on your phone' },
    { id: 'momo-telecel', name: 'Telecel Cash', hint: 'Approve the prompt on your phone' },
    { id: 'momo-at', name: 'AT Money', hint: 'Approve the prompt on your phone' },
    { id: 'card', name: 'Visa or Mastercard', hint: "Opens your bank's secure page" },
    { id: 'cash', name: 'Cash', hint: 'Pay when the food arrives' },
  ] as { id: PaymentMethod; name: string; hint: string }[],
}
