import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import { addMonths, formatMonth, monthRange, todayInIsrael } from '../../lib/dates'
import { formatAgorot } from '../../lib/money'
import { loadWorkerDays, type PayPeriod, type WorkerDay } from './workerDetailsApi'
import WorkerDaysList from './WorkerDaysList'
import { estimatePay, summarizeMonth } from './workerMonth'

type MonthOverviewProps = {
  workerId: string
  payHistory: PayPeriod[]
  showPay: boolean
}

const arrowButton =
  'flex size-11 items-center justify-center rounded-xl border border-border bg-surface hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green'

type State = { month: string; days: WorkerDay[] | null; error?: string }

function Stat({ label, detail, children }: { label: string; detail?: string; children: ReactNode }) {
  return (
    <div className="rounded-[14px] border border-divider bg-surface px-4 py-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-heading text-2xl font-bold tabular-nums">{children}</dd>
      {detail && <dd className="text-[13px] text-muted">{detail}</dd>}
    </div>
  )
}

/** One month of a worker: days by status, tips, estimated pay, and the list of days. */
export default function MonthOverview({ workerId, payHistory, showPay }: MonthOverviewProps) {
  const today = todayInIsrael()
  const currentMonth = today.slice(0, 7)
  const [month, setMonth] = useState(currentMonth)
  const [state, setState] = useState<State | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCancelled = false // moved to another month before the answer arrived: ignore it
    const { from, to } = monthRange(month)
    loadWorkerDays(workerId, from, to)
      .then((days) => !isCancelled && setState({ month, days }))
      .catch((error: Error) => !isCancelled && setState({ month, days: null, error: error.message }))
    return () => {
      isCancelled = true
    }
  }, [workerId, month, attempt])

  const { days, error } = state?.month === month ? state : { days: null, error: undefined }
  const summary = days && summarizeMonth(days, today)
  const pay = days && showPay ? estimatePay(days, payHistory, today) : null

  return (
    <section aria-label="סיכום חודשי" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 aria-live="polite" className="font-heading text-[22px] font-bold">
          {formatMonth(month)}
        </h2>
        <div className="flex gap-1">
          {/* RTL: going back in time points right */}
          <button type="button" aria-label="חודש קודם" onClick={() => setMonth(addMonths(month, -1))} className={arrowButton}>
            <ChevronRight size={20} aria-hidden />
          </button>
          <Button variant="neutral" disabled={month === currentMonth} onClick={() => setMonth(currentMonth)}>
            החודש
          </Button>
          <button type="button" aria-label="חודש הבא" onClick={() => setMonth(addMonths(month, 1))} className={arrowButton}>
            <ChevronLeft size={20} aria-hidden />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex flex-col items-start gap-3">
          <Alert>{error}</Alert>
          <Button variant="neutral" onClick={() => setAttempt((count) => count + 1)}>לנסות שוב</Button>
        </div>
      )}

      {!days && !error && (
        <div aria-hidden className="grid animate-pulse grid-cols-2 gap-2.5 motion-reduce:animate-none lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-20 rounded-[14px] border border-divider bg-surface" />
          ))}
        </div>
      )}

      {days && summary && (
        <>
          <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <Stat label="ימי עבודה">{summary.worked}</Stat>
            <Stat label="חופש">{summary.vacation}</Stat>
            <Stat label="מחלה">{summary.sick}</Stat>
            <Stat label="היעדרות">{summary.absent}</Stat>
          </dl>
          <dl className={`grid gap-2.5 ${pay ? 'sm:grid-cols-2' : ''}`}>
            <Stat
              label="טיפים"
              detail={`מזומן ${formatAgorot(summary.cash)} · אשראי ${formatAgorot(summary.credit)}`}
            >
              <span dir="ltr">{formatAgorot(summary.cash + summary.credit)}</span>
            </Stat>
            {pay && (
              <Stat label="שכר משוער, לפני טיפים" detail={pay.kind === 'amount' ? pay.explanation : pay.reason}>
                {pay.kind === 'amount' ? <span dir="ltr">{formatAgorot(pay.agorot)}</span> : '—'}
              </Stat>
            )}
          </dl>
          <WorkerDaysList days={days} today={today} />
        </>
      )}
    </section>
  )
}
