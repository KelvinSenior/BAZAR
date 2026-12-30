import { motion, useReducedMotion } from 'motion/react'
import { memo, useId, type ReactNode } from 'react'
import { ingredients } from '@/data/ingredients'
import type { FormatId, Ingredient, SideLook } from '@/types'
import { Heap, Pieces, rng, Scatter, spread, Strokes } from './pieces'

interface Props {
  format: FormatId
  picks: string[]
  /** Ingredients drop into place as they are added. Off for menus. */
  live?: boolean
  className?: string
  title?: string
}
interface Part { id: string; key: string; ing: Ingredient; n: number }

const collapse = (picks: string[]): Part[] => {
  const parts: Part[] = []
  for (const id of picks) {
    const seen = parts.find((p) => p.id === id)
    if (seen) seen.n++
    else if (ingredients[id]) parts.push({ id, key: id, ing: ingredients[id], n: 1 })
  }
  return parts
}

/** Moves a part to its place; when live, it falls in from above. */
function Place({ x, y, live, children }: { x: number; y: number; live?: boolean; children: ReactNode }) {
  const still = useReducedMotion()
  if (!live || still) return <g transform={`translate(${x} ${y})`}>{children}</g>
  return (
    <motion.g
      initial={{ x, y: y - 90, opacity: 0, scale: 1.15 }}
      animate={{ x, y, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26, opacity: { duration: 0.12 } }}
    >
      {children}
    </motion.g>
  )
}

/** White enamel with a cobalt rim: the plate every market kitchen owns. */
function Enamel({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}w`} cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".72" stopColor="#eef1f8" /><stop offset="1" stopColor="#cfd6e8" />
        </radialGradient>
      </defs>
      <circle cx={204} cy={212} r={184} fill="#0b1440" opacity={0.16} />
      <circle cx={200} cy={200} r={186} fill="#1a37b8" />
      <circle cx={200} cy={200} r={176} fill="#fbfcff" />
      <circle cx={200} cy={200} r={154} fill={`url(#${id}w)`} stroke="#d4daea" strokeWidth={2} />
      <path d="M52 128A166 166 0 0 1 128 50" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" />
    </>
  )
}

function Bowl({ parts, live, id }: { parts: Part[]; live?: boolean; id: string }) {
  const floor = parts.filter((p) => p.ing.role === 'base' && p.ing.look.k !== 'mound')
  const leaves = parts.filter((p) => p.ing.look.k === 'leaf' && p.ing.role === 'side' && p.id !== 'kontomire')
  const finishes = parts.filter((p) => p.ing.role === 'finish')
  const sauces = parts.filter((p) => p.ing.role === 'sauce')
  const heaps = parts.filter((p) => ![...floor, ...leaves, ...finishes, ...sauces].includes(p))
  const ring = heaps.length < 2 ? 34 : heaps.length < 4 ? 66 : 82
  const size = [0, 74, 66, 60, 54, 48, 45, 42, 40][Math.min(8, heaps.length)] * (floor.length || leaves.length ? 1 : 1.15)
  // Sauces settle in the gaps between heaps rather than on top of them.
  const angle = (i: number, n: number, offset = 0) => ((i + offset) / Math.max(1, n)) * 2 * Math.PI - 2.2

  return (
    <>
      <Enamel id={id} />
      {floor.map((p) => (
        <Place key={p.key} x={200} y={200} live={live}>
          {p.ing.look.k === 'liquid' ? (
            <>
              <circle r={142} fill={p.ing.look.c[0]} />
              <Strokes n={26} radius={122} c={[p.ing.look.c[1], '#ffffff66']} len={7} w={9} rand={rng(p.id)} />
              <path d="M-112 -52A124 124 0 0 1 -40 -117" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.4} />
            </>
          ) : (
            <><circle r={139} fill={p.ing.look.c[1]} /><Strokes n={520} radius={139} c={p.ing.look.c} len={9} w={5} rand={rng(p.id)} /></>
          )}
        </Place>
      ))}
      {leaves.map((p, i) => (
        <Place key={p.key} x={200} y={200} live={live}>
          <Pieces look={p.ing.look} rand={rng(p.id)} spots={spread(leaves.length > 1 ? 24 : 36, 122, rng(p.id + i))} scale={floor.length ? 0.9 : 1.35} />
        </Place>
      ))}
      {heaps.map((p, i) => (
        <Place key={p.key} x={200 + Math.cos(angle(i, heaps.length)) * ring} y={200 + Math.sin(angle(i, heaps.length)) * ring} live={live}>
          <Heap look={p.ing.look} radius={size * (p.ing.role === 'main' ? 1.1 : 1) * (p.n > 1 ? 1.12 : 1)} seed={p.id} many={p.n > 1 ? 1.5 : 1} />
        </Place>
      ))}
      {sauces.map((p, i) => {
        const pool = floor.length > 0 || heaps.some((h) => h.ing.look.k === 'mound')
        const t = angle(i, Math.max(2, heaps.length), 0.5)
        return (
          <Place key={p.key} x={pool ? 200 + Math.cos(t) * 50 : 200} y={pool ? 200 + Math.sin(t) * 50 : 200} live={live}>
            {pool ? <Heap look={p.ing.look} radius={36} seed={p.id} /> : <Scatter look={p.ing.look} radius={112} seed={p.id} />}
          </Place>
        )
      })}
      {finishes.map((p) => (
        <Place key={p.key} x={200} y={200} live={live}><Scatter look={p.ing.look} radius={104} seed={p.id} many={p.n} finish /></Place>
      ))}
    </>
  )
}

