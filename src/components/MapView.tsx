import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import type { LatLng } from '@/types'

export interface MapPoint { kind: 'kitchen' | 'home' | 'rider'; at: LatLng; label: string }
interface Props {
  points?: MapPoint[]
  route?: LatLng[]
  /** Turns the map into a pin picker. */
  pick?: { at: LatLng; onPick: (at: LatLng) => void }
  className?: string
  label: string
}

const svg = (d: string) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const pins = {
  kitchen: { color: '#1a37b8', svg: svg('<path d="M4 9h16l-1.5-5h-13zM5 9v11h14V9M10 20v-6h4v6"/>') },
  home: { color: '#131a33', svg: svg('<path d="M4 11l8-7 8 7v9H4zM10 20v-5h4v5"/>') },
  rider: { color: '#c8321a', svg: svg('<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M8.5 17h5l3-7h-3M16.500 10l2 7M8 9h4"/>') },
}
const icon = (kind: keyof typeof pins) =>
  L.divIcon({ className: '', iconSize: [38, 38], iconAnchor: [19, 19], html: `<div class="map-pin" style="width:38px;height:38px;background:${pins[kind].color}">${pins[kind].svg}</div>` })

/** Map tiles come from OpenStreetMap. Use a paid tile provider before launch. */
export default function MapView({ points = [], route, pick, className, label }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const onPick = useRef(pick?.onPick)
  useEffect(() => { onPick.current = pick?.onPick })

  useEffect(() => {
    const m = L.map(box.current!, { scrollWheelZoom: false, zoomControl: true }).setView(pick?.at ?? points[0]?.at ?? [0, 0], 14)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m)
    m.on('click', (e) => onPick.current?.([e.latlng.lat, e.latlng.lng]))
    map.current = m
    const known = markers.current
    const resize = new ResizeObserver(() => m.invalidateSize())
    resize.observe(box.current!)
    return () => {
      resize.disconnect()
      known.clear()
      m.remove()
      map.current = null
    }
    // The map is created once; the effects below keep it current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pickAt = pick?.at.join()
  useEffect(() => {
    if (!pickAt || !map.current) return
    const at = pickAt.split(',').map(Number) as LatLng
    let marker = markers.current.get('pick')
    if (!marker) {
      marker = L.marker(at, { icon: icon('home'), draggable: true, alt: 'Delivery pin', keyboard: true }).addTo(map.current)
      marker.on('dragend', () => { const p = marker!.getLatLng(); onPick.current?.([p.lat, p.lng]) })
      markers.current.set('pick', marker)
    }
    marker.setLatLng(at)
    map.current.panTo(at)
  }, [pickAt])

  const pointsKey = JSON.stringify(points)
  useEffect(() => {
    if (!map.current) return
    for (const p of JSON.parse(pointsKey) as MapPoint[]) {
      const m = markers.current.get(p.kind)
      if (m) m.setLatLng(p.at)
      else markers.current.set(p.kind, L.marker(p.at, { icon: icon(p.kind), alt: p.label, title: p.label, zIndexOffset: p.kind === 'rider' ? 500 : 0 }).addTo(map.current))
    }
  }, [pointsKey])

  const routeKey = JSON.stringify(route ?? [])
  useEffect(() => {
    const line = JSON.parse(routeKey) as LatLng[]
    if (!map.current || line.length < 2) return
    const drawn = L.polyline(line, { color: '#1a37b8', weight: 4, opacity: 0.75, dashArray: '2 9', lineCap: 'round' }).addTo(map.current)
    map.current.fitBounds(drawn.getBounds(), { padding: [44, 44] })
    return () => void drawn.remove()
  }, [routeKey])

  // z-0 gives Leaflet its own stacking context, below the header and dialogs.
  return <div ref={box} role="region" aria-label={label} className={`relative z-0 ${className ?? ''}`} />
}
