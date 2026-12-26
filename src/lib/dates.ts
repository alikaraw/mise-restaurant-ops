// Dates in the app are "YYYY-MM-DD" strings for a day, and ISO timestamps for a moment.
// The restaurant is in Israel, so "today" and times are always in Israel time, whatever the device says.

const ISRAEL = 'Asia/Jerusalem'

/** Today in Israel, e.g. "2026-12-16". (en-CA happens to format dates as YYYY-MM-DD.) */
export function todayInIsrael() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ISRAEL }).format(new Date())
}

// A "YYYY-MM-DD" day as a Date at noon UTC, so formatting it never slips to the day before or after.
function dayToDate(day: string) {
  return new Date(`${day}T12:00:00Z`)
}

const weekdayFormat = new Intl.DateTimeFormat('he-IL', { weekday: 'long', timeZone: 'UTC' })
const longFormat = new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const letterFormat = new Intl.DateTimeFormat('he-IL', { weekday: 'narrow', timeZone: 'UTC' })
const rangeFormat = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const timeFormat = new Intl.DateTimeFormat('he-IL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: ISRAEL })

/** "2026-12-16" → "16.12" */
export function formatDayMonth(day: string) {
  const [, month, date] = day.split('-')
  return `${Number(date)}.${Number(month)}`
}

/** "2026-12-16" → "רביעי" */
export function formatWeekday(day: string) {
  return weekdayFormat.format(dayToDate(day)).replace('יום ', '')
}

/** "2026-12-16" → "ד׳", for the narrow week strip on phones */
export function formatWeekdayLetter(day: string) {
  return letterFormat.format(dayToDate(day))
}

/** "2026-12-16" → "רביעי 16.12" */
export function formatShortDay(day: string) {
  return `${formatWeekday(day)} ${formatDayMonth(day)}`
}

/** "2026-12-16" → "יום רביעי, 16 בדצמבר" */
export function formatLongDay(day: string) {
  return longFormat.format(dayToDate(day))
}

/** "2026-12-13", "2026-12-18" → "13–18 בדצמבר 2026" (repeats the month or year only if they differ) */
export function formatDayRange(from: string, to: string) {
  return rangeFormat.formatRange(dayToDate(from), dayToDate(to))
}

/** ISO timestamp → "21:15" in Israel time */
export function formatTime(timestamp: string) {
  return timeFormat.format(new Date(timestamp))
}

/** Moves a day forward, or back with a negative number: ("2026-12-31", 1) → "2027-01-01" */
export function addDays(day: string, count: number) {
  const date = dayToDate(day)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

/** 0 = Sunday ... 6 = Saturday, the same numbers as work_settings.work_days in the database */
export function dayOfWeek(day: string) {
  return dayToDate(day).getUTCDay()
}

/** All 7 days of the week this day is in, Sunday to Saturday */
export function weekOf(day: string) {
  const sunday = addDays(day, -dayOfWeek(day))
  return Array.from({ length: 7 }, (_, index) => addDays(sunday, index))
}

// A month is a "YYYY-MM" string.

const monthFormat = new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric', timeZone: 'UTC' })

/** "2026-12" → "דצמבר 2026" */
export function formatMonth(month: string) {
  return monthFormat.format(dayToDate(`${month}-01`))
}

/** ("2026-12", 1) → "2027-01", or back with a negative number */
export function addMonths(month: string, count: number) {
  const date = dayToDate(`${month}-01`)
  date.setUTCMonth(date.getUTCMonth() + count)
  return date.toISOString().slice(0, 7)
}

/** First and last day of a month: "2026-02" → { from: "2026-02-01", to: "2026-02-28" } */
export function monthRange(month: string) {
  return { from: `${month}-01`, to: addDays(`${addMonths(month, 1)}-01`, -1) }
}

/** "2026-12-16" → "16.12.2026" */
export function formatFullDate(day: string) {
  return `${formatDayMonth(day)}.${day.slice(0, 4)}`
}
