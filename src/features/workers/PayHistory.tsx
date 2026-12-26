import { formatFullDate } from '../../lib/dates'
import { PayAmount } from './WorkerBadges'
import type { PayPeriod } from './workerDetailsApi'

/** Every pay the worker had, newest first. A new row is added when the pay is changed in the edit form. */
export default function PayHistory({ history }: { history: PayPeriod[] }) {
  return (
    <section aria-labelledby="pay-history" className="rounded-2xl border border-divider bg-surface px-5 py-4">
      <h2 id="pay-history" className="font-heading text-lg font-bold">
        היסטוריית שכר
      </h2>
      {history.length === 0 ? (
        <p className="mt-2 text-muted">לא נקבע שכר. אפשר להוסיף בעריכת העובד.</p>
      ) : (
        <ol className="mt-1">
          {history.map((pay, index) => (
            <li
              key={pay.id}
              className="flex flex-wrap items-center justify-between gap-x-3 border-b border-divider-soft py-2.5 last:border-b-0"
            >
              <PayAmount pay={pay} />
              <span className="text-sm text-muted">
                מ-{formatFullDate(pay.valid_from)}
                {index === 0 && ' · נוכחי'}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