function Pizza({ parts, live, id }: { parts: Part[]; live?: boolean; id: string }) {
  const dough = parts.find((p) => p.ing.role === 'base')?.ing.look.c ?? ['#efbd74', '#c17f33', '#fbe0ae']
  const sauce = parts.find((p) => p.ing.look.k === 'liquid')
  const cheeses = parts.filter((p) => p.id === 'mozzarella' || p.id === 'cheddar')
  const toppings = parts.filter((p) => p.ing.role !== 'base' && p !== sauce && !cheeses.includes(p))
  const rand = rng('crust')
  return (
    <>
      <Enamel id={id} />
      <circle cx={203} cy={208} r={160} fill="#1a1020" opacity={0.2} />
      <circle cx={200} cy={200} r={161} fill={dough[1]} />
      <circle cx={199} cy={198} r={156} fill={dough[0]} />
      {spread(15, 149, rand, 148).map((s, i) => (
        <ellipse key={i} cx={200 + s.x} cy={200 + s.y} rx={7 + rand() * 7} ry={5} transform={`rotate(${(Math.atan2(s.y, s.x) * 180) / Math.PI + 90} ${200 + s.x} ${200 + s.y})`} fill={i % 3 ? dough[2] : dough[1]} opacity={0.75} />
      ))}
      {sauce && <Place x={200} y={200} live={live}><circle r={137} fill={sauce.ing.look.c[0]} /><Strokes n={30} radius={126} c={[sauce.ing.look.c[1]]} len={12} w={6} rand={rng(sauce.id)} /></Place>}
      {cheeses.map((p) => (
        <Place key={p.key} x={200} y={200} live={live}>
          {p.id === 'mozzarella' && <g opacity={0.92}><path d="M-118 -28C-104 -96 -20 -128 46 -108C112 -92 132 -10 104 48C80 108 0 126 -58 102C-112 80 -130 30 -118 -28Z" fill="#fbe3a2" /><path d="M-92 -20C-82 -74 -16 -96 36 -82C88 -70 100 -6 78 38C58 82 0 94 -44 76C-86 60 -100 22 -92 -20Z" fill="#ffefc4" /></g>}
          <Scatter look={p.ing.look} radius={104} seed={p.id} many={p.id === 'cheddar' ? 3 : p.n} />
        </Place>
      ))}
      {toppings.map((p, i) => (
        <Place key={p.key} x={200} y={200} live={live}>
          <Scatter look={p.ing.look} radius={112} seed={p.id + i} many={p.n > 1 ? 1.6 : 1} finish={p.ing.role === 'finish'} />
        </Place>
      ))}
    </>
  )
}

