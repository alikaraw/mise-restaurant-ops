import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import {
  buildDraft,
  buildRows,
  defaultDay,
  hasInvalidCash,
  isSameDraft,
  summarizeDay,
  toEntries,
  type DayDraft,
  type EntryDraft,
} from '../features/schedule/dayDraft'
import DayPanel from '../features/schedule/DayPanel'
import RangeDialog from '../features/schedule/RangeDialog'
import { getWorkDays, saveDay } from '../features/schedule/scheduleApi'
import ScheduleHeader, { type ScheduleView } from '../features/schedule/ScheduleHeader'
import UnsavedSheet from '../features/schedule/UnsavedSheet'
import { useLeaveGuard } from '../features/schedule/useLeaveGuard'
import { useWeek } from '../features/schedule/useWeek'
import WeekStrip from '../features/schedule/WeekStrip'
import WeekTable from '../features/schedule/WeekTable'
import { listWorkers, type Worker } from '../features/workers/workersApi'
import { addDays, dayOfWeek, todayInIsrael, weekOf } from '../lib/dates'

type Setup = { workers: Worker[]; workDays: number[] }

function ScheduleSkeleton() {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-4 motion-reduce:animate-none">
      <div className="h-16 rounded-xl bg-track lg:h-24" />
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-14 rounded-xl border border-divider bg-surface" />
      ))}
    </div>
  )
}

function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <Alert>{message}</Alert>
      <Button variant="neutral" onClick={onRetry}>לנסות שוב</Button>
    </div>
  )
}

/** Loads what doesn't change between weeks (workers, regular work days), then shows the schedule. */
export default function SchedulePage() {
  const [setup, setSetup] = useState<Setup | null>(null)
  const [error, setError] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    Promise.all([listWorkers(false), getWorkDays()])
      .then(([workers, workDays]) => {
        setSetup({ workers, workDays })
        setError(undefined)
      })
      .catch((loadError: Error) => setError(loadError.message))
  }, [attempt])

  if (setup) return <Schedule {...setup} />
  if (error) return <LoadError message={error} onRetry={() => setAttempt((count) => count + 1)} />
  return <ScheduleSkeleton />
}

