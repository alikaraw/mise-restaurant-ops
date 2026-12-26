import { Link } from 'react-router-dom'
import UserAvatar from '../../components/ui/UserAvatar'
import { maskIdNumber } from '../../lib/israeliId'
import { PayAmount, PayTypePill, StatusPill } from './WorkerBadges'
import type { WorkerWithPay } from './workersApi'

type WorkersTableProps = {
  /** null = still loading (shows 5 skeleton rows) */
  workers: WorkerWithPay[] | null
  /** Show the pay columns. False for users without wages access. */
  showPay: boolean
  onEdit: (worker: WorkerWithPay) => void
}

// First and last cells get 20px on the outer edge, the rest 16px.
const edges = 'first:ps-5 last:pe-5'
const headCell = `border-b border-divider bg-surface-muted px-4 py-3.5 text-start text-sm font-semibold text-muted ${edges}`
const bodyCell = `border-b border-divider-soft px-4 py-3 group-last:border-b-0 ${edges}`

/** Desktop (lg and up) table. It only shows what it gets; WorkersPage loads, filters and sorts. */
export default function WorkersTable({ workers, showPay, onEdit }: WorkersTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-divider bg-surface lg:block">
      <table className="w-full border-separate border-spacing-0 text-[15px]">
        <colgroup>
          <col className="w-[30%]" />
          <col className="w-[15%]" />
          {showPay && <col className="w-[14%]" />}
          {showPay && <col className="w-[16%]" />}
          <col className="w-[13%]" />
          <col className="w-[12%]" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={headCell}>עובד</th>
            <th scope="col" className={headCell}>ת״ז</th>
            {showPay && <th scope="col" className={headCell}>סוג שכר</th>}
            {showPay && <th scope="col" className={headCell}>שכר</th>}
            <th scope="col" className={headCell}>סטטוס</th>
            <th scope="col" className={headCell}>
              <span className="sr-only">פעולות</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {workers === null
            ? Array.from({ length: 5 }, (_, index) => (
                <tr key={index} className="group" aria-hidden>
                  <td colSpan={showPay ? 6 : 4} className={bodyCell}>
                    <div className="flex items-center gap-3">
                      <span className="size-10 animate-pulse rounded-full bg-divider" />
                      <span className="h-4 w-1/3 animate-pulse rounded bg-divider" />
                    </div>
                  </td>
                </tr>
              ))
            : workers.map((worker) => (
                <tr key={worker.id} className="group">
                  <th scope="row" className={`${bodyCell} text-start font-normal`}>
                    <div className="flex items-center gap-3">
                      <UserAvatar name={worker.display_name} size={40} muted={!worker.active} />
                      <div className="min-w-0">
                        <Link
                          to={`/workers/${worker.id}`}
                          className={`block truncate text-base font-bold hover:text-brand-red hover:underline focus-visible:outline-2 focus-visible:outline-brand-green ${worker.active ? '' : 'text-muted'}`}
                        >
                          {worker.display_name}
                        </Link>
                        <p className="truncate text-sm text-muted">{`${worker.first_name} ${worker.last_name}`}</p>
                      </div>
                    </div>
                  </th>
                  <td className={`${bodyCell} text-muted tabular-nums`}>
                    <span dir="ltr">{maskIdNumber(worker.id_number)}</span>
                  </td>
                  {showPay && (
                    <td className={bodyCell}>{worker.pay && <PayTypePill payType={worker.pay.pay_type} />}</td>
                  )}
                  {showPay && (
                    <td className={bodyCell}>
                      {worker.pay ? <PayAmount pay={worker.pay} /> : <span className="text-muted">לא נקבע</span>}
                    </td>
                  )}
                  <td className={bodyCell}>
                    <StatusPill active={worker.active} />
                  </td>
                  <td className={`${bodyCell} text-end`}>
                    <button
                      type="button"
                      onClick={() => onEdit(worker)}
                      aria-label={`עריכת ${worker.display_name}`}
                      className="min-h-11 rounded-lg border border-border bg-surface px-4 font-body text-[15px] font-semibold hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green"
                    >
                      עריכה
                    </button>
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  )
}
