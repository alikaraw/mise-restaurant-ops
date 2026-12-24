import { Pencil } from 'lucide-react'
import { formatTime } from '../../lib/dates'
import { formatAgorot } from '../../lib/money'
import type { Worker } from '../workers/workersApi'
import SwipeRow from './SwipeRow'
import type { Tip } from './tipsApi'

type RecentTipsProps = {
  /** null = still loading */
  tips: Tip[] | null
  workersById: Map<string, Worker>
  /** The tip that was just added: highlighted while its undo toast shows */
  highlightedId: string | null
  onEdit: (tip: Tip) => void
  onDelete: (tip: Tip) => void
}

/** The day's tips, newest first. Swipe a row right to delete it; the pencil opens the edit sheet. */
export default function RecentTips({ tips, workersById, highlightedId, onEdit, onDelete }: RecentTipsProps) {
  return (
    <section className="flex flex-col gap-2.5 lg:rounded-2xl lg:border lg:border-divider lg:bg-surface lg:px-5 lg:py-[18px]">
      <h2 className="font-heading text-lg font-bold lg:text-xl">
        <span className="lg:hidden">רישומים אחרונים</span>
        <span className="hidden lg:inline">רישומים של היום</span>
      </h2>

      {tips !== null && tips.length === 0 ? (
        <p className="rounded-[14px] border border-divider bg-surface p-6 text-center text-muted lg:border-0 lg:p-4">
          עוד לא נרשמו טיפים היום.
        </p>
      ) : (
        <ul className="overflow-hidden rounded-[14px] border border-divider bg-surface lg:rounded-none lg:border-0">
          {tips === null
            ? Array.from({ length: 4 }, (_, index) => (
                <li key={index} aria-hidden className="flex min-h-13 items-center gap-3 border-b border-divider-soft px-3.5 last:border-b-0">
                  <span className="h-4 w-full animate-pulse rounded bg-divider" />
                </li>
              ))
            : tips.map((tip) => {
                const name = workersById.get(tip.worker_id)?.display_name ?? '—'
                const time = formatTime(tip.created_at)
                return (
                  <li key={tip.id} className="border-b border-divider-soft last:border-b-0">
                    <SwipeRow
                      onSwipe={() => onDelete(tip)}
                      className={`transition-colors duration-[1500ms] ${tip.id === highlightedId ? 'bg-warning-bg' : 'bg-surface'}`}
                    >
                      <div className="flex min-h-13 items-center gap-3 ps-3.5 pe-1 lg:px-0">
                        <span className="w-11 shrink-0 text-sm text-muted tabular-nums">{time}</span>
                        <span className="min-w-0 flex-1 truncate text-base font-semibold">{name}</span>
                        <span dir="ltr" className="text-base font-bold tabular-nums">
                          {formatAgorot(tip.amount_agorot)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onEdit(tip)}
                          aria-label={`עריכת הטיפ של ${name} מ-${time}`}
                          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg font-body text-sm font-semibold text-muted hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green lg:px-2 lg:text-brand-red"
                        >
                          <Pencil size={18} strokeWidth={1.8} aria-hidden className="lg:hidden" />
                          <span aria-hidden className="hidden lg:inline">עריכה</span>
                        </button>
                      </div>
                    </SwipeRow>
                  </li>
                )
              })}
        </ul>
      )}

      <p className="text-sm text-muted lg:hidden">טיפים במזומן נרשמים בסוף היום בלוח העבודה.</p>
    </section>
  )
}