function Layer({ s, seed }: { s: SideLook; seed: string }) {
  const [a, b, c] = s.c
  const { h } = s
  const rand = rng(seed)
  switch (s.k) {
    case 'patty':
      return (
        <>
          <rect x={-122} width={244} height={h} rx={h / 2} fill={b} />
          <rect x={-120} width={240} height={h * 0.8} rx={h * 0.4} fill={a} />
          <g transform={`translate(0 ${h * 0.5})`}><g transform="scale(1 .1)"><Strokes n={34} radius={108} c={[c, b]} len={5} w={5} rand={rand} /></g></g>
          <path d={`M-104 ${h * 0.22}H60`} stroke={c} strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
        </>
      )
    case 'melt':
      return (
        <>
          <path d={`M-126 0H126V${h}L92 ${h}L70 ${h + 17}Q64 ${h + 21} 58 ${h + 17}L36 ${h}H-22L-46 ${h + 21}Q-52 ${h + 25} -58 ${h + 21}L-82 ${h}H-126Z`} fill={b} />
          <path d={`M-126 0H126V${h - 2}L90 ${h - 2}L68 ${h + 13}Q64 ${h + 16} 59 ${h + 13}L36 ${h - 2}H-24L-48 ${h + 17}Q-52 ${h + 20} -57 ${h + 17}L-82 ${h - 2}H-126Z`} fill={a} />
          <path d="M-118 2.5H70" stroke={c} strokeWidth={3} strokeLinecap="round" />
        </>
      )
    case 'wavy': {
      const wave = (y: number, amp: number) => Array.from({ length: 9 }, (_, i) => `q15 ${i % 2 ? -amp : amp} 30 0`).join('') + `V${-y}`
      return (
        <>
          <path d={`M-135 2V${h}${wave(0, 17)}V2Z`} fill={b} />
          <path d={`M-135 0V${h - 4}${wave(0, 15)}V0Z`} fill={a} />
          <path d={`M-122 ${h * 0.35}q15 7 30 0t30 0t30 0t30 0t30 0t30 0t30 0`} stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      )
    }
    case 'slab':
      return [-60, 60].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x={-58} width={116} height={h} rx={h / 2} fill={b} />
          <rect x={-55} y={1} width={110} height={h * 0.7} rx={h * 0.35} fill={a} />
          <path d={`M-42 ${h * 0.32}H20`} stroke={c} strokeWidth={2.6} strokeLinecap="round" />
        </g>
      ))
    case 'rings':
      return [-76, 0, 76].map((x) => (
        <g key={x}><ellipse cx={x} cy={h / 2} rx={46} ry={h / 2} fill={a} stroke={b} strokeWidth={2.4} /><ellipse cx={x} cy={h / 2} rx={28} ry={h / 4} fill={c} stroke={b} strokeWidth={1.2} /></g>
      ))
    case 'sauce':
      return (
        <>
          <path d={`M-112 0H112Q118 ${h} 104 ${h}Q98 ${h + 15} 90 ${h}H24Q17 ${h + 21} 9 ${h}H-58Q-66 ${h + 14} -74 ${h}H-104Q-118 ${h} -112 0Z`} fill={a} />
          <path d="M-96 2.5H40" stroke={b} strokeWidth={2.6} strokeLinecap="round" />
        </>
      )
    case 'egg':
      return (
        <>
          <path d={`M-128 ${h}Q-134 2 -104 4Q-60 -5 0 0Q62 -6 106 3Q136 3 126 ${h}Q96 ${h + 9} 60 ${h}Q20 ${h + 7} -30 ${h}Q-84 ${h + 10} -128 ${h}Z`} fill={b} />
          <path d="M-122 10Q-124 3 -102 5Q-60 -3 0 1Q62 -4 104 4Q126 4 120 10Q60 6 0 9Q-60 5 -122 10Z" fill={a} />
          <path d="M-32 4Q-28 -16 0 -16Q28 -16 32 4Z" fill={c} /><path d="M-18 -5Q-12 -11 0 -11" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />
        </>
      )
    case 'bacon':
      return (
        <g fill="none" strokeLinecap="round" transform={`translate(0 ${h / 2})`}>
          {[[0, 11, c], [0, 8, a], [-1, 2.6, b]].map(([y, w, col], i) => (
            <path key={i} d={`M-130 ${y}q22 -11 43 0t43 0t43 0t43 0t43 0t43 0`} stroke={col as string} strokeWidth={w as number} />
          ))}
        </g>
      )
    default:
      return null
  }
}

