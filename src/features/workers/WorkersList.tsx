import UserAvatar from '../../components/ui/UserAvatar'
import { PayAmount, StatusPill } from './WorkerBadges'
import type { WorkerWithPay } from './workersApi'

type WorkersListProps = {
  /** null = still loading (shows 5 skeleton cards) */
  workers: WorkerWithPay[] | null
  showPay: boolean
  onEdit: (worker: WorkerWithPay) => void
}

/** Below lg: a list of cards instead of the table. The whole card is a button that opens the form. */
export default function WorkersList({ workers, showPay, onEdit }: WorkersListProps) {
  if (workers === null) {
    return (
      <ul aria-hidden className="flex flex-col gap-2.5 lg:hidden">
        {Array.from({ length: 5 }, (_, index) => (
          <li key={index} className="h-17 animate-pulse rounded-[14px] border border-divider bg-surface" />
        ))}
      </ul>
    )
  }

  return (
    <ul className="flex flex-col gap-2.5 lg:hidden">
      {workers.map((worker) => (
        <li key={worker.id}>
          <button
            type="button"
            onClick={() => onEdit(worker)}
            className="flex w-full items-center gap-3 rounded-[14px] border border-divider bg-surface px-3.5 py-3 text-start font-body hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green"
          >
            <UserAvatar name={worker.display_name} size={44} muted={!worker.active} />
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-base font-bold ${worker.active ? '' : 'text-muted'}`}>
                {worker.display_name}
              </span>
              <span className="block truncate text-sm text-muted">{`${worker.first_name} ${worker.last_name}`}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1 text-[15px]">
              {showPay && worker.pay && <PayAmount pay={worker.pay} />}
              <StatusPill active={worker.active} small />
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
