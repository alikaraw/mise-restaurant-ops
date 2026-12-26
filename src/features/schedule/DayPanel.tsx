import { CalendarRange, Lock } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import Switch from '../../components/ui/Switch'
import { formatLongDay } from '../../lib/dates'
import { formatAgorot } from '../../lib/money'
import DayCards from './DayCards'
import { summarize, sumRows, type DayDraft, type DayRow, type EntryDraft } from './dayDraft'
import DayTable from './DayTable'
import { fieldClasses, StatusPill } from './StatusFields'

type DayPanelProps = {
  day: string
  today: string
  draft: DayDraft
  rows: DayRow[]
  isDirty: boolean
  isSaving: boolean
  onChange: (change: Partial<DayDraft>) => void
  onEntryChange: (workerId: string, change: Partial<EntryDraft>) => void
  onSave: () => void
  onUndo: () => void
  onMarkRange: () => void
}

function ClosedBox() {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center gap-2 rounded-xl bg-cream p-6 text-center max-lg:border max-lg:border-divider max-lg:bg-surface">
      <Lock size={40} strokeWidth={1.5} className="text-muted" aria-hidden />
      <p className="font-heading text-xl font-bold">המסעדה סגורה ביום הזה</p>
      <p className="max-w-[420px] text-[15px] text-muted">
        היום לא נספר כהיעדרות לאף עובד, לא נכנס למשכורות ולא מופיע בהשוואות בדוחות.
      </p>
    </div>
  )
}

/** A day that hasn't happened yet: only shows absences that were marked in advance. */
function FutureDay({ rows, isOpen }: { rows: DayRow[]; isOpen: boolean }) {
  const planned = rows.filter((row) => row.entry.status !== 'worked')
  if (!isOpen) return <ClosedBox />
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-cream p-5 max-lg:border max-lg:border-divider max-lg:bg-surface">
      <p className="text-[15px] text-muted">
        היום הזה עוד לא הגיע. חופש או היעדרות מתוכננים אפשר להוסיף דרך ״סימון כמה ימים״.
      </p>
      {planned.length === 0 ? (
        <p className="font-semibold">אין היעדרויות מתוכננות.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {planned.map(({ worker, entry }) => (
            <li key={worker.id} className="flex items-center gap-2.5">
              <span className="font-bold">{worker.display_name}</span>
              <StatusPill status={entry.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function DayPanel(props: DayPanelProps) {
  const { day, today, draft, rows, isDirty, isSaving, onChange, onEntryChange, onSave, onUndo, onMarkRange } = props
  const closedLabelId = useId()
  const noteId = useId()
  const isFuture = day > today
  const totals = sumRows(rows)

  const setClosed = (isClosed: boolean) => onChange({ isOpen: !isClosed })
  const saveLabel = isSaving ? (
    <>
      <Spinner />
      שומר…
    </>
  ) : (
    'שמירת היום'
  )

  return (
    <section
      id="schedule-day"
      role="tabpanel"
      aria-label={formatLongDay(day)}
      className="flex flex-col gap-2.5 lg:flex-1 lg:gap-4 lg:rounded-2xl lg:border lg:border-divider lg:bg-surface lg:px-6 lg:py-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-3">
          <h2 className="font-heading text-lg font-bold lg:text-[22px]">
            {formatLongDay(day)}
            {day === today && ' · היום'}
          </h2>
          {draft.isOpen && !isFuture && (
            <p className="text-sm text-muted lg:text-[15px]">{summarize(rows.map((row) => row.entry.status))}</p>
          )}
        </div>

        <Button variant="neutral" onClick={onMarkRange} className="px-3 lg:hidden">
          <CalendarRange size={20} strokeWidth={1.8} aria-hidden />
          כמה ימים
        </Button>

        {/* One switch for both sizes: on phones it takes a full row of its own */}
        {!isFuture && (
          <div className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-divider bg-surface p-3 lg:w-auto lg:rounded-none lg:border-0 lg:p-0">
            <span id={closedLabelId} className="text-[15px] font-semibold">
              המסעדה סגורה ביום הזה
            </span>
            <Switch checked={!draft.isOpen} onChange={setClosed} labelledBy={closedLabelId} />
          </div>
        )}
      </div>

      {isFuture ? (
        <FutureDay rows={rows} isOpen={draft.isOpen} />
      ) : !draft.isOpen ? (
        <ClosedBox />
      ) : rows.length === 0 ? (
        <div className="rounded-xl bg-cream p-6 text-center text-muted">
          אין עובדים פעילים.{' '}
          <Link to="/workers" className="font-semibold text-brand-red hover:underline">
            לדף העובדים
          </Link>
        </div>
      ) : (
        <>
          <DayTable rows={rows} onChange={onEntryChange} />
          <DayCards rows={rows} onChange={onEntryChange} />
        </>
      )}

      {!isFuture && (
        <>
          <div className="flex flex-wrap items-end gap-4 lg:mt-auto">
            <div className="flex w-full flex-col gap-1.5 lg:w-auto lg:min-w-[420px] lg:flex-1">
              <label htmlFor={noteId} className="text-[15px] font-semibold">
                הערה ליום
              </label>
              <textarea
                id={noteId}
                rows={2}
                value={draft.note}
                onChange={(event) => onChange({ note: event.target.value })}
                placeholder="למשל: גשם חזק, תקלה בקופה, אירוע סגור"
                className={`${fieldClasses} border-border bg-surface py-2.5 lg:text-base`}
              />
            </div>
            <div className="flex w-full gap-3 lg:w-auto">
              <Button size="lg" onClick={onSave} disabled={isSaving} className="min-w-44 max-lg:hidden">
                {saveLabel}
              </Button>
              <Button
                variant="neutral"
                onClick={onUndo}
                disabled={!isDirty || isSaving}
                className="flex-1 lg:min-h-13"
              >
                ביטול שינויים
              </Button>
            </div>
          </div>

          {/* Phones: always-visible save bar. data-bottom-bar tells the toast to move up (see Toast.tsx) */}
          <div aria-hidden className="h-20 lg:hidden" />
          <div
            data-bottom-bar
            className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-divider bg-surface px-4 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] lg:hidden"
          >
            <div>
              <p className="text-[13px] text-muted">טיפים היום</p>
              <p dir="ltr" className="font-heading text-lg leading-tight font-bold tabular-nums">
                {formatAgorot(draft.isOpen ? totals.total : totals.credit)}
              </p>
            </div>
            <Button size="lg" onClick={onSave} disabled={isSaving} className="flex-1">
              {saveLabel}
            </Button>
          </div>
        </>
      )}
    </section>
  )
}
