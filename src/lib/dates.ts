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
const timeFormat = new Intl.DateTimeFormat('he-IL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: ISRAEL })

/** "2026-12-16" → "16.12" */
export function formatDayMonth(day: string) {
  const [, month, date] = day.split('-')
  return `${Number(date)}.${Number(month)}`
}

/** "2026-12-16" → "רביעי 16.12" */
export function formatShortDay(day: string) {
  const weekday = weekdayFormat.format(dayToDate(day)).replace('יום ', '')
  return `${weekday} ${formatDayMonth(day)}`
}

/** "2026-12-16" → "יום רביעי, 16 בדצמבר" */
export function formatLongDay(day: string) {
  return longFormat.format(dayToDate(day))
}

/** ISO timestamp → "21:15" in Israel time */
export function formatTime(timestamp: string) {
  return timeFormat.format(new Date(timestamp))
}
