import { supabase } from '../../lib/supabase'

/**
 * Everything the app does with workers and their pay, in one place.
 * No React here: pages and components call these functions.
 * Errors are thrown with a Hebrew message the UI can show as is.
 */

export type PayType = 'daily' | 'global'

/** One row of the workers table (same names as the columns, see supabase/sql/002_workers.sql). */
export type Worker = {
  id: string
  id_number: string
  first_name: string
  last_name: string
  display_name: string
  active: boolean
  created_at: string
}

/** The worker's pay right now: the worker_pay row with the latest valid_from. */
export type CurrentPay = {
  pay_type: PayType
  /** In agorot: 45000 = 450 NIS. Per day or per month, depending on pay_type. */
  amount_agorot: number
}

/** A worker as the page uses it. pay is null when not set, or when the user has no wages access. */
export type WorkerWithPay = Worker & { pay: CurrentPay | null }

/** What the form saves. id null = new worker. pay null = don't touch pay. */
export type WorkerInput = Omit<Worker, 'id' | 'created_at'> & {
  id: string | null
  pay: CurrentPay | null
}

/** Thrown when the ID number already belongs to another worker, so the form can show it under that field. */
export class DuplicateIdNumberError extends Error {
  constructor() {
    super('כבר קיים עובד עם תעודת הזהות הזו')
  }
}

const GENERIC_ERROR = 'משהו השתבש, נסה שוב.'
const WORKER_COLUMNS = 'id, id_number, first_name, last_name, display_name, active, created_at'

/**
 * All workers. With includePay, also each one's current pay.
 * (Without wages access, RLS refuses worker_pay anyway, so we don't even ask.)
 */
export async function listWorkers(includePay: boolean): Promise<WorkerWithPay[]> {
  const [workersResult, payResult] = await Promise.all([
    supabase.from('workers').select(WORKER_COLUMNS),
    includePay
      ? supabase
          .from('worker_pay')
          .select('worker_id, pay_type, amount_agorot')
          .order('valid_from', { ascending: false })
          .order('created_at', { ascending: false })
      : null,
  ])
  if (workersResult.error || payResult?.error) throw new Error(GENERIC_ERROR)

  // Rows come newest first, so the first row we meet for each worker is their current pay.
  const currentPay = new Map<string, CurrentPay>()
  for (const row of payResult?.data ?? []) {
    if (!currentPay.has(row.worker_id)) {
      currentPay.set(row.worker_id, { pay_type: row.pay_type as PayType, amount_agorot: row.amount_agorot })
    }
  }

  return (workersResult.data as Worker[]).map((worker) => ({ ...worker, pay: currentPay.get(worker.id) ?? null }))
}

/** Adds or updates a worker, and their pay if given, in one database transaction (save_worker in SQL). */
export async function saveWorker(input: WorkerInput): Promise<void> {
  const { error } = await supabase.rpc('save_worker', {
    p_id: input.id,
    p_id_number: input.id_number,
    p_first_name: input.first_name,
    p_last_name: input.last_name,
    p_display_name: input.display_name,
    p_active: input.active,
    p_pay_type: input.pay?.pay_type ?? null,
    p_amount_agorot: input.pay?.amount_agorot ?? null,
  })
  // 23505 = "unique violation": id_number is unique.
  if (error?.code === '23505') throw new DuplicateIdNumberError()
  if (error) throw new Error(GENERIC_ERROR)
}

// No deleteWorker on purpose: workers are never deleted, only marked not active (the "עובד פעיל" switch).
