import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatAgorot } from '../../lib/money'
import type { Worker } from '../workers/workersApi'

export type WorkerTotals = Map<string, { sum: number; count: number }>

type WorkerTipGridProps = {
  /** null = still loading */
  workers: Worker[] | null
  totals: WorkerTotals
  onAdd: (worker: Worker) => void
}

/**
 * One big card per worker: tap → add a tip.
 * For now it shows every active worker. Once the Schedule exists, only those marked "עבד" that day.
 */
export default function WorkerTipGrid({ workers, totals, onAdd }: WorkerTipGridProps) {
  if (workers === null) {
    return (
      <div aria-hidden className="grid grid-cols-2 gap-2.5 lg:gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-23 animate-pulse rounded-2xl border border-divider bg-surface lg:h-28" />
        ))}
      </div>
    )
  }

  if (workers.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-divider bg-surface p-6 text-center">
        <p className="text-base text-muted">אין עובדים פעילים.</p>
        <Link to="/workers" className="flex min-h-11 items-center font-semibold text-brand-red hover:underline">
          לדף העובדים
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:gap-3">
      {workers.map((worker) => {
        const { sum, count } = totals.get(worker.id) ?? { sum: 0, count: 0 }
        return (
          <button
            key={worker.id}
            type="button"
            onClick={() => onAdd(worker)}
            aria-label={`הוספת טיפ ל${worker.display_name}, עד עכשיו ${formatAgorot(sum)}`}
            className="flex min-h-23 flex-col justify-between gap-2 rounded-2xl border border-divider bg-surface px-3.5 py-3 text-start font-body shadow-xs hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green lg:min-h-28 lg:px-[18px] lg:py-4"
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className="truncate font-heading text-[19px] font-bold lg:text-[22px]">{worker.display_name}</span>
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-red text-on-brand lg:size-9"
              >
                <Plus size={20} strokeWidth={2} />
              </span>
            </span>
            {count === 0 ? (
              <span className="text-[15px] text-muted">אין עדיין</span>
            ) : (
              <span>
                <span dir="ltr" className="font-bold text-ink tabular-nums">
                  {formatAgorot(sum)}
                </span>
                <span className="text-[15px] text-muted"> · {count} טיפים</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