function Schedule({ workers, workDays }: Setup) {
  const showToast = useToast()
  const navigate = useNavigate()
  const today = todayInIsrael()
  const [day, setDay] = useState(() => defaultDay(workDays))
  const [view, setView] = useState<ScheduleView>('day')
  // Unsaved changes of one day. null = the screen shows exactly what is saved.
  const [edits, setEdits] = useState<{ day: string; draft: DayDraft } | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  // What the user wanted to do when we stopped them because of unsaved changes
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)
  const [range, setRange] = useState({ open: false, key: 0 })

  const weekDates = weekOf(day)
  const { week, error, reload, applySavedDay } = useWeek(weekDates[0])

  const saved = useMemo(() => week && buildDraft(workers, week, workDays, day), [workers, week, workDays, day])
  const draft = edits?.day === day ? edits.draft : saved
  const isDirty = Boolean(saved && draft && !isSameDraft(saved, draft))

  /** Do it now, or ask first if there are unsaved changes. */
  const guard = useCallback(
    (action: () => void) => {
      if (isDirty) setPendingAction(() => action)
      else action()
    },
    [isDirty],
  )
  useLeaveGuard(isDirty, (path) => guard(() => navigate(path)))

  const goTo = (newDay: string) => {
    if (newDay === day) return
    guard(() => {
      setEdits(null)
      setDay(newDay)
    })
  }

  function change(changes: Partial<DayDraft>) {
    if (draft) setEdits({ day, draft: { ...draft, ...changes } })
  }

  function changeEntry(workerId: string, changes: Partial<EntryDraft>) {
    if (!draft) return
    change({ entries: { ...draft.entries, [workerId]: { ...draft.entries[workerId], ...changes } } })
  }

  /** Returns true if it was saved. On failure the changes stay on screen. */
  async function save() {
    if (!draft || isSaving) return false
    if (hasInvalidCash(draft)) {
      showToast('יש סכום מזומן לא תקין, הוא מסומן באדום', { variant: 'danger' })
      return false
    }
    setIsSaving(true)
    try {
      await saveDay(day, draft.isOpen, draft.note.trim(), draft.isOpen ? toEntries(draft) : [])
      applySavedDay(day, draft)
      // Keep anything typed while the save was running
      setEdits((current) => (current?.draft === draft ? null : current))
      showToast('היום נשמר')
      return true
    } catch (saveError) {
      showToast((saveError as Error).message, { variant: 'danger' })
      return false
    } finally {
      setIsSaving(false)
    }
  }

  async function saveAndContinue() {
    const isSaved = await save()
    if (isSaved) pendingAction?.()
    setPendingAction(null)
  }

  function discardAndContinue() {
    setEdits(null)
    pendingAction?.()
    setPendingAction(null)
  }

  // Regular work days, plus exceptions: a day off that was opened, or one the user jumped to.
  const isWorkDay = (date: string) => workDays.includes(dayOfWeek(date))
  const shownDays = weekDates.filter((date) => isWorkDay(date) || week?.days.get(date)?.is_open || date === day)

  return (
    <div className="flex flex-col gap-2.5 lg:min-h-[calc(100dvh-5rem)] lg:gap-5">
      {/* Phones: the title and week strip stay under the top bar while the cards scroll */}
      <div className="sticky top-16 z-20 -mx-4 -mt-6 flex flex-col gap-2.5 bg-cream px-4 pt-3.5 pb-2.5 lg:static lg:m-0 lg:gap-5 lg:p-0">
        <ScheduleHeader
          day={day}
          weekDays={weekDates.filter(isWorkDay)}
          view={view}
          onViewChange={(newView) => guard(() => setView(newView))}
          onMoveWeek={(direction) => goTo(addDays(day, direction * 7))}
          onToday={() => goTo(defaultDay(workDays))}
          onPickDay={goTo}
          onMarkRange={() => guard(() => setRange((current) => ({ open: true, key: current.key + 1 })))}
        />
        {week && (
          <div className={view === 'week' ? 'lg:hidden' : ''}>
            <WeekStrip
              days={shownDays.map((date) => ({ day: date, summary: summarizeDay(week, workDays, date) }))}
              selectedDay={day}
              today={today}
              onSelect={goTo}
            />
          </div>
        )}
      </div>

      {!week && (error ? <LoadError message={error} onRetry={reload} /> : <ScheduleSkeleton />)}

      {week && view === 'week' && (
        <div className="max-lg:hidden">
          <WeekTable
            week={week}
            days={shownDays}
            workDays={workDays}
            workers={workers}
            today={today}
            onOpenDay={(date) => {
              setDay(date)
              setView('day')
            }}
          />
        </div>
      )}

      {week && draft && (
        // Phones only have the day view, even if "week" was chosen before the window got small
        <div className={`flex flex-1 flex-col ${view === 'week' ? 'lg:hidden' : ''}`}>
          <DayPanel
            day={day}
            today={today}
            draft={draft}
            rows={buildRows(draft, workers, week, day)}
            isDirty={isDirty}
            isSaving={isSaving}
            onChange={change}
            onEntryChange={changeEntry}
            onSave={save}
            onUndo={() => setEdits(null)}
            onMarkRange={() => guard(() => setRange((current) => ({ open: true, key: current.key + 1 })))}
          />
        </div>
      )}

      <UnsavedSheet
        open={pendingAction !== null}
        isSaving={isSaving}
        onSave={saveAndContinue}
        onDiscard={discardAndContinue}
        onCancel={() => setPendingAction(null)}
      />
      <RangeDialog
        key={range.key}
        open={range.open}
        workers={workers.filter((worker) => worker.active)}
        initialDay={day}
        onClose={() => setRange((current) => ({ ...current, open: false }))}
        onDone={(message) => {
          setRange((current) => ({ ...current, open: false }))
          reload()
          showToast(message)
        }}
      />
    </div>
  )
}
