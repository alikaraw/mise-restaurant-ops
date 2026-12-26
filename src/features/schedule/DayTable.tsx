import UserAvatar from '../../components/ui/UserAvatar'
import { formatAgorot } from '../../lib/money'
import { cashOf, summarize, sumRows, type DayRow, type EntryDraft } from './dayDraft'
import { CashInput, fieldClasses, StatusSelect } from './StatusFields'

export type DayRowsProps = {
  rows: DayRow[]
  onChange: (workerId: string, change: Partial<EntryDraft>) => void
}

const headerCell = 'border-b border-divider px-3 py-2.5 text-start text-sm font-semibold text-muted'
const bodyCell = 'border-b border-divider-soft px-3 py-2'

/** The day's workers on desktop: one table row each. Phones get DayCards. */
export default function DayTable({ rows, onChange }: DayRowsProps) {
  const totals = sumRows(rows)

  return (
    <table className="hidden w-full table-fixed border-separate border-spacing-0 lg:table">
      <thead>
        <tr>
          <th scope="col" className={`${headerCell} w-[20%]`}>עובד</th>
          <th scope="col" className={`${headerCell} w-[18%]`}>סטטוס</th>
          <th scope="col" className={`${headerCell} w-[15%]`}>טיפים מזומן</th>
          <th scope="col" className={`${headerCell} w-[13%]`}>טיפים אשראי</th>
          <th scope="col" className={`${headerCell} w-[12%]`}>סה״כ</th>
          <th scope="col" className={`${headerCell} w-[22%]`}>הערה לעובד</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ worker, entry, credit }) => {
          const cash = cashOf(entry)
          const total = (cash || 0) + credit.sum
          const hasWorked = entry.status === 'worked'
          return (
            <tr key={worker.id}>
              <th scope="row" className={`${bodyCell} text-start`}>
                <span className="flex items-center gap-2.5">
                  <UserAvatar name={worker.display_name} muted={!worker.active} />
                  <span className="truncate text-base font-bold">{worker.display_name}</span>
                </span>
              </th>
              <td className={bodyCell}>
                <StatusSelect
                  value={entry.status}
                  onChange={(status) => onChange(worker.id, { status })}
                  aria-label={`סטטוס של ${worker.display_name}`}
                  className="h-10"
                />
              </td>
              <td className={bodyCell}>
                <CashInput
                  value={hasWorked ? entry.cash : ''}
                  onChange={(value) => onChange(worker.id, { cash: value })}
                  workerName={worker.display_name}
                  isInvalid={Number.isNaN(cash)}
                  disabled={!hasWorked}
                  className="h-10"
                />
              </td>
              <td className={`${bodyCell} tabular-nums`}>
                {credit.count === 0 ? (
                  '—'
                ) : (
                  <>
                    <span dir="ltr" className="font-semibold">{formatAgorot(credit.sum)}</span>
                    <span className="block text-[13px] text-muted">
                      {credit.count === 1 ? 'טיפ אחד' : `${credit.count} טיפים`}
                    </span>
                  </>
                )}
              </td>
              <td className={`${bodyCell} font-bold tabular-nums`}>
                {total === 0 ? '—' : <span dir="ltr">{formatAgorot(total)}</span>}
              </td>
              <td className={bodyCell}>
                <input
                  type="text"
                  value={entry.note}
                  onChange={(event) => onChange(worker.id, { note: event.target.value })}
                  placeholder="לא חובה"
                  aria-label={`הערה ל${worker.display_name}`}
                  className={`${fieldClasses} h-10 border-border bg-surface`}
                />
              </td>
            </tr>
          )
        })}
      </tbody>
      <tfoot className="tabular-nums">
        <tr>
          <th scope="row" className="px-3 py-3 text-start font-bold">סה״כ היום</th>
          <td className="px-3 py-3 text-sm text-muted">{summarize(rows.map((row) => row.entry.status))}</td>
          <td className="px-3 py-3 font-semibold"><span dir="ltr">{formatAgorot(totals.cash)}</span></td>
          <td className="px-3 py-3 font-semibold"><span dir="ltr">{formatAgorot(totals.credit)}</span></td>
          <td className="px-3 py-3 font-bold text-brand-red"><span dir="ltr">{formatAgorot(totals.total)}</span></td>
          <td />
        </tr>
      </tfoot>
    </table>
  )
}
