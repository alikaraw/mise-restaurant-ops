import { formatShortDay } from '../../lib/dates'
import { formatAgorot } from '../../lib/money'
import { StatusPill } from '../schedule/StatusFields'
import type { WorkerDay } from './workerDetailsApi'

/** The days of the month, newest first. Read only: days are edited in the schedule. */
export default function WorkerDaysList({ days, today }: { days: WorkerDay[]; today: string }) {
  if (days.length === 0) {
    return (
      <p className="rounded-2xl border border-divider bg-surface p-6 text-center text-muted">
        אין ימים רשומים בחודש הזה.
      </p>
    )
  }

  return (
    <ul className="overflow-hidden rounded-2xl border border-divider bg-surface">
      {[...days].reverse().map(({ day, status, cash, credit, note }) => (
        <li
          key={day}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-divider-soft px-4 py-2.5 last:border-b-0"
        >
          <span className="w-26 shrink-0 font-semibold">{formatShortDay(day)}</span>
          {status && <StatusPill status={status} />}
          {day > today && <span className="text-[13px] text-muted">מתוכנן</span>}
          {cash + credit > 0 && (
            <span className="ms-auto text-end tabular-nums">
              <span dir="ltr" className="font-bold">{formatAgorot(cash + credit)}</span>
              <span className="block text-[13px] text-muted">
                מזומן {formatAgorot(cash)} · אשראי {formatAgorot(credit)}
              </span>
            </span>
          )}
          {note && <p className="w-full text-sm wrap-break-word text-muted">{note}</p>}
        </li>
      ))}
    </ul>
  )
}
