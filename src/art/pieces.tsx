import type { ReactNode } from 'react'
import type { Look } from '@/types'

/** Small seeded generator, so a dish is drawn the same way every time. */
export function rng(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

type Rand = () => number
export interface Spot { x: number; y: number; a: number }
const f = (n: number) => n.toFixed(1)

/** Even, slightly loose spread over a disc (sunflower layout). */
export function spread(n: number, radius: number, rand: Rand, inner = 0): Spot[] {
  const turn = rand() * 6.28
  return Array.from({ length: n }, (_, i) => {
    const d = inner + (radius - inner) * Math.sqrt((i + 0.5) / n)
    const t = turn + i * 2.39996 + (rand() - 0.5) * 0.5
    return { x: Math.cos(t) * d, y: Math.sin(t) * d, a: rand() * 360 }
  })
}

/** Many short strokes in one path per colour: a full bowl of rice is only three elements. */
export function Strokes({ n, radius, c, len, w, rand, inner = 0 }: { n: number; radius: number; c: string[]; len: number; w: number; rand: Rand; inner?: number }) {
  const d = c.map(() => '')
  spread(n, radius, rand, inner).forEach(({ x, y }, i) => {
    const t = rand() * 6.28
    const l = len * (0.7 + rand() * 0.6)
    d[i % c.length] += `M${f(x - (Math.cos(t) * l) / 2)} ${f(y - (Math.sin(t) * l) / 2)}l${f(Math.cos(t) * l)} ${f(Math.sin(t) * l)}`
  })
  return (
    <g strokeLinecap="round" strokeWidth={w} fill="none">
      {c.map((stroke, i) => <path key={i} d={d[i]} stroke={stroke} />)}
    </g>
  )
}

function lump(r: number, rand: Rand, points = 7) {
  const p = Array.from({ length: points }, (_, i) => {
    const t = (i / points) * 6.283
    const d = r * (0.82 + rand() * 0.34)
    return [Math.cos(t) * d * 1.12, Math.sin(t) * d * 0.88]
  })
  const mid = (i: number) => [(p[i][0] + p[(i + 1) % points][0]) / 2, (p[i][1] + p[(i + 1) % points][1]) / 2]
  const s = mid(points - 1)
  return `M${f(s[0])} ${f(s[1])}` + p.map((q, i) => `Q${f(q[0])} ${f(q[1])} ${f(mid(i)[0])} ${f(mid(i)[1])}`).join('') + 'Z'
}

/** One piece at the origin. */
function piece(look: Look, rand: Rand): ReactNode {
  const c = look.c
  switch (look.k) {
    case 'round': {
      const r = look.r * (0.93 + rand() * 0.14)
      return (
        <>
          <circle r={r} cx={1.5} cy={3} fill="#1a1020" opacity={0.2} />
          <circle r={r} fill={c[1]} />
          <circle r={r * 0.86} fill={c[0]} />
          {look.detail === 'seeds' && Array.from({ length: 6 }, (_, i) => (
            <ellipse key={i} rx={r * 0.17} ry={r * 0.09} transform={`rotate(${i * 60}) translate(${r * 0.48} 0)`} fill={c[2]} />
          ))}
          {look.detail === 'ring' && <circle r={r * 0.46} fill={c[2]} stroke={c[1]} strokeWidth={r * 0.1} />}
          {look.detail === 'yolk' && <><circle r={r * 0.5} fill={c[2]} /><circle r={r * 0.16} cx={-r * 0.16} cy={-r * 0.18} fill="#fff" opacity={0.7} /></>}
          {look.detail === 'char' && <path d={`M${-r * 0.5} ${-r * 0.2}Q0 ${-r * 0.6} ${r * 0.5} ${-r * 0.15}M${-r * 0.45} ${r * 0.3}Q0 ${r * 0.05} ${r * 0.4} ${r * 0.4}`} stroke={c[1]} strokeWidth={r * 0.13} strokeLinecap="round" fill="none" opacity={0.65} />}
          {look.detail === 'speck' && [0, 1, 2, 3, 4].map((i) => <circle key={i} r={r * 0.09} cx={Math.cos(i * 2.5) * r * 0.5} cy={Math.sin(i * 2.5) * r * 0.5} fill={c[2]} opacity={0.8} />)}
          <path d={`M${-r * 0.62} ${-r * 0.3}A${r * 0.7} ${r * 0.7} 0 0 1 ${-r * 0.1} ${-r * 0.68}`} stroke="#fff" strokeWidth={r * 0.1} strokeLinecap="round" fill="none" opacity={0.45} />
        </>
      )
    }
    case 'chunk': {
      const r = look.r * (0.9 + rand() * 0.2)
      const d = lump(r, rand)
      return (
        <>
          <path d={d} transform="translate(2 4)" fill="#1a1020" opacity={0.24} />
          <path d={d} fill={c[1]} />
          <path d={d} transform="translate(-1 -2.5) scale(.9)" fill={c[0]} />
          {look.grill && <path d={`M${-r * 0.5} ${r * 0.25}L${r * 0.1} ${-r * 0.55}M${-r * 0.1} ${r * 0.42}L${r * 0.55} ${-r * 0.4}`} stroke={c[1]} strokeWidth={r * 0.15} strokeLinecap="round" />}
          <path d={`M${-r * 0.6} ${-r * 0.2}Q${-r * 0.35} ${-r * 0.55} 0 ${-r * 0.55}`} stroke={c[2]} strokeWidth={r * 0.14} strokeLinecap="round" fill="none" opacity={0.85} />
        </>
      )
    }
    case 'leaf': {
      const r = look.r * (0.85 + rand() * 0.3)
      const d = `M${-r} 0C${-r * 0.7} ${-r * 0.95} ${r * 0.5} ${-r * 0.9} ${r} 0C${r * 0.5} ${r * 0.9} ${-r * 0.7} ${r * 0.95} ${-r} 0Z`
      return (
        <>
          <path d={d} transform="translate(1.5 3)" fill="#10200f" opacity={0.2} />
          <path d={d} fill={rand() > 0.45 ? c[0] : c[1]} />
          <path d={`M${-r * 0.85} 0L${r * 0.75} 0M${-r * 0.3} 0L${r * 0.05} ${-r * 0.4}M${-r * 0.3} 0L${r * 0.05} ${r * 0.4}M${r * 0.15} 0L${r * 0.42} ${-r * 0.28}M${r * 0.15} 0L${r * 0.42} ${r * 0.28}`} stroke={c[2]} strokeWidth={r * 0.08} strokeLinecap="round" fill="none" />
        </>
      )
    }
    case 'avocado':
      return (
        <>
          <path d="M-9 -30C10 -26 18 -6 12 30C2 18 -2 -6 -9 -30Z" transform="translate(2 3)" fill="#10200f" opacity={0.2} />
          <path d="M-9 -30C10 -26 18 -6 12 30C2 18 -2 -6 -9 -30Z" fill={c[1]} />
          <path d="M-7 -27C7 -21 13 -4 11 24C2 14 0 -6 -7 -27Z" fill={c[0]} />
          <path d="M-5 -23C2 -14 5 -2 8 14C2 6 0 -8 -5 -23Z" fill={c[2]} />
        </>
      )
    case 'prawn':
      return (
        <>
          <path d="M-14 12A17 17 0 1 1 15 9" transform="translate(2 3.5)" stroke="#1a1020" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.2} />
          <path d="M-14 12A17 17 0 1 1 15 9" stroke={c[1]} strokeWidth={13} strokeLinecap="round" fill="none" />
          <path d="M-14 11A17 17 0 1 1 14 8" stroke={c[0]} strokeWidth={9} strokeLinecap="round" fill="none" />
          <path d="M-17 -3L-11 -6M-8 -16L-5 -10M6 -17L4 -11M17 -5L11 -5" stroke={c[2]} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M-14 12L-24 17M-14 12L-17 23" stroke={c[1]} strokeWidth={5} strokeLinecap="round" />
        </>
      )
    default:
      return null
  }
}

