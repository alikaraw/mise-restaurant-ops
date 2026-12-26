import UserAvatar from '../../components/ui/UserAvatar'
import { formatAgorot } from '../../lib/money'
import { cashOf } from './dayDraft'
import type { DayRowsProps } from './DayTable'
import { CashInput, fieldClasses, StatusSelect } from './StatusFields'

/** The day's workers on phones: one card each. */
export default function DayCards({ rows, onChange }: DayRowsProps) {
  return (
    <div className="flex flex-col gap-2.5 lg:hidden">
      {rows.map(({ worker, entry, credit }) => {
        const cash = cashOf(entry)
        return (
          <article
            key={worker.id}
            aria-label={worker.display_name}
            className="flex flex-col gap-2.5 rounded-[14px] border border-divider bg-surface p-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2.5">
                <UserAvatar name={worker.display_name} muted={!worker.active} />
                <span className="truncate text-base font-bold">{worker.display_name}</span>
              </span>
              <div className="w-32 shrink-0">
                <StatusSelect
                  value={entry.status}
                  onChange={(status) => onChange(worker.id, { status })}
                  aria-label={`סטטוס של ${worker.display_name}`}
                  className="h-11"
                />
              </div>
            </div>

            {entry.status === 'worked' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p aria-hidden className="mb-1 text-[13px] font-semibold text-muted">טיפים מזומן</p>
                  <CashInput
                    value={entry.cash}
                    onChange={(value) => onChange(worker.id, { cash: value })}
                    workerName={worker.display_name}
                    isInvalid={Number.isNaN(cash)}
                    className="h-11"
                  />
                </div>
                <div>
                  <p className="mb-1 text-[13px] font-semibold text-muted">אשראי · סה״כ</p>
                  <p className="flex h-11 items-center gap-1.5 tabular-nums">
                    <span dir="ltr" className="text-muted">{formatAgorot(credit.sum)}</span>·
                    <span dir="ltr" className="font-bold">{formatAgorot((cash || 0) + credit.sum)}</span>
                  </p>
                </div>
              </div>
            )}

            <input
              type="text"
              value={entry.note}
              onChange={(event) => onChange(worker.id, { note: event.target.value })}
              placeholder="הערה לעובד (לא חובה)"
              aria-label={`הערה ל${worker.display_name}`}
              className={`${fieldClasses} h-11 border-divider bg-surface-muted`}
            />
          </article>
        )
      })}
    </div>
  )
}
