import { CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react'
import Button from '../../components/ui/Button'
import SegmentedControl from '../../components/ui/SegmentedControl'
import { formatDayRange } from '../../lib/dates'

export type ScheduleView = 'day' | 'week'

type ScheduleHeaderProps = {
  day: string
  /** The regular work days of this week, for the range under the title */
  weekDays: string[]
  view: ScheduleView
  onViewChange: (view: ScheduleView) => void
  /** -1 = previous week, 1 = next week */
  onMoveWeek: (direction: -1 | 1) => void
  onToday: () => void
  onPickDay: (day: string) => void
  onMarkRange: () => void
}

const navButton =
  'flex h-11 items-center justify-center rounded-lg border border-border bg-surface text-[15px] font-semibold hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green'

export default function ScheduleHeader({
  day,
  weekDays,
  view,
  onViewChange,
  onMoveWeek,
  onToday,
  onPickDay,
  onMarkRange,
}: ScheduleHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <title>לוח עבודה – Mise</title>
      <div>
        <h1 className="font-heading text-2xl leading-tight font-bold text-brand-red lg:text-[32px]">לוח עבודה</h1>
        <p className="mt-1 hidden text-base text-muted lg:block">
          שבוע {formatDayRange(weekDays[0], weekDays[weekDays.length - 1])}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex gap-1">
          {/* RTL: going back in time points right */}
          <button type="button" onClick={() => onMoveWeek(-1)} aria-label="שבוע קודם" className={`${navButton} w-11`}>
            <ChevronRight size={20} aria-hidden />
          </button>
          <button type="button" onClick={onToday} className={`${navButton} px-4 font-body`}>
            היום
          </button>
          <button type="button" onClick={() => onMoveWeek(1)} aria-label="שבוע הבא" className={`${navButton} w-11`}>
            <ChevronLeft size={20} aria-hidden />
          </button>
        </div>

        {/* Desktop only: jump to a date, day/week view, mark several days */}
        <input
          type="date"
          aria-label="מעבר לתאריך"
          value={day}
          onChange={(event) => event.target.value && onPickDay(event.target.value)}
          className={`${navButton} px-3 font-body max-lg:hidden`}
        />
        <SegmentedControl
          label="תצוגה"
          className="max-lg:hidden"
          value={view}
          onChange={onViewChange}
          options={[
            { value: 'day', label: 'יום' },
            { value: 'week', label: 'שבוע' },
          ]}
        />
        <Button variant="neutral" onClick={onMarkRange} className="max-lg:hidden">
          <CalendarRange size={20} strokeWidth={1.8} aria-hidden />
          סימון כמה ימים
        </Button>
      </div>
    </header>
  )
}
