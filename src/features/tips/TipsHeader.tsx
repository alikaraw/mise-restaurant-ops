import { formatDayMonth, formatLongDay, formatShortDay } from '../../lib/dates'
import { formatAgorot } from '../../lib/money'
import DateButton from './DateButton'

type TipsHeaderProps = {
  day: string
  isToday: boolean
  totalAgorot: number
  tipCount: number
  workerCount: number
  onDayChange: (day: string) => void
}

function countsText(tipCount: number, workerCount: number) {
  return `${tipCount} טיפים · ${workerCount} עובדים במשמרת`
}

/**
 * Top of the page. Phone: the total itself is the header (that's what you look at mid-shift).
 * Desktop: a normal page title; the total moves to its own card (TipsTotalCard).
 */
export default function TipsHeader({ day, isToday, totalAgorot, tipCount, workerCount, onDayChange }: TipsHeaderProps) {
  return (
    <>
      <title>טיפים באשראי – Mise</title>

      {/* Phone */}
      <div className="flex items-end justify-between gap-3 lg:hidden">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="text-[15px] font-semibold text-muted">
            טיפים באשראי · {isToday ? 'היום' : formatDayMonth(day)}
          </h1>
          <p aria-live="polite" className="font-heading text-[40px] leading-[1.05] font-bold text-brand-red tabular-nums">
            {formatAgorot(totalAgorot)}
          </p>
          <p className="text-sm text-muted">{countsText(tipCount, workerCount)}</p>
        </div>
        <DateButton value={day} onChange={onDayChange} label={formatShortDay(day)} />
      </div>

      {/* Desktop */}
      <div className="hidden flex-wrap items-end justify-between gap-4 lg:flex">
        <div>
          <h1 className="font-heading text-[32px] leading-tight font-bold text-brand-red">טיפים באשראי</h1>
          <p className="mt-1 text-base text-muted">
            {formatLongDay(day)} · טיפים במזומן נרשמים בסוף היום בלוח העבודה
          </p>
        </div>
        <DateButton value={day} onChange={onDayChange} label="החלפת תאריך" />
      </div>
    </>
  )
}

/** Desktop only: the day's total, at the top of the start column. */
export function TipsTotalCard({ totalAgorot, tipCount, workerCount }: Pick<TipsHeaderProps, 'totalAgorot' | 'tipCount' | 'workerCount'>) {
  return (
    <div className="hidden items-baseline gap-3 rounded-2xl border border-divider bg-surface px-[22px] py-[18px] lg:flex">
      <p aria-live="polite" className="font-heading text-[40px] leading-none font-bold text-brand-red tabular-nums">
        {formatAgorot(totalAgorot)}
      </p>
      <p className="text-base text-muted">{countsText(tipCount, workerCount)}</p>
    </div>
  )
}