function Burger({ picks, live }: { picks: string[]; live?: boolean }) {
  const bun = picks.map((p) => ingredients[p]).find((i) => i?.side?.k === 'bun')?.side?.c ?? ['#e8a24c', '#b86f22', '#ffd193']
  const seen: Record<string, number> = {}
  const layers = picks.flatMap((id) => {
    const ing = ingredients[id]
    if (!ing?.side || ing.side.k === 'bun') return []
    seen[id] = (seen[id] ?? 0) + 1
    return [{ key: `${id}${seen[id]}`, s: ing.side }]
  })
  const height = layers.reduce((n, l) => n + l.s.h, 0)
  const scale = Math.min(1.12, 226 / (height + 60))
  let y = 0
  return (
    <>
      <ellipse cx={200} cy={352} rx={176} ry={26} fill="#0b1440" opacity={0.16} />
      <ellipse cx={200} cy={341} rx={176} ry={26} fill="#1a37b8" />
      <ellipse cx={200} cy={337} rx={166} ry={22} fill="#fbfcff" />
      <ellipse cx={200} cy={338} rx={126} ry={13} fill="#d9dfee" />
      <g transform={`translate(200 336) scale(${scale})`}>
        <path d="M-124 -34H124V-24Q124 0 92 0H-92Q-124 0 -124 -24Z" fill={bun[1]} />
        <path d="M-124 -34H124V-28Q122 -8 92 -8H-92Q-122 -8 -124 -28Z" fill={bun[0]} />
        <path d="M-124 -36H124V-30H-124Z" fill={bun[2]} />
        {layers.map(({ key, s }) => {
          y += s.h
          return <Place key={key} x={0} y={-34 - y} live={live}><Layer s={s} seed={key} /></Place>
        })}
        <Place x={0} y={-34 - height} live={live}>
          <path d="M-126 0C-134 -62 -76 -100 0 -100C76 -100 134 -62 126 0Q126 6 118 6H-118Q-126 6 -126 0Z" fill={bun[1]} />
          <path d="M-124 -3C-130 -62 -74 -97 0 -97C74 -97 130 -62 124 -3Q60 3 0 3Q-60 3 -124 -3Z" fill={bun[0]} />
          <path d="M-98 -42C-82 -70 -46 -82 -14 -84" stroke={bun[2]} strokeWidth={11} strokeLinecap="round" fill="none" />
          {picks.includes('sesame-bun') && [[-58, -52, 20], [-24, -70, -14], [12, -58, 24], [46, -72, -20], [70, -46, 34], [-86, -26, -30], [-30, -36, 12], [30, -32, -24], [92, -22, 20]].map(([x, yy, a], i) => (
            <ellipse key={i} cx={x} cy={yy} rx={6.5} ry={3.6} transform={`rotate(${a} ${x} ${yy})`} fill="#fff1cf" stroke={bun[1]} strokeWidth={0.8} />
          ))}
        </Place>
      </g>
    </>
  )
}