export function Pieces({ look, spots, rand, scale = 1 }: { look: Look; spots: Spot[]; rand: Rand; scale?: number }) {
  return spots.map((s, i) => (
    <g key={i} transform={`translate(${f(s.x)} ${f(s.y)}) rotate(${f(look.k === 'round' && look.detail === 'yolk' ? 0 : s.a)}) scale(${scale})`}>
      {piece(look, rand)}
    </g>
  ))
}

function Fish({ c, scale }: { c: string[]; scale: number }) {
  return (
    <g transform={`rotate(-24) scale(${scale})`}>
      <path d="M-78 0C-50 -38 25 -36 56 -4L88 -26C82 -8 82 8 88 26L56 4C25 36 -50 38 -78 0Z" transform="translate(3 6)" fill="#1a1020" opacity={0.25} />
      <path d="M-78 0C-50 -38 25 -36 56 -4L88 -26C82 -8 82 8 88 26L56 4C25 36 -50 38 -78 0Z" fill={c[1]} />
      <path d="M-73 -1C-47 -32 22 -31 50 -4C24 26 -47 28 -73 -1Z" fill={c[0]} />
      <path d="M-26 -20L-10 18M-4 -23L12 18M18 -20L31 12" stroke={c[1]} strokeWidth={5} strokeLinecap="round" />
      <path d="M-46 -20C-38 -8 -38 8 -46 20" stroke={c[1]} strokeWidth={3} fill="none" />
      <circle cx={-58} cy={-6} r={4.5} fill="#fff" /><circle cx={-58} cy={-6} r={2.4} fill="#222" />
      <path d="M-34 -24C-10 -31 14 -28 32 -18" stroke={c[2]} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />
    </g>
  )
}

