import { Minus, Plus, Star, X } from 'lucide-react'
import { Dialog as RD, Switch as RS } from 'radix-ui'
import { useEffect, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cx } from '@/lib/format'

const variants = {
  primary: 'bg-cobalt text-white hover:bg-cobalt-deep disabled:bg-[#a9b3d3]',
  sun: 'bg-sun text-ink hover:bg-[#ffb700] disabled:opacity-60',
  quiet: 'bg-cobalt-soft text-cobalt-deep hover:bg-[#d5defa] disabled:opacity-50',
  outline: 'border-[1.5px] border-line bg-card text-ink hover:border-cobalt disabled:opacity-50',
  danger: 'bg-pepper-soft text-pepper hover:bg-[#fbd8cf] disabled:opacity-50',
}
const sizes = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5', lg: 'h-13 px-6 text-lg' }
interface Look { variant?: keyof typeof variants; size?: keyof typeof sizes }
const buttonClass = ({ variant = 'primary', size = 'md' }: Look, className?: string) =>
  cx('inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition-[background,border-color,transform] active:scale-[.98]', variants[variant], sizes[size], className)

export const Button = ({ variant, size, className, type = 'button', ...p }: Look & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type={type} className={buttonClass({ variant, size }, className)} {...p} />
)
export const ButtonLink = ({ variant, size, className, ...p }: Look & LinkProps & { className?: string }) => (
  <Link className={buttonClass({ variant, size }, className)} {...p} />
)

export const IconButton = ({ label, className, ...p }: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" aria-label={label} title={label} className={cx('grid shrink-0 place-items-center rounded-full transition-colors hover:bg-cobalt-soft disabled:opacity-35 disabled:hover:bg-transparent', !className?.includes('size-') && 'size-10', className)} {...p} />
)

/** A centred dialog on large screens, a bottom sheet on phones, or a drawer from the right. */
export function Dialog({ open, onClose, title, description, children, footer, side = 'center', wide }: {
  open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode; footer?: ReactNode; side?: 'center' | 'right'; wide?: boolean
}) {
  return (
    <RD.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <RD.Portal>
        <RD.Overlay className="anim-fade fixed inset-0 z-50 bg-[#0b1440]/50" />
        <RD.Content
          // Focus the dialog itself: screen readers get its title and no control is ringed.
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }}
          tabIndex={-1}
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cx(
            'fixed z-50 flex flex-col bg-card shadow-2xl focus:outline-none',
            side === 'right'
              ? 'anim-slide inset-y-0 right-0 w-full max-w-[440px]'
              : cx('anim-rise inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[88dvh] sm:rounded-3xl', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'),
          )}
        >
          <div className="flex items-start gap-3 px-5 pt-5 pb-3 sm:px-6">
            <div className="min-w-0 flex-1">
              <RD.Title className="text-xl font-bold">{title}</RD.Title>
              {description && <RD.Description className="mt-1 text-muted">{description}</RD.Description>}
            </div>
            <RD.Close asChild><IconButton label="Close" className="-mt-1 -mr-2"><X size={20} /></IconButton></RD.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
          {footer && <div className="border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">{footer}</div>}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  )
}

export function Field({ label, error, hint, className, ...p }: { label: string; error?: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  const note = error ?? hint
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={note ? `${id}n` : undefined} {...p} />
      {note && <p id={`${id}n`} className={cx('mt-1.5 text-sm', error ? 'font-medium text-pepper' : 'text-muted')}>{note}</p>}
    </div>
  )
}

