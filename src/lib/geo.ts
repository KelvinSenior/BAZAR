import { market } from '@/config/market'
import type { Kitchen, LatLng } from '@/types'

const rad = (d: number) => (d * Math.PI) / 180

export function distanceKm([aLat, aLng]: LatLng, [bLat, bLng]: LatLng) {
  const h =
    Math.sin(rad(bLat - aLat) / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

/** Roads are longer than the crow flies; 1.3 is a common city factor. */
export const roadKm = (a: LatLng, b: LatLng) => distanceKm(a, b) * 1.3
export const inRange = (a: LatLng, b: LatLng) => distanceKm(a, b) <= market.deliveryRadiusKm
export const rideMinutes = (km: number) => Math.ceil((km / market.riderSpeedKmh) * 60) + 3
export const etaMinutes = (k: Kitchen, to: LatLng) => k.prepMinutes + rideMinutes(roadKm(k.location, to))

export function nearestArea(at: LatLng) {
  return [...market.areas].sort((a, b) => distanceKm(at, a.location) - distanceKm(at, b.location))[0]
}

/**
 * A gently bent path between two points. It is a sketch, not a road route:
 * replace it with your routing provider's polyline when you connect one.
 */
export function sketchRoute(a: LatLng, b: LatLng, steps = 40): LatLng[] {
  const mid: LatLng = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.18]
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const at = (n: 0 | 1) => (1 - t) ** 2 * a[n] + 2 * (1 - t) * t * mid[n] + t ** 2 * b[n]
    return [at(0), at(1)]
  })
}