function Taco({ parts, live, id }: { parts: Part[]; live?: boolean; id: string }) {
  const shell = parts.find((p) => p.ing.role === 'base')?.ing.look.c ?? ['#f5c552', '#cf9124', '#ffe39b']
  const fill = parts.filter((p) => p.ing.role !== 'base')
  const slots = Math.max(9, fill.length * 2)
  const one = (key: string) => (
    <g key={key}>
      <path d="M-104 34A104 104 0 0 1 104 34Z" fill={shell[1]} />
      {fill.map((p, f) => (
        <Place key={p.key} x={0} y={0} live={live}>
          {Array.from({ length: slots }, (_, i) => i).filter((i) => i % fill.length === f).map((i) => {
            const t = Math.PI * (1.07 + (0.86 * i) / (slots - 1))
            return <g key={i} transform={`translate(${Math.cos(t) * 88} ${34 + Math.sin(t) * 93})`}><Heap look={p.ing.look} radius={p.ing.role === 'finish' ? 12 : 23} seed={p.id + i} /></g>
          })}
        </Place>
      ))}
      <g transform="translate(0 6) rotate(2)">
        <path d="M-105 30A105 97 0 0 1 105 30Q105 38 95 38H-95Q-105 38 -105 30Z" fill={shell[1]} />
        <path d="M-102 28A102 93 0 0 1 102 28Q102 34 95 34H-95Q-102 34 -102 28Z" fill={shell[0]} />
        <g clipPath={`url(#${id}t)`}><g transform="translate(0 -10) scale(1 .7)"><Strokes n={22} radius={84} c={[shell[2], shell[1] + '88']} len={3} w={8} rand={rng(key + 'x')} /></g></g>
        <path d="M-84 -8A92 86 0 0 1 -26 -53" stroke={shell[2]} strokeWidth={7} strokeLinecap="round" fill="none" />
      </g>
    </g>
  )
  return (
    <>
      <defs><clipPath id={`${id}t`}><path d="M-98 26A98 90 0 0 1 98 26Z" /></clipPath></defs>
      <ellipse cx={200} cy={352} rx={186} ry={26} fill="#0b1440" opacity={0.16} />
      <ellipse cx={200} cy={341} rx={186} ry={27} fill="#1a37b8" />
      <ellipse cx={200} cy={337} rx={176} ry={23} fill="#fbfcff" />
      <g transform="translate(262 206) scale(.94)">{one('back')}</g>
      <g transform="translate(150 280) scale(1.16)">{one('front')}</g>
    </>
  )
}

function blend(colors: string[]) {
  const n = colors.map((c) => parseInt(c.slice(1, 7), 16))
  const avg = (shift: number) => Math.round(n.reduce((s, v) => s + ((v >> shift) & 255), 0) / n.length)
  return `rgb(${avg(16)},${avg(8)},${avg(0)})`
}

function Smoothie({ parts, live, id }: { parts: Part[]; live?: boolean; id: string }) {
  const base = parts.find((p) => p.ing.role === 'base')
  const fruit = parts.filter((p) => p.ing.role === 'main' || p.ing.role === 'side')
  const tops = parts.filter((p) => p.ing.role === 'finish')
  const baseC = base?.ing.look.c[0] ?? '#eef1f8'
  // Fruit colours count double, the way a blender would have it.
  const strong = parts.filter((p) => p.ing.role === 'main').flatMap((p) => [p.ing.look.c[0], p.ing.look.c[0]])
  const deep = blend([baseC, ...strong, ...fruit.map((p) => p.ing.look.c[0])])
  const light = blend([baseC, baseC, ...(strong.length ? [strong[0]] : [])])
  const shown = fruit.filter((p) => p.ing.look.k !== 'drizzle').slice(0, 4)
  const glass = 'M112 92H288L266 338Q264 352 248 352H152Q136 352 134 338Z'
  return (
    <>
      <defs>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={light} /><stop offset=".55" stopColor={deep} /><stop offset="1" stopColor={deep} /></linearGradient>
        <clipPath id={`${id}c`}><path d={glass} /></clipPath>
      </defs>
      <ellipse cx={204} cy={354} rx={104} ry={17} fill="#0b1440" opacity={0.18} />
      <path d="M236 122L268 18" stroke="#fff" strokeWidth={15} strokeLinecap="round" /><path d="M236 122L268 18" stroke="#1a37b8" strokeWidth={15} strokeDasharray="13 13" />
      <path d={glass} fill="#dfe6f6" />
      <g clipPath={`url(#${id}c)`}>
        <path d="M100 124H300V360H100Z" fill={`url(#${id}l)`} />
        {shown.map((p, i) => (
          <Place key={p.key} x={[166, 236, 176, 232][i]} y={[296, 262, 214, 186][i]} live={live}>
            <g opacity={0.92}><Heap look={p.ing.look} radius={33} seed={p.id} /></g>
          </Place>
        ))}
        {base && (base.ing.look.c[0] === '#8e1238' || base.id === 'orange-juice') && [[150, 128, -14], [204, 122, 10], [240, 134, 24]].map(([x, y, a], i) => (
          <rect key={i} x={x} y={y} width={36} height={36} rx={7} transform={`rotate(${a} ${x + 18} ${y + 18})`} fill="#fff" opacity={0.42} />
        ))}
        <path d="M134 128L152 332" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.4} />
      </g>
      <ellipse cx={200} cy={124} rx={85} ry={13} fill={light} /><ellipse cx={200} cy={122} rx={78} ry={9} fill="#fff" opacity={0.35} />
      {tops.map((p, i) => <Place key={p.key} x={200} y={120} live={live}><g transform="scale(1 .38)"><Heap look={p.ing.look} radius={66 - i * 12} seed={p.id} /></g></Place>)}
      <path d={glass} fill="none" stroke="#1a37b8" strokeOpacity={0.9} strokeWidth={5} strokeLinejoin="round" />
      <path d="M108 92H292" stroke="#1a37b8" strokeWidth={9} strokeLinecap="round" />
    </>
  )
}

