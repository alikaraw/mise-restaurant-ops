import { useId, useState, type FormEvent } from 'react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import TextField from '../../components/ui/TextField'
import type { Worker } from '../workers/workersApi'
import { markRange, type Status } from './scheduleApi'
import { fieldClasses, StatusSelect } from './StatusFields'

type RangeDialogProps = {
  open: boolean
  /** Active workers */
  workers: Worker[]
  /** Both dates start here */
  initialDay: string
  onClose: () => void
  /** Saved: the page closes the dialog, reloads and shows this message. */
  onDone: (message: string) => void
}

const countDays = (count: number) => (count === 1 ? 'יום אחד' : `${count} ימים`)

function resultMessage(marked: number, skipped: number) {
  if (marked === 0 && skipped === 0) return 'אין ימי עבודה בתאריכים האלה'
  const skippedText = skipped > 0 ? `דילגנו על ${countDays(skipped)} עם טיפים במזומן` : ''
  if (marked === 0) return skippedText
  return [`סומנו ${countDays(marked)}`, skippedText].filter(Boolean).join(', ')
}

/** "סימון כמה ימים": one status for one worker, from date to date. Give it a new `key` on every open. */
export default function RangeDialog({ open, workers, initialDay, onClose, onDone }: RangeDialogProps) {
  const formId = useId()
  const workerFieldId = useId()
  const statusFieldId = useId()
  const [workerId, setWorkerId] = useState('')
  const [status, setStatus] = useState<Status>('sick')
  const [from, setFrom] = useState(initialDay)
  const [to, setTo] = useState(initialDay)
  const [error, setError] = useState<string>()
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!workerId) return setError('יש לבחור עובד')
    if (!from || !to) return setError('יש לבחור תאריכים')
    if (to < from) return setError('תאריך הסיום לפני תאריך ההתחלה')

    setError(undefined)
    setIsSaving(true)
    try {
      const { marked, skipped } = await markRange(workerId, status, from, to)
      onDone(resultMessage(marked, skipped))
    } catch (saveError) {
      setError((saveError as Error).message)
    }
    setIsSaving(false)
  }

  return (
    <Modal
      open={open}
      onClose={() => !isSaving && onClose()}
      title="סימון כמה ימים"
      footer={
        <div className="flex items-center gap-3">
          <Button type="submit" form={formId} size="lg" disabled={isSaving} className="flex-1">
            {isSaving ? 'שומר…' : 'סימון'}
          </Button>
          <Button variant="neutral" size="lg" onClick={onClose} disabled={isSaving}>
            ביטול
          </Button>
        </div>
      }
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={workerFieldId} className="text-[15px] font-semibold">עובד</label>
          <select
            id={workerFieldId}
            data-autofocus
            value={workerId}
            onChange={(event) => setWorkerId(event.target.value)}
            className={`${fieldClasses} h-12 cursor-pointer border-border bg-surface lg:text-base`}
          >
            <option value="">בחירת עובד</option>
            {workers.map((worker) => (
              <option key={worker.id} value={worker.id}>{worker.display_name}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={statusFieldId} className="text-[15px] font-semibold">סטטוס</label>
          <StatusSelect id={statusFieldId} value={status} onChange={setStatus} className="h-12 lg:text-base" />
        </div>
        <TextField label="מתאריך" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <TextField label="עד תאריך" type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} />

        <p className="col-span-2 text-sm text-muted">
          ימים שהמסעדה סגורה בהם לא יסומנו. לביטול סימון קודם בוחרים ״עבד״.
        </p>
        {error && <div className="col-span-2"><Alert>{error}</Alert></div>}
      </form>
    </Modal>
  )
}
