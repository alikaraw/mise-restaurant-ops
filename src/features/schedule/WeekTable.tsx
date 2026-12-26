import { formatAgorot } from '../../lib/money'
import { formatShortDay } from '../../lib/dates'
import type { Worker } from '../workers/workersApi'
import { isOpenDay, workersOfDay } from './dayDraft'
import type { WeekData } from './scheduleApi'
import { StatusPill } from './StatusFields'

type WeekTableProps = {
  week: WeekData
  days: string[]
  workDays: number[]
  workers: Worker[]
  today: string
  onOpenDay: (day: string) => void
}

const cell = 'border-b border-divider-soft py-2.5 align-middle'

/** The whole week, read only: a row per worker and a column per day. Desktop only. */
export default function WeekTable({ week, days, workDays, workers, today, onOpenDay }: WeekTableProps) {
  // Everyone who has a row on at least one day of this week
  const shownIds = new Set(days.flatMap((day) => workersOfDay(workers, week, day).map((worker) => worker.id)))
  const shownWorkers = workers
    .filter((worker) => shownIds.has(worker.id))
    .sort((a, b) => a.display_name.localeCompare(b.display_name, 'he'))

  function dayOf(workerId: string, day: string) {
    const isOpen = isOpenDay(week, workDays, day)
    const entry = isOpen ? week.entries.get(day)?.get(workerId) : undefined
    const tips = (entry?.cash_tips_agorot ?? 0) + (week.credit.get(day)?.get(workerId)?.sum ?? 0)
    // An unsaved day only shows absences that were marked in advance
    const status = week.days.has(day) || entry?.status !== 'worked' ? entry?.status : undefined
    return { day, isOpen, status, tips }
  }

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-divider bg-surface">
        <table className="w-full table-fixed border-separate border-spacing-0">
          <thead>
            <tr className="text-sm text-muted">
              <th scope="col" className="w-[16%] border-b border-divider bg-surface-muted px-4 text-start font-semibold">
                עובד
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className={`border-b border-divider p-0 ${day === today ? 'bg-danger-bg text-brand-red' : 'bg-surface-muted'}`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenDay(day)}
                    className="min-h-11 w-full px-1 py-1.5 text-center font-body font-semibold hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-green"
                  >
                    {formatShortDay(day)}
                  </button>
                </th>
              ))}
              <th scope="col" className="w-[12%] border-b border-divider bg-surface-muted px-2 text-center font-semibold">
                סה״כ שבוע
              </th>
            </tr>
          </thead>
          <tbody>
            {shownWorkers.map((worker) => {
              const workerDays = days.map((day) => dayOf(worker.id, day))
              const total = workerDays.reduce((sum, item) => sum + item.tips, 0)
              const worked = workerDays.filter((item) => item.status === 'worked').length
              return (
                <tr key={worker.id}>
                  <th scope="row" className={`${cell} truncate px-4 text-start text-base font-bold`}>
                    {worker.display_name}
                  </th>
                  {workerDays.map(({ day, isOpen, status, tips }) => (
                    <td key={day} className={`${cell} px-1 ${isOpen ? '' : 'bg-surface-muted'}`}>
                      <span className="flex flex-col items-center gap-1">
                        {!isOpen ? (
                          <span className="rounded-full bg-inactive-bg px-2 py-0.5 text-[13px] font-semibold text-muted">
                            סגור
                          </span>
                        ) : status ? (
                          <StatusPill status={status} />
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                        {tips > 0 && (
                          <span dir="ltr" className="text-sm text-muted tabular-nums">
                            {formatAgorot(tips)}
                          </span>
                        )}
                      </span>
                    </td>
                  ))}
                  <td className={`${cell} px-2 text-center`}>
                    <span dir="ltr" className="font-bold tabular-nums">{formatAgorot(total)}</span>
                    <span className="block text-[13px] text-muted">
                      {worked === 1 ? 'יום עבודה אחד' : `${worked} ימי עבודה`}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2.5 text-sm text-muted">לחיצה על יום בכותרת פותחת אותו לעריכה.</p>
    </div>
  )
}
