import { Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/Toast'
import { useAuth } from '../features/auth/AuthProvider'
import WorkerFormDialog from '../features/workers/WorkerFormDialog'
import WorkersList from '../features/workers/WorkersList'
import WorkersTable from '../features/workers/WorkersTable'
import WorkersToolbar, { type StatusFilter } from '../features/workers/WorkersToolbar'
import { listWorkers, type WorkerWithPay } from '../features/workers/workersApi'
import { canAccess } from '../lib/access'
import { useDebouncedValue } from '../lib/useDebouncedValue'

// key changes on every open, so the dialog starts with a fresh, empty (or freshly filled) form.
type FormState = { open: boolean; worker: WorkerWithPay | null; key: number }

// Active workers first, then by display name in Hebrew order.
function byActiveThenName(a: WorkerWithPay, b: WorkerWithPay) {
  if (a.active !== b.active) return a.active ? -1 : 1
  return a.display_name.localeCompare(b.display_name, 'he')
}

export default function WorkersPage() {
  const { profile } = useAuth()
  const showPay = profile ? canAccess(profile.role, 'wages') : false
  const showToast = useToast()

  const [workers, setWorkers] = useState<WorkerWithPay[] | null>(null) // null = loading
  const [loadError, setLoadError] = useState<string>()
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 200)
  const [status, setStatus] = useState<StatusFilter>('active')
  const [form, setForm] = useState<FormState>({ open: false, worker: null, key: 0 })

  const load = useCallback(() => {
    listWorkers(showPay)
      .then((list) => setWorkers(list.sort(byActiveThenName)))
      .catch((error: Error) => setLoadError(error.message))
  }, [showPay])

  useEffect(load, [load])

  const openForm = (worker: WorkerWithPay | null) => setForm((current) => ({ open: true, worker, key: current.key + 1 }))
  const closeForm = () => setForm((current) => ({ ...current, open: false }))

  function handleDone(message: string) {
    closeForm()
    showToast(message)
    load()
  }

  // Filtering happens in the browser: a restaurant has tens of workers, not thousands.
  const query = debouncedSearch.trim().toLowerCase()
  const visibleWorkers = workers?.filter((worker) => {
    if (status === 'active' && !worker.active) return false
    if (status === 'inactive' && worker.active) return false
    if (!query) return true
    return [worker.first_name, worker.last_name, worker.display_name, worker.id_number].some((text) =>
      text.toLowerCase().includes(query),
    )
  })

  const activeCount = workers?.filter((worker) => worker.active).length ?? 0

  return (
    <>
      <PageHeader
        title="עובדים"
        subtitle={workers ? `${activeCount} פעילים · ${workers.length} בסך הכול` : undefined}
        actions={
          <Button size="cta" onClick={() => openForm(null)}>
            <Plus size={20} strokeWidth={1.8} aria-hidden />
            <span className="lg:hidden">הוספה</span>
            <span className="hidden lg:inline">הוספת עובד</span>
          </Button>
        }
      />

      <WorkersToolbar search={search} onSearchChange={setSearch} status={status} onStatusChange={setStatus} />

      {loadError ? (
        <Alert>{loadError}</Alert>
      ) : workers?.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-divider bg-surface p-8 text-center">
          <p className="text-base text-muted">אין עובדים עדיין</p>
          <Button onClick={() => openForm(null)}>
            <Plus size={20} strokeWidth={1.8} aria-hidden />
            הוספת עובד
          </Button>
        </div>
      ) : visibleWorkers?.length === 0 ? (
        <p className="rounded-2xl border border-divider bg-surface p-8 text-center text-base text-muted">
          לא נמצאו עובדים
        </p>
      ) : (
        <>
          <WorkersTable workers={visibleWorkers ?? null} showPay={showPay} onEdit={openForm} />
          <WorkersList workers={visibleWorkers ?? null} showPay={showPay} onEdit={openForm} />
        </>
      )}

      <WorkerFormDialog
        key={form.key}
        open={form.open}
        worker={form.worker}
        showPay={showPay}
        onClose={closeForm}
        onDone={handleDone}
      />
    </>
  )
}
