import { useEffect, useMemo, useState } from 'react'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import RecentTips from '../features/tips/RecentTips'
import ClosedDayNotice from '../features/tips/ClosedDayNotice'
import WorkerPickerSheet from '../features/tips/WorkerPickerSheet'
import TipSheet, { type TipSheetMode } from '../features/tips/TipSheet'
import TipsHeader, { TipsTotalCard } from '../features/tips/TipsHeader'
import type { Tip } from '../features/tips/tipsApi'
import { useDayTips } from '../features/tips/useDayTips'
import { useShiftWorkers } from '../features/tips/useShiftWorkers'
import WorkerTipGrid, { type WorkerTotals } from '../features/tips/WorkerTipGrid'
import { listWorkers, type Worker } from '../features/workers/workersApi'
import { todayInIsrael } from '../lib/dates'
import { formatAgorot } from '../lib/money'

// key changes on every open, so the sheet's amount starts fresh.
type SheetState = { open: boolean; mode: TipSheetMode | null; key: number }

export default function TipsPage() {
  const showToast = useToast()
  const [day, setDay] = useState(todayInIsrael)
  const { tips, loadError, add, updateAmount, remove, restore } = useDayTips(day)
  const [workers, setWorkers] = useState<Worker[] | null>(null) // all workers, also inactive (for old tips' names)
  const [workersError, setWorkersError] = useState<string>()
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const [sheet, setSheet] = useState<SheetState>({ open: false, mode: null, key: 0 })
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  useEffect(() => {
    listWorkers(false)
      .then(setWorkers)
      .catch((error: Error) => setWorkersError(error.message))
  }, [])

  const workersById = useMemo(() => new Map((workers ?? []).map((worker) => [worker.id, worker])), [workers])
  const { shiftWorkers, otherWorkers, isClosed } = useShiftWorkers(day, workers)

  // Per-worker sum and count, and the day's total.
  const totals: WorkerTotals = new Map()
  let totalAgorot = 0
  for (const tip of tips ?? []) {
    const current = totals.get(tip.worker_id) ?? { sum: 0, count: 0 }
    totals.set(tip.worker_id, { sum: current.sum + tip.amount_agorot, count: current.count + 1 })
    totalAgorot += tip.amount_agorot
  }

  const openSheet = (mode: TipSheetMode) => setSheet((current) => ({ open: true, mode, key: current.key + 1 }))
  const closeSheet = () => setSheet((current) => ({ ...current, open: false }))
  const showFailed = () => showToast('השמירה נכשלה, נסה שוב', { variant: 'danger' })

  async function handleAdd(worker: Worker, amountAgorot: number) {
    closeSheet()
    try {
      const tip = await add(worker.id, amountAgorot)
      // Highlight the new row while the undo toast is up (5 seconds)
      setHighlightedId(tip.id)
      setTimeout(() => setHighlightedId((id) => (id === tip.id ? null : id)), 5000)
      showToast(`נוסף ${formatAgorot(amountAgorot)} ל${worker.display_name}`, {
        duration: 5000,
        action: { label: 'ביטול', onClick: () => remove(tip).catch(showFailed) },
      })
    } catch {
      showFailed()
    }
  }

  async function handleSave(tip: Tip, amountAgorot: number) {
    closeSheet()
    try {
      await updateAmount(tip, amountAgorot)
      showToast('הטיפ עודכן', {
        duration: 5000,
        // Undo = save the old amount back
        action: {
          label: 'ביטול',
          onClick: () => updateAmount({ ...tip, amount_agorot: amountAgorot }, tip.amount_agorot).catch(showFailed),
        },
      })
    } catch {
      showFailed()
    }
  }

  async function handleDelete(tip: Tip) {
    closeSheet()
    try {
      await remove(tip)
      showToast('הטיפ נמחק', {
        duration: 5000,
        action: { label: 'ביטול', onClick: () => restore(tip).catch(showFailed) },
      })
    } catch {
      showFailed()
    }
  }

  function handleEdit(tip: Tip) {
    const worker = workersById.get(tip.worker_id)
    if (worker) openSheet({ kind: 'edit', worker, tip })
  }

  const counts = { totalAgorot, tipCount: tips?.length ?? 0, workerCount: isClosed ? 0 : (shiftWorkers?.length ?? 0) }

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <TipsHeader day={day} isToday={day === todayInIsrael()} onDayChange={setDay} {...counts} />

      {(loadError || workersError) && <Alert>{loadError ?? workersError}</Alert>}

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-4 lg:gap-3">
          <TipsTotalCard {...counts} />
          {isClosed ? (
            <ClosedDayNotice />
          ) : (
            <WorkerTipGrid
              workers={shiftWorkers}
              totals={totals}
              onAdd={(worker) => openSheet({ kind: 'add', worker })}
            />
          )}
          {!isClosed && otherWorkers.length > 0 && (
            <Button variant="neutral" onClick={() => setIsPickerOpen(true)}>
              עובד שלא מופיע ברשימה
            </Button>
          )}
        </div>

        <RecentTips
          tips={tips}
          workersById={workersById}
          highlightedId={highlightedId}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      <WorkerPickerSheet
        open={isPickerOpen}
        workers={otherWorkers}
        onClose={() => setIsPickerOpen(false)}
        onPick={(worker) => {
          setIsPickerOpen(false)
          openSheet({ kind: 'add', worker })
        }}
      />
      <TipSheet
        key={sheet.key}
        open={sheet.open}
        mode={sheet.mode}
        onClose={closeSheet}
        onAdd={handleAdd}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  )
}
