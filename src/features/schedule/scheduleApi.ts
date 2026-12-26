import { dayOfWeek } from '../../lib/dates'
import { supabase } from '../../lib/supabase'

/** Everything the app does with the schedule tables (see supabase/sql/004_schedule.sql). No React here. */

export type Status = 'worked' | 'vacation' | 'sick' | 'absent'

export const statusLabels: Record<Status, string> = {
  worked: 'עבד',
  vacation: 'חופש',
  sick: 'מחלה',
  absent: 'היעדרות',
}

export const statuses = Object.keys(statusLabels) as Status[]

/** One worker on one day, as saved. */
export type Entry = {
  worker_id: string
  status: Status
  cash_tips_agorot: number
  note: string
}

export type SavedDay = {
  /** null = follow the regular work days */
  is_open: boolean | null
  note: string
}

export type CreditTips = { sum: number; count: number }

/** Everything saved for one week. The keys are days ("YYYY-MM-DD"), and inside them worker ids. */
export type WeekData = {
  /** Only days that were saved. A missing day = not filled yet. */
  days: Map<string, SavedDay>
  entries: Map<string, Map<string, Entry>>
  /** Credit card tips, added up from the Tips page */
  credit: Map<string, Map<string, CreditTips>>
}

const LOAD_ERROR = 'לא הצלחנו לטעון את לוח העבודה, נסה שוב'
const SAVE_ERROR = 'השמירה נכשלה, נסה שוב'

/** The regular work days: 0 = Sunday ... 6 = Saturday. */
export async function getWorkDays(): Promise<number[]> {
  const { data, error } = await supabase.from('work_settings').select('work_days').single()
  if (error) throw new Error(LOAD_ERROR)
  return data.work_days as number[]
}

type TipRow = { tip_date: string; worker_id: string; amount_agorot: number }

// Supabase returns at most 1000 rows per request, so keep asking until a page comes back short.
export async function listTipRows(from: string, to: string, workerId?: string): Promise<TipRow[]> {
  const pageSize = 1000
  const rows: TipRow[] = []
  for (;;) {
    let query = supabase
      .from('tips')
      .select('tip_date, worker_id, amount_agorot')
      .gte('tip_date', from)
      .lte('tip_date', to)
    if (workerId) query = query.eq('worker_id', workerId)
    const { data, error } = await query.order('id').range(rows.length, rows.length + pageSize - 1)
    if (error) throw new Error(LOAD_ERROR)
    rows.push(...(data as TipRow[]))
    if (data.length < pageSize) return rows
  }
}

export async function loadWeek(from: string, to: string): Promise<WeekData> {
  const [daysResult, entriesResult, tipRows] = await Promise.all([
    supabase.from('schedule_days').select('work_date, is_open, note').gte('work_date', from).lte('work_date', to),
    supabase
      .from('schedule_entries')
      .select('work_date, worker_id, status, cash_tips_agorot, note')
      .gte('work_date', from)
      .lte('work_date', to),
    listTipRows(from, to),
  ])
  if (daysResult.error || entriesResult.error) throw new Error(LOAD_ERROR)

  const week: WeekData = { days: new Map(), entries: new Map(), credit: new Map() }

  for (const { work_date, ...day } of daysResult.data) week.days.set(work_date, day)

  for (const { work_date, ...entry } of entriesResult.data) {
    const dayEntries = week.entries.get(work_date) ?? new Map<string, Entry>()
    dayEntries.set(entry.worker_id, entry as Entry)
    week.entries.set(work_date, dayEntries)
  }

  for (const tip of tipRows) {
    const dayCredit = week.credit.get(tip.tip_date) ?? new Map<string, CreditTips>()
    const current = dayCredit.get(tip.worker_id) ?? { sum: 0, count: 0 }
    dayCredit.set(tip.worker_id, { sum: current.sum + tip.amount_agorot, count: current.count + 1 })
    week.credit.set(tip.tip_date, dayCredit)
  }

  return week
}

/** Saves a whole day in one transaction. For a closed day pass no entries: the old ones are kept as they are. */
export async function saveDay(day: string, isOpen: boolean, note: string, entries: Entry[]): Promise<void> {
  const { error } = await supabase.rpc('save_schedule_day', {
    p_date: day,
    p_is_open: isOpen,
    p_note: note,
    p_entries: entries,
  })
  if (error) throw new Error(SAVE_ERROR)
}

/** "סימון כמה ימים". skipped = days left alone because they already have cash tips. */
export async function markRange(workerId: string, status: Status, from: string, to: string) {
  const { data, error } = await supabase
    .rpc('mark_schedule_range', { p_worker_id: workerId, p_status: status, p_from: from, p_to: to })
    .single<{ marked_days: number; skipped_days: number }>()
  if (error) throw new Error(SAVE_ERROR)
  return { marked: data.marked_days, skipped: data.skipped_days }
}

export type DayStatus = { isClosed: boolean; absentWorkerIds: Set<string> }

/** What the Tips page needs to know about a day: is the restaurant closed, and who isn't working. */
export async function getDayStatus(day: string): Promise<DayStatus> {
  const [workDays, dayResult, absentResult] = await Promise.all([
    getWorkDays(),
    supabase.from('schedule_days').select('is_open').eq('work_date', day).maybeSingle(),
    supabase.from('schedule_entries').select('worker_id').eq('work_date', day).neq('status', 'worked'),
  ])
  if (dayResult.error || absentResult.error) throw new Error(LOAD_ERROR)
  // Same rule as isOpenDay: what was saved for this date wins over the regular work days
  const isOpen = (dayResult.data?.is_open as boolean | null | undefined) ?? workDays.includes(dayOfWeek(day))
  return { isClosed: !isOpen, absentWorkerIds: new Set(absentResult.data.map((row) => row.worker_id as string)) }
}
