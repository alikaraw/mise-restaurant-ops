import { supabase } from '../../lib/supabase'

/** One credit card tip (same names as the columns in supabase/sql/003_tips.sql). */
export type Tip = {
  id: string
  worker_id: string
  /** The work day, "YYYY-MM-DD" */
  tip_date: string
  /** In agorot: 2500 = 25 NIS */
  amount_agorot: number
  /** When it was added (ISO timestamp) */
  created_at: string
}

export type NewTip = Pick<Tip, 'worker_id' | 'tip_date' | 'amount_agorot'> & {
  /** Only when restoring a deleted tip ("ביטול"), so it keeps its original time. */
  created_at?: string
}

const COLUMNS = 'id, worker_id, tip_date, amount_agorot, created_at'
const GENERIC_ERROR = 'השמירה נכשלה, נסה שוב'

/** All tips of one day, newest first. */
export async function listTips(day: string): Promise<Tip[]> {
  const { data, error } = await supabase
    .from('tips')
    .select(COLUMNS)
    .eq('tip_date', day)
    .order('created_at', { ascending: false })
  if (error) throw new Error('לא הצלחנו לטעון את הטיפים, נסה שוב')
  return data as Tip[]
}

/** Saves a new tip and returns it with its real id and time. */
export async function addTip(tip: NewTip): Promise<Tip> {
  const { data, error } = await supabase.from('tips').insert(tip).select(COLUMNS).single()
  if (error) throw new Error(GENERIC_ERROR)
  return data as Tip
}

export async function updateTipAmount(id: string, amountAgorot: number): Promise<void> {
  const { error } = await supabase.from('tips').update({ amount_agorot: amountAgorot }).eq('id', id)
  if (error) throw new Error(GENERIC_ERROR)
}

export async function deleteTip(id: string): Promise<void> {
  const { error } = await supabase.from('tips').delete().eq('id', id)
  if (error) throw new Error(GENERIC_ERROR)
}
