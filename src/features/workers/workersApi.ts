import { supabase } from '../../lib/supabase'

/**
 * Everything the app does with the `workers` table, in one place.
 * No React here: pages and components call these functions.
 * Every function throws an Error with a Hebrew message the UI can show as is.
 */

export type PayType = 'daily' | 'monthly'

/** One row of the workers table (same names as the columns in 003_workers.sql). */
export type Worker = {
  id: string
  national_id: string
  first_name: string
  last_name: string
  nickname: string
  pay_type: PayType
  /** In agorot: 35050 = 350.50 NIS. Per day or per month, depending on pay_type. null = not set yet. */
  pay_amount_agorot: number | null
  is_active: boolean
  created_at: string
}

/** What the add/edit form sends. id, is_active and created_at are handled by the database. */
export type WorkerInput = Omit<Worker, 'id' | 'is_active' | 'created_at'>

const COLUMNS = 'id, national_id, first_name, last_name, nickname, pay_type, pay_amount_agorot, is_active, created_at'

// Turns a Supabase error into a message for the user.
function toError(error: { code?: string }): Error {
  // 23505 = "unique violation": the national_id column is unique.
  if (error.code === '23505') return new Error('כבר קיים עובד עם תעודת הזהות הזאת.')
  return new Error('משהו השתבש, נסה שוב.')
}

/** All workers, active and archived. The page filters them. */
export async function listWorkers(): Promise<Worker[]> {
  const { data, error } = await supabase.from('workers').select(COLUMNS).order('first_name')
  if (error) throw toError(error)
  return data as Worker[]
}

/** Adds a worker and returns the saved row (with its new id). */
export async function createWorker(input: WorkerInput): Promise<Worker> {
  const { data, error } = await supabase.from('workers').insert(input).select(COLUMNS).single()
  if (error) throw toError(error)
  return data as Worker
}

/** Saves changes to an existing worker and returns the updated row. */
export async function updateWorker(id: string, input: WorkerInput): Promise<Worker> {
  const { data, error } = await supabase.from('workers').update(input).eq('id', id).select(COLUMNS).single()
  if (error) throw toError(error)
  return data as Worker
}

/** Archive (false) or bring back (true). Workers are never deleted. */
export async function setWorkerActive(id: string, isActive: boolean): Promise<Worker> {
  const { data, error } = await supabase
    .from('workers')
    .update({ is_active: isActive })
    .eq('id', id)
    .select(COLUMNS)
    .single()
  if (error) throw toError(error)
  return data as Worker
}
