import { market } from '@/config/market'
import type { Kitchen } from '@/types'
import { sameDay, time } from './format'

const MIN = 60_000
const DAY = 1440
const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const parts = new Intl.DateTimeFormat('en-US', {
  timeZone: market.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

/** Weekday and minutes since midnight in the market's time zone, whatever the device is set to. */
export function localClock(ms: number) {
  const p = Object.fromEntries(parts.formatToParts(ms).map((x) => [x.type, x.value]))
  return { weekday: names.indexOf(p.weekday), minutes: Number(p.hour) * 60 + Number(p.minute) }
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** The day's window in minutes; close is past 1440 when the kitchen shuts after midnight. */
function windowFor(hours: Kitchen['hours'], weekday: number) {
  const h = hours[weekday]
  if (!h) return null
  const open = toMinutes(h[0])
  const close = toMinutes(h[1])
  return { open, close: close <= open ? close + DAY : close }
}

const alwaysOpen = (hours: Kitchen['hours']) => hours.every((h) => h?.[0] === '00:00' && h[1] === '24:00')

export function isOpenAt(hours: Kitchen['hours'], ms: number) {
  const { weekday, minutes } = localClock(ms)
  const today = windowFor(hours, weekday)
  const yesterday = windowFor(hours, (weekday + 6) % 7)
  return (
    Boolean(today && minutes >= today.open && minutes < today.close) ||
    Boolean(yesterday && minutes + DAY < yesterday.close)
  )
}

export function openStatus(hours: Kitchen['hours'], now = Date.now()): { open: boolean; label: string } {
  if (alwaysOpen(hours)) return { open: true, label: 'Open 24 hours' }
  const { weekday, minutes } = localClock(now)
  const start = now - (now % MIN)
  if (isOpenAt(hours, now)) {
    const yesterday = windowFor(hours, (weekday + 6) % 7)
    const today = windowFor(hours, weekday)
    const close = yesterday && minutes + DAY < yesterday.close ? yesterday.close - DAY : today!.close
    return { open: true, label: `Open until ${time(start + (close - minutes) * MIN)}` }
  }
  for (let d = 0; d < 8; d++) {
    const w = windowFor(hours, (weekday + d) % 7)
    const ahead = w ? w.open + d * DAY - minutes : -1
    if (ahead > 0) {
      const at = start + ahead * MIN
      const prefix = sameDay(at, now) ? '' : sameDay(at, now + DAY * MIN) ? 'tomorrow ' : `${names[(weekday + d) % 7]} `
      return { open: false, label: `Opens ${prefix}${time(at)}` }
    }
  }
  return { open: false, label: 'Closed' }
}

/** Half-hour arrival slots the kitchen can meet, over the next two days. */
export function slots(kitchen: Pick<Kitchen, 'hours'>, leadMinutes: number, now = Date.now()) {
  const step = 30 * MIN
  const first = Math.ceil((now + (leadMinutes + 15) * MIN) / step) * step
  const out: number[] = []
  for (let t = first; t < now + 2 * DAY * MIN && out.length < 48; t += step) {
    if (isOpenAt(kitchen.hours, t - leadMinutes * MIN)) out.push(t)
  }
  return out
}