/** Draws any dish from its ingredients. One renderer for menus, baskets, tickets and the Studio. */
export const DishArt = memo(function DishArt({ format, picks, live, className, title }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const parts = collapse(picks)
  return (
    <svg viewBox="0 0 400 400" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {(format === 'bowl' || format === 'salad') && <Bowl parts={parts} live={live} id={id} />}
      {format === 'pizza' && <Pizza parts={parts} live={live} id={id} />}
      {format === 'burger' && <Burger picks={picks} live={live} />}
      {format === 'taco' && <Taco parts={parts} live={live} id={id} />}
      {format === 'smoothie' && <Smoothie parts={parts} live={live} id={id} />}
    </svg>
  )
}, (a, b) => a.format === b.format && a.live === b.live && a.className === b.className && a.title === b.title && a.picks.join() === b.picks.join())

/** A single ingredient, for the Studio tray and tickets. `stacked` shows it side-on, as in a burger. */
export const IngredientArt = memo(function IngredientArt({ id, stacked, className }: { id: string; stacked?: boolean; className?: string }) {
  const { look, side } = ingredients[id]
  if (side && (side.k === 'bun' || (stacked && ['patty', 'melt', 'bacon'].includes(side.k)))) {
    return (
      <svg viewBox="-140 -80 280 160" className={className} aria-hidden>
        {side.k === 'bun' ? (
          <g transform="translate(0 44) scale(.95)"><path d="M-126 0C-134 -62 -76 -100 0 -100C76 -100 134 -62 126 0Q126 6 118 6H-118Q-126 6 -126 0Z" fill={side.c[1]} /><path d="M-124 -3C-130 -62 -74 -97 0 -97C74 -97 130 -62 124 -3Q60 3 0 3Q-60 3 -124 -3Z" fill={side.c[0]} /><path d="M-98 -42C-82 -70 -46 -82 -14 -84" stroke={side.c[2]} strokeWidth={11} strokeLinecap="round" fill="none" /></g>
        ) : (
          <g transform={side.k === 'patty' ? 'translate(0 -34) scale(1 2.4)' : `translate(0 ${-side.h * 1.6}) scale(1 2.4)`}><Layer s={side} seed={id} /></g>
        )}
      </svg>
    )
  }
  const disc = look.k === 'round' && look.r === 30
  return (
    <svg viewBox="-60 -60 120 120" className={className} aria-hidden>
      {disc ? <g transform="scale(1.6)"><Pieces look={look} spots={[{ x: 0, y: 0, a: 0 }]} rand={rng(id)} /></g> : <Heap look={look} radius={look.k === 'fish' ? 38 : 48} seed={id} />}
    </svg>
  )
})