export function Segmented<T extends string>({ label, value, options, onChange, className }: {
  label: string; value: T; options: { value: T; label: ReactNode; disabled?: boolean }[]; onChange: (v: T) => void; className?: string
}) {
  const name = useId()
  return (
    <div role="radiogroup" aria-label={label} className={cx('flex rounded-full bg-cobalt-soft p-1', className)}>
      {options.map((o) => (
        <label key={o.value} className={cx('relative flex-1 rounded-full px-4 py-2 text-center text-sm font-semibold whitespace-nowrap transition-colors has-focus-visible:outline-3 has-focus-visible:outline-cobalt', value === o.value ? 'bg-card text-ink shadow-sm' : 'text-cobalt-deep', o.disabled && 'opacity-50')}>
          <input type="radio" name={name} className="absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0" checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </div>
  )
}

/** A selectable row for one-of-many or some-of-many choices. */
export function Choice({ type, name, checked, onChange, disabled, children, aside }: {
  type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; disabled?: boolean; children: ReactNode; aside?: ReactNode
}) {
  return (
    <label className={cx('flex items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 transition-colors', checked ? 'border-cobalt bg-[#f3f6ff]' : 'border-line bg-card hover:border-[#b9c4e6]', disabled && 'opacity-50')}>
      <input type={type} name={name} checked={checked} disabled={disabled} onChange={onChange} className="size-4.5 shrink-0 accent-cobalt" />
      <span className="min-w-0 flex-1">{children}</span>
      {aside && <span className="shrink-0 text-sm text-muted tabular-nums">{aside}</span>}
    </label>
  )
}

export function Stepper({ value, onChange, min = 0, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="inline-flex items-center rounded-full border-[1.5px] border-line bg-card" role="group" aria-label={`Quantity of ${label}`}>
      <IconButton label={value - 1 < 1 && min === 0 ? `Remove ${label}` : `One less ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="size-9"><Minus size={16} /></IconButton>
      <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <IconButton label={`One more ${label}`} disabled={value >= 20} onClick={() => onChange(value + 1)} className="size-9"><Plus size={16} /></IconButton>
    </div>
  )
}

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  const id = useId()
  return (
    <div className="flex items-center gap-3">
      <RS.Root id={id} checked={checked} onCheckedChange={onChange} className="relative h-7 w-12 shrink-0 rounded-full bg-[#aab3cc] transition-colors data-[state=checked]:bg-leaf">
        <RS.Thumb className="block size-5 translate-x-1 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-6" />
      </RS.Root>
      <label htmlFor={id} className="leading-tight"><span className="font-semibold">{label}</span>{hint && <span className="block text-sm text-muted">{hint}</span>}</label>
    </div>
  )
}

export const Chip = ({ active, className, ...p }: { active?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" aria-pressed={active} className={cx('inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-sm font-semibold whitespace-nowrap transition-colors', active ? 'border-ink bg-ink text-white' : 'border-line bg-card hover:border-cobalt', className)} {...p} />
)

const tones = { info: 'bg-cobalt-soft text-cobalt-deep', good: 'bg-leaf-soft text-leaf', warn: 'bg-sun-soft text-[#6b4a00]', bad: 'bg-pepper-soft text-pepper', plain: 'bg-ground text-muted' }
export const Badge = ({ tone = 'info', children }: { tone?: keyof typeof tones; children: ReactNode }) => (
  <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[.8125rem] font-semibold whitespace-nowrap', tones[tone])}>{children}</span>
)
export const Note = ({ tone = 'info', children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) => (
  <div className={cx('rounded-xl px-4 py-3 text-[.9375rem]', tones[tone], className)}>{children}</div>
)

export const Rating = ({ value, count }: { value: number; count?: number }) => (
  <span className="inline-flex items-center gap-1 font-semibold"><Star size={15} className="fill-sun text-[#d99a00]" aria-hidden /><span className="sr-only">Rated </span>{value.toFixed(1)}{count !== undefined && <span className="font-normal text-muted">({count.toLocaleString('en-GB')})</span>}</span>
)

export function Empty({ art, title, children, action }: { art?: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-14 text-center">
      {art && <div className="mb-5 w-44">{art}</div>}
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-muted">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export const Skeleton = ({ className }: { className?: string }) => <div className={cx('animate-pulse rounded-card bg-[#e3e8f4]', className)} aria-hidden />

export function useTitle(title: string) {
  useEffect(() => { document.title = `${title} | BAZAR` }, [title])
}
