import { market } from '@/config/market'

const number = new Intl.NumberFormat(market.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const money = (minor: number) => `${minor < 0 ? '−' : ''}${market.currencySymbol}${number.format(Math.abs(minor) / 100)}`

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: market.timeZone, hour: '2-digit', minute: '2-digit' })
const day = new Intl.DateTimeFormat('en-GB', { timeZone: market.timeZone, weekday: 'short', day: 'numeric', month: 'short' })
export const time = (ms: number) => clock.format(ms)
export const date = (ms: number) => day.format(ms)
export const sameDay = (a: number, b: number) => day.format(a) === day.format(b)
/** "Today 18:30", "Tomorrow 09:00" or "Fri 2 Jan 12:00". */
export const when = (ms: number, now = Date.now()) =>
  `${sameDay(ms, now) ? 'Today' : sameDay(ms, now + 864e5) ? 'Tomorrow' : date(ms)} ${time(ms)}`

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')
export const uid = () => Math.random().toString(36).slice(2, 10)
/** Lowercase with accents and apostrophes removed, for search. */
export const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase()
