import { useCallback, useEffect, useState } from 'react'
import { addDays } from '../../lib/dates'
import { withSavedDay, type DayDraft } from './dayDraft'
import { loadWeek, type WeekData } from './scheduleApi'

type State = { sunday: string; week: WeekData | null; error?: string }

/** Loads one week. week is null while loading; error is set if it failed. */
export function useWeek(sunday: string) {
  // Remember which week the data belongs to, so switching weeks never shows the old one.
  const [state, setState] = useState<State | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCancelled = false // moved to another week before the answer arrived: ignore it
    loadWeek(sunday, addDays(sunday, 6))
      .then((week) => !isCancelled && setState({ sunday, week }))
      .catch((error: Error) => !isCancelled && setState({ sunday, week: null, error: error.message }))
    return () => {
      isCancelled = true
    }
  }, [sunday, attempt])

  /** Load again, e.g. after marking a range. The old data stays on screen until the new data arrives. */
  const reload = useCallback(() => setAttempt((count) => count + 1), [])

  /** Put a day that was just saved into the loaded week. */
  const applySavedDay = useCallback(
    (day: string, draft: DayDraft) =>
      setState((current) =>
        current?.week && current.sunday === sunday
          ? { sunday, week: withSavedDay(current.week, day, draft) }
          : current,
      ),
    [sunday],
  )

  const current = state?.sunday === sunday ? state : null
  return { week: current?.week ?? null, error: current?.error, reload, applySavedDay }
}