/** A loose heap of one ingredient, centred on the origin. */
export function Heap({ look, radius, seed, many = 1 }: { look: Look; radius: number; seed: string; many?: number }) {
  const rand = rng(seed)
  const area = (radius * radius) / 2500
  switch (look.k) {
    case 'grain':
      return <><circle r={radius} fill={look.c[1]} /><Strokes n={70 * area} radius={radius} c={look.c} len={9} w={5} rand={rand} /></>
    case 'mound':
      return (
        <g>
          <ellipse cx={4} cy={9} rx={radius * 0.95} ry={radius * 0.85} fill="#1a1020" opacity={0.2} />
          <ellipse rx={radius * 0.95} ry={radius * 0.88} fill={look.c[1]} />
          <ellipse cx={-2} cy={-5} rx={radius * 0.86} ry={radius * 0.77} fill={look.c[0]} />
          <path d={`M${-radius * 0.5} ${-radius * 0.35}Q${-radius * 0.2} ${-radius * 0.68} ${radius * 0.25} ${-radius * 0.55}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.6} />
        </g>
      )
    case 'liquid':
    case 'drizzle': {
      const d = lump(radius * 0.72, rand, 9)
      return (
        <>
          <path d={d} fill={look.c[0]} />
          <path d={d} transform="translate(-2 -3) scale(.74)" fill={look.c[1]} opacity={0.55} />
          <path d={`M${-radius * 0.3} ${-radius * 0.22}q${radius * 0.15} ${-radius * 0.18} ${radius * 0.34} ${-radius * 0.12}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} />
        </>
      )
    }
    case 'strip':
      return <><Strokes n={Math.max(8, 26 * area * many)} radius={radius * 0.86} c={['#1a102018']} len={look.len} w={look.w} rand={rng(seed + 's')} /><Strokes n={Math.max(12, 44 * area * many)} radius={radius * 0.82} c={look.c} len={look.len} w={look.w} rand={rand} /></>
    case 'dot':
      return <><circle r={radius * 0.8} cy={3} fill="#1a1020" opacity={0.14} /><Strokes n={((radius * radius) / (look.r * look.r)) * 0.62 * many} radius={radius * 0.84} c={look.c} len={look.r * 0.5} w={look.r * 2} rand={rand} /></>
    case 'fish':
      return <Fish c={look.c} scale={radius / 62} />
    default: {
      const size = 'r' in look ? look.r : 24
      const n = Math.round(Math.min(9, Math.max(2, ((radius * radius) / (size * size)) * 0.72 * many)))
      return <Pieces look={look} spots={spread(n, radius * 0.74, rand)} rand={rand} />
    }
  }
}

/** The same ingredient scattered over a wide disc: pizza toppings and finishes. */
export function Scatter({ look, radius, seed, many = 1, finish = false }: { look: Look; radius: number; seed: string; many?: number; finish?: boolean }) {
  const rand = rng(seed)
  switch (look.k) {
    case 'strip':
      return <Strokes n={26 * many} radius={radius} c={look.c} len={look.len} w={look.w} rand={rand} />
    case 'dot':
      return <Strokes n={(finish ? 34 : 46) * many} radius={radius} c={look.c} len={look.r * 0.5} w={look.r * 2} rand={rand} />
    case 'drizzle': {
      const w = radius * 0.8
      const d = `M${-w} ${-w * 0.35}` + [-0.6, -0.2, 0.2, 0.6, 1].map((x, i) => `Q${f((x - 0.2) * w)} ${f((i % 2 ? 1 : -1) * w * 0.95)} ${f(x * w)} ${f((i % 2 ? -0.3 : 0.3) * w)}`).join('')
      const turn = `rotate(${f(rand() * 90 - 45)})`
      return (
        <g transform={turn} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} transform="translate(1 3)" stroke="#1a1020" strokeWidth={8} opacity={0.16} />
          <path d={d} stroke={look.c[0]} strokeWidth={8} />
          <path d={d} transform="translate(-1 -1.5)" stroke={look.c[1]} strokeWidth={2.5} opacity={0.8} />
        </g>
      )
    }
    default: {
      const size = 'r' in look ? look.r : 22
      const n = Math.round((finish ? 6 : size > 24 ? 6 : size < 12 ? 13 : 8) * many)
      return <Pieces look={look} spots={spread(n, radius, rand, radius * 0.12)} rand={rand} scale={0.95} />
    }
  }
}
