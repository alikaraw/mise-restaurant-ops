import { useCallback, useEffect, useState } from 'react'
import { addTip, deleteTip, listTips, updateTipAmount, type Tip } from './tipsApi'

const newestFirst = (a: Tip, b: Tip) => b.created_at.localeCompare(a.created_at)

/**
 * The tips of one day, with "optimistic" changes: the screen updates right away,
 * the server is asked in the background, and if it fails the change is undone.
 * Each function throws when the server failed, so the page can show an error toast.
 */
export function useDayTips(day: string) {
  // Remember which day the list belongs to, so switching days never shows the old day's tips.
  const [state, setState] = useState<{ day: string; tips: Tip[] } | null>(null)
  const [loadError, setLoadError] = useState<string>()

  useEffect(() => {
    let isCancelled = false // the day changed before the answer arrived: ignore it
    listTips(day)
      .then((tips) => !isCancelled && setState({ day, tips }))
      .catch((error: Error) => !isCancelled && setLoadError(error.message))
    return () => {
      isCancelled = true
    }
  }, [day])

  const update = useCallback(
    (change: (tips: Tip[]) => Tip[]) =>
      setState((current) => (current && current.day === day ? { day, tips: change(current.tips) } : current)),
    [day],
  )

  const add = useCallback(
    async (workerId: string, amountAgorot: number) => {
      // A temporary row with a fake id, shown until the server answers with the real one.
      const temp: Tip = {
        id: `temp-${crypto.randomUUID()}`,
        worker_id: workerId,
        tip_date: day,
        amount_agorot: amountAgorot,
        created_at: new Date().toISOString(),
      }
      update((tips) => [temp, ...tips])
      try {
        const saved = await addTip({ worker_id: workerId, tip_date: day, amount_agorot: amountAgorot })
        update((tips) => tips.map((tip) => (tip.id === temp.id ? saved : tip)))
        return saved
      } catch (error) {
        update((tips) => tips.filter((tip) => tip.id !== temp.id))
        throw error
      }
    },
    [day, update],
  )

  const updateAmount = useCallback(
    async (tip: Tip, amountAgorot: number) => {
      update((tips) => tips.map((t) => (t.id === tip.id ? { ...t, amount_agorot: amountAgorot } : t)))
      try {
        await updateTipAmount(tip.id, amountAgorot)
      } catch (error) {
        update((tips) => tips.map((t) => (t.id === tip.id ? tip : t))) // back to the old amount
        throw error
      }
    },
    [update],
  )

  const remove = useCallback(
    async (tip: Tip) => {
      update((tips) => tips.filter((t) => t.id !== tip.id))
      try {
        await deleteTip(tip.id)
      } catch (error) {
        update((tips) => [...tips, tip].sort(newestFirst)) // put it back where it was
        throw error
      }
    },
    [update],
  )

  /** "ביטול" after deleting: add it again, with its original time. */
  const restore = useCallback(
    async (tip: Tip) => {
      const saved = await addTip({
        worker_id: tip.worker_id,
        tip_date: tip.tip_date,
        amount_agorot: tip.amount_agorot,
        created_at: tip.created_at,
      })
      update((tips) => [...tips, saved].sort(newestFirst))
    },
    [update],
  )

  return {
    tips: state?.day === day ? state.tips : null, // null = loading
    loadError,
    add,
    updateAmount,
    remove,
    restore,
  }
}
