import { MessageSquare } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { formatDayMonth, formatLongDay, formatWeekday, formatWeekdayLetter } from '../../lib/dates'
import { formatAgorot } from '../../lib/money'
import type { DaySummary } from './dayDraft'

type WeekStripProps = {
  days: { day: string; summary: DaySummary }[]
  selectedDay: string
  today: string
  onSelect: (day: string) => void
}

// The two text lines under the date (desktop only)
function describe({ isOpen, isSaved, absentCount, tips }: DaySummary, day: string, today: string) {
  const tipsText = (
    <>
      טיפים <span dir="ltr">{formatAgorot(tips)}</span>
    </>
  )
  if (!isOpen) return { status: 'סגור', detail: tips > 0 ? tipsText : null, isMissing: false }
  if (isSaved) {
    const status = absentCount === 0 ? 'כולם עבדו' : absentCount === 1 ? 'אחד נעדר' : `${absentCount} נעדרו`
    return { status, detail: tipsText, isMissing: false }
  }
  if (day === today) return { status: 'טרם הוזן', detail: 'היום', isMissing: false }
  if (day > today) return { status: 'טרם הוזן', detail: null, isMissing: false }
  return { status: 'טרם הוזן', detail: 'לא מולא', isMissing: true }
}

function dayColors(isSelected: boolean, isToday: boolean, isOpen: boolean) {
  if (isSelected) return 'border-ink bg-ink text-surface'
  return `${isToday ? 'border-brand-red' : 'border-divider'} ${isOpen ? 'bg-surface hover:bg-cream' : 'bg-inactive-bg'} text-ink`
}

/** The work days of the week as tabs. Big cards on desktop, small ones with a dot on phones. */
export default function WeekStrip({ days, selectedDay, today, onSelect }: WeekStripProps) {
  // Arrows move the focus between days, Enter or Space opens the focused one.
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { currentTarget, key } = event
    const next = key === 'ArrowLeft' ? currentTarget.nextElementSibling : null // RTL: forward is left
    const previous = key === 'ArrowRight' ? currentTarget.previousElementSibling : null
    const target = (next ?? previous) as HTMLElement | null
    if (!target) return
    event.preventDefault()
    target.focus()
  }

  return (
    <div
      role="tablist"
      aria-label="ימי השבוע"
      className="grid gap-1.5 lg:gap-2.5"
      style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
    >
      {days.map(({ day, summary }) => {
        const isSelected = day === selectedDay
        const { status, detail, isMissing } = describe(summary, day, today)
        const softText = isSelected ? 'text-divider' : 'text-muted'
        const dot = summary.hasNote ? 'bg-warning' : summary.isSaved ? 'bg-brand-green' : 'bg-transparent'

        return (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls="schedule-day"
            aria-label={`${formatLongDay(day)}, ${status}${isMissing ? ', לא מולא' : ''}${summary.hasNote ? ', יש הערה' : ''}`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(day)}
            onKeyDown={handleKeyDown}
            className={`rounded-xl border-2 font-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green lg:rounded-[14px] ${dayColors(isSelected, day === today, summary.isOpen)}`}
          >
            {/* Phone */}
            <span className="flex min-h-15 flex-col items-center justify-center gap-0.5 lg:hidden">
              <span className="text-[13px] font-semibold">{formatWeekdayLetter(day)}</span>
              <span className="font-heading text-lg leading-none font-bold">{Number(day.slice(8))}</span>
              <span className={`mt-0.5 size-1.5 rounded-full ${dot}`} />
            </span>

            {/* Desktop */}
            <span className="hidden min-h-23 flex-col gap-1.5 px-3 py-2.5 text-start lg:flex">
              <span className="flex items-baseline justify-between gap-1">
                <span className="text-[15px] font-semibold">{formatWeekday(day)}</span>
                <span className="font-heading text-xl font-bold">{formatDayMonth(day)}</span>
              </span>
              <span className={`text-[13px] font-semibold ${softText}`}>{status}</span>
              <span className={`flex min-h-5 items-center justify-between gap-1 text-[13px] ${softText}`}>
                <span className={isMissing && !isSelected ? 'font-semibold text-warning' : ''}>{detail}</span>
                {summary.hasNote && <MessageSquare size={16} strokeWidth={1.8} aria-hidden />}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
