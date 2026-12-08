/** Due dates are calendar dates, parsed as local dates to avoid UTC shifts. */

const DAY_MS = 24 * 60 * 60 * 1000
const LOCALE = 'en-GB'

/** "2026-12-24" → local Date at midnight. */
export function parseCalendarDate(value: string): Date {
  const [y = 0, m = 1, d = 1] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Local Date → "2026-12-24". */
export function toCalendarDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const dateFormatter = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })
const longDateFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** "2026-12-24" → "24 Dec 2026". */
export function formatCalendarDate(value: string): string {
  return dateFormatter.format(parseCalendarDate(value))
}

/** ISO timestamp → "24 Dec 2026". */
export function formatTimestamp(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

/** → "Tuesday, 8 December 2026". */
export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date)
}

/** Whole days from today until the date (negative = in the past). */
export function daysUntil(value: string, today: Date = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((parseCalendarDate(value).getTime() - start.getTime()) / DAY_MS)
}
