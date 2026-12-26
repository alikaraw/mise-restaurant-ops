import type { Status } from '../schedule/scheduleApi'
import type { PayPeriod, WorkerDay } from './workerDetailsApi'

// The monthly calculations, without React, so other pages (Home, Accountant) can use them too.

export type MonthSummary = Record<Status, number> & { cash: number; credit: number }

/** Counts and tips up to today. Absences planned for later in the month aren't counted yet. */
export function summarizeMonth(days: WorkerDay[], today: string): MonthSummary {
  const summary: MonthSummary = { worked: 0, vacation: 0, sick: 0, absent: 0, cash: 0, credit: 0 }
  for (const { day, status, cash, credit } of days) {
    if (day > today) continue
    if (status) summary[status] += 1
    summary.cash += cash
    summary.credit += credit
  }
  return summary
}

/** The pay that counted on a day. A day before the first pay row uses that first row. */
function payOn(history: PayPeriod[], day: string): PayPeriod {
  return history.find((pay) => pay.valid_from <= day) ?? history[history.length - 1]
}

export type PayEstimate =
  | { kind: 'amount'; agorot: number; explanation: string }
  /** Can't be calculated; reason says why */
  | { kind: 'none'; reason: string }

/** Estimated pay for the month: worked days only, without vacation, sick pay or tips. */
export function estimatePay(days: WorkerDay[], history: PayPeriod[], today: string): PayEstimate {
  if (history.length === 0) return { kind: 'none', reason: 'לא נקבע שכר לעובד' }
  const pastDays = days.filter(({ day, status }) => day <= today && status)
  if (pastDays.length === 0) return { kind: 'none', reason: 'אין ימים רשומים בחודש הזה' }

  const types = new Set(pastDays.map(({ day }) => payOn(history, day).pay_type))
  if (types.size > 1) return { kind: 'none', reason: 'סוג השכר השתנה באמצע החודש, צריך לחשב ידנית' }

  if (types.has('global')) {
    const lastDay = pastDays[pastDays.length - 1].day
    return { kind: 'amount', agorot: payOn(history, lastDay).amount_agorot, explanation: 'שכר חודשי מלא' }
  }

  const worked = pastDays.filter(({ status }) => status === 'worked')
  return {
    kind: 'amount',
    agorot: worked.reduce((sum, { day }) => sum + payOn(history, day).amount_agorot, 0),
    explanation: 'ימי עבודה בלבד, בלי חופש ומחלה',
  }
}
