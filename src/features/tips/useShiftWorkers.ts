import { useEffect, useMemo, useState } from 'react'
import { addDays } from '../../lib/dates'
import { getDayStatus, listTipRows, type DayStatus } from '../schedule/scheduleApi'
import type { Worker } from '../workers/workersApi'

const DAYS_TO_COUNT = 30

type DayInfo = {
  day: string
  /** null = the schedule couldn't be read */
  status: DayStatus | null
  /** worker id → how many tips they got in the 30 days before this day */
  tipCounts: Map<string, number>
}

/** The day itself isn't counted, so the buttons never change places in the middle of a shift. */
async function countRecentTips(day: string) {
  const counts = new Map<string, number>()
  for (const { worker_id } of await listTipRows(addDays(day, -DAYS_TO_COUNT), addDays(day, -1))) {
    counts.set(worker_id, (counts.get(worker_id) ?? 0) + 1)
  }
  return counts
}

/** Who to show on the Tips page for a day, and in what order: whoever usually gets tips comes first. */
export function useShiftWorkers(day: string, workers: Worker[] | null) {
  const [info, setInfo] = useState<DayInfo | null>(null)

  useEffect(() => {
    let isCancelled = false
    // Entering tips matters more than either of these, so if one fails the page still works:
    // no schedule = show everyone, no counts = order by name.
    Promise.all([getDayStatus(day).catch(() => null), countRecentTips(day).catch(() => new Map<string, number>())]).then(
      ([status, tipCounts]) => !isCancelled && setInfo({ day, status, tipCounts }),
    )
    return () => {
      isCancelled = true
    }
  }, [day])

  return useMemo(() => {
    // null = still loading. Waiting for both means the buttons appear once, already in place.
    if (!workers || info?.day !== day) return { shiftWorkers: null, otherWorkers: [], isClosed: false }

    const { status, tipCounts } = info
    const countOf = (worker: Worker) => tipCounts.get(worker.id) ?? 0
    const active = workers
      .filter((worker) => worker.active)
      .sort((a, b) => countOf(b) - countOf(a) || a.display_name.localeCompare(b.display_name, 'he'))
    const isAbsent = (worker: Worker) => status?.absentWorkerIds.has(worker.id) ?? false

    return {
      // A day that wasn't filled in the schedule yet has no absences, so everyone is shown.
      shiftWorkers: active.filter((worker) => !isAbsent(worker)),
      otherWorkers: active.filter(isAbsent),
      isClosed: status?.isClosed ?? false,
    }
  }, [day, workers, info])
}
