import { ArrowRight, Pencil } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import UserAvatar from '../components/ui/UserAvatar'
import { useAuth } from '../features/auth/AuthProvider'
import PayHistory from '../features/workers/PayHistory'
import { StatusPill } from '../features/workers/WorkerBadges'
import { getWorkerDetails, type WorkerDetails } from '../features/workers/workerDetailsApi'
import WorkerFormDialog from '../features/workers/WorkerFormDialog'
import MonthOverview from '../features/workers/MonthOverview'
import { canAccess } from '../lib/access'
import { maskIdNumber } from '../lib/israeliId'

/** Reads the worker's id from the address. The key makes a different worker start from a clean page. */
export default function WorkerDetailsPage() {
  const { id = '' } = useParams()
  return (
    <div className="flex flex-col gap-5">
      <Link
        to="/workers"
        className="flex min-h-11 w-fit items-center gap-1.5 font-semibold text-brand-red hover:text-brand-red-hover hover:underline"
      >
        <ArrowRight size={18} aria-hidden />
        לכל העובדים
      </Link>
      <Details key={id} id={id} />
    </div>
  )
}

function Details({ id }: { id: string }) {
  const { profile } = useAuth()
  const showPay = profile ? canAccess(profile.role, 'wages') : false
  const showToast = useToast()
  const [details, setDetails] = useState<WorkerDetails | null>() // undefined = loading, null = no such worker
  const [error, setError] = useState<string>()
  // key changes on every open, so the form starts with the current values
  const [form, setForm] = useState({ open: false, key: 0 })

  const load = useCallback(() => {
    getWorkerDetails(id, showPay)
      .then((loaded) => {
        setDetails(loaded)
        setError(undefined)
      })
      .catch((loadError: Error) => setError(loadError.message))
  }, [id, showPay])

  useEffect(load, [load])

  if (error && !details) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert>{error}</Alert>
        <Button variant="neutral" onClick={load}>לנסות שוב</Button>
      </div>
    )
  }
  if (details === undefined) {
    return <div aria-hidden className="h-24 animate-pulse rounded-2xl border border-divider bg-surface" />
  }
  if (details === null) {
    return <p className="rounded-2xl border border-divider bg-surface p-8 text-center text-muted">העובד לא נמצא.</p>
  }

  const { worker, payHistory } = details
  const closeForm = () => setForm((current) => ({ ...current, open: false }))

  return (
    <>
      <title>{`${worker.display_name} – Mise`}</title>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar name={worker.display_name} size={44} muted={!worker.active} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="font-heading text-[26px] leading-tight font-bold text-brand-red lg:text-[32px]">
                {worker.display_name}
              </h1>
              <StatusPill active={worker.active} />
            </div>
            <p className="text-muted">
              {worker.first_name} {worker.last_name} · ת״ז{' '}
              <span dir="ltr" className="tabular-nums">{maskIdNumber(worker.id_number)}</span>
            </p>
          </div>
        </div>
        <Button variant="neutral" onClick={() => setForm((current) => ({ open: true, key: current.key + 1 }))}>
          <Pencil size={18} strokeWidth={1.8} aria-hidden />
          עריכה
        </Button>
      </header>

      <div className={`grid items-start gap-6 ${showPay ? 'xl:grid-cols-[1fr_320px]' : ''}`}>
        <MonthOverview workerId={worker.id} payHistory={payHistory} showPay={showPay} />
        {showPay && <PayHistory history={payHistory} />}
      </div>

      <WorkerFormDialog
        key={form.key}
        open={form.open}
        worker={{ ...worker, pay: payHistory[0] ?? null }}
        showPay={showPay}
        onClose={closeForm}
        onDone={(message) => {
          closeForm()
          showToast(message)
          load()
        }}
      />
    </>
  )
}
