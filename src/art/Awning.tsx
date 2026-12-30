import { useId } from 'react'
import { cx } from '@/lib/format'

/** The market-stall awning. Each kitchen wears its own two colours. */
export function Awning({ colors, stripe = 30, height = 54, className }: { colors: [string, string]; stripe?: number; height?: number; className?: string }) {
  const id = useId()
  const r = stripe / 2
  const flap = (x: number) => `M${x} 0h${stripe}v${height - r}a${r} ${r} 0 0 1-${stripe} 0z`
  return (
    <svg className={cx('block w-full', className)} height={height + 4} aria-hidden>
      <defs>
        <pattern id={id} width={stripe * 2} height={height + 4} patternUnits="userSpaceOnUse">
          <path d={flap(0) + flap(stripe)} transform="translate(0 4)" fill="#0b1440" opacity={0.13} />
          <path d={flap(0)} fill={colors[0]} />
          <path d={flap(stripe)} fill={colors[1]} />
          <path d={`M0 0h${stripe * 2}v7H0z`} fill="#0b1440" opacity={0.1} />
        </pattern>
      </defs>
      <rect width="100%" height={height + 4} fill={`url(#${id})`} />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-2', className)}>
      <svg viewBox="0 0 44 40" className="h-8 w-9" aria-hidden>
        <path d="M0 0h14.67v20a7.33 7.33 0 0 1-14.67 0z" fill="#1a37b8" /><path d="M14.67 0h14.66v20a7.33 7.33 0 0 1-14.66 0z" fill="#ffc42e" /><path d="M29.33 0H44v20a7.33 7.33 0 0 1-14.67 0z" fill="#1a37b8" />
        <path d="M4 36h36" stroke="#131a33" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <span className="display text-[1.35rem]">BAZAR</span>
    </span>
  )
}
