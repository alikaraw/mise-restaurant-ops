import { addDays, dayOfWeek } from '../../lib/dates'
import { supabase } from '../../lib/supabase'
import { getWorkDays, listTipRows, type Status } from '../schedule/scheduleApi'
import type { CurrentPay, Worker } from './workersApi'

/** What the worker details page loads: one worker, their pay history, and one month of their days. */

const LOAD_ERROR = 'לא הצלחנו לטעון את פרטי העובד, נסה שוב'

export type PayPeriod = CurrentPay & {
  id: string
  /** This pay counts from this day, until the next one starts */
  valid_from: string
}

export type WorkerDetails = {
  worker: Worker
  /** Newest first. Empty without wages access. */
  payHistory: PayPeriod[]
}

/** One day of one worker. Days with nothing to show aren't in the list. */
export type WorkerDay = {
  day: string
  /** null = only tips are known (the day wasn't filled in the schedule, or the restaurant was closed) */
  status: Status | null
  cash: number
  credit: number
  note: string
}

/** Returns null if there is no such worker. */
export async function getWorkerDetails(id: string, includePay: boolean): Promise<WorkerDetails | null> {
  const [workerResult, payResult] = await Promise.all([
    supabase
      .from('workers')
      .select('id, id_number, first_name, last_name, display_name, active, created_at')
      .eq('id', id)
      .maybeSingle(),
    includePay
      ? supabase
          .from('worker_pay')
          .select('id, pay_type, amount_agorot, valid_from')
          .eq('worker_id', id)
          .order('valid_from', { ascending: false })
          .order('created_at', { ascending: false })
      : null,
  ])
  // 22P02 = the id in the address isn't a valid uuid, so there can't be such a worker
  if (workerResult.error?.code === '22P02') return null
  if (workerResult.error || payResult?.error) throw new Error(LOAD_ERROR)
  if (!workerResult.data) return null
  return { worker: workerResult.data as Worker, payHistory: (payResult?.data ?? []) as PayPeriod[] }
}

export async function loadWorkerDays(workerId: string, from: string, to: string): Promise<WorkerDay[]> {
  const [workDays, daysResult, entriesResult, tipRows] = await Promise.all([
    getWorkDays(),
    supabase.from('schedule_days').select('work_date, is_open').gte('work_date', from).lte('work_date', to),
    supabase
      .from('schedule_entries')
      .select('work_date, status, cash_tips_agorot, note')
      .eq('worker_id', workerId)
      .gte('work_date', from)
      .lte('work_date', to),
    listTipRows(from, to, workerId),
  ])
  if (daysResult.error || entriesResult.error) throw new Error(LOAD_ERROR)

  const savedDays = new Map(daysResult.data.map((row) => [row.work_date as string, row.is_open as boolean | null]))
  const entries = new Map(entriesResult.data.map((row) => [row.work_date as string, row]))
  const credit = new Map<string, number>()
  for (const tip of tipRows) credit.set(tip.tip_date, (credit.get(tip.tip_date) ?? 0) + tip.amount_agorot)

  const result: WorkerDay[] = []
  for (let day = from; day <= to; day = addDays(day, 1)) {
    // Same rules as the schedule: closed days don't count, and "worked" counts only once the day was saved
    const isOpen = savedDays.get(day) ?? workDays.includes(dayOfWeek(day))
    const entry = isOpen ? entries.get(day) : undefined
    const isCounted = entry && (savedDays.has(day) || entry.status !== 'worked')
    const row: WorkerDay = {
      day,
      status: isCounted ? (entry.status as Status) : null,
      cash: isCounted ? entry.cash_tips_agorot : 0,
      credit: credit.get(day) ?? 0,
      note: isCounted ? entry.note : '',
    }
    if (row.status || row.credit > 0) result.push(row)
  }
  return result
}
