import { useId, useState, type FormEvent } from 'react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'
import Switch from '../../components/ui/Switch'
import TextField from '../../components/ui/TextField'
import { padIdNumber } from '../../lib/israeliId'
import { inputToAgorot } from '../../lib/money'
import PayFields from './PayFields'
import { hasChanges, initialValues, validate, type WorkerFormErrors, type WorkerFormValues } from './workerForm'
import { DuplicateIdNumberError, saveWorker, type WorkerWithPay } from './workersApi'

type WorkerFormDialogProps = {
  open: boolean
  /** null = add a new worker */
  worker: WorkerWithPay | null
  /** Show and save pay (wages access). */
  showPay: boolean
  onClose: () => void
  /** Saved: the page closes the dialog, reloads and shows this message. */
  onDone: (message: string) => void
}

export default function WorkerFormDialog({ open, worker, showPay, onClose, onDone }: WorkerFormDialogProps) {
  const formId = useId()
  const activeLabelId = useId()
  const activeHintId = useId()
  const [initial] = useState(() => initialValues(worker))
  const [values, setValues] = useState<WorkerFormValues>(initial)
  const [errors, setErrors] = useState<WorkerFormErrors>({})
  const [serverError, setServerError] = useState<string>()
  const [isSaving, setIsSaving] = useState(false)

  const set = <K extends keyof WorkerFormValues>(key: K, value: WorkerFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  const payChanged =
    worker?.pay != null &&
    (values.payType !== worker.pay.pay_type || inputToAgorot(values.amount) !== worker.pay.amount_agorot)

  function requestClose() {
    if (isSaving) return
    if (hasChanges(values, initial) && !window.confirm('לצאת בלי לשמור?')) return
    onClose()
  }

  // Runs a server action with the spinner on; shows the error message if it fails.
  async function run(action: () => Promise<void>) {
    setServerError(undefined)
    setIsSaving(true)
    try {
      await action()
    } catch (error) {
      if (error instanceof DuplicateIdNumberError) setErrors({ idNumber: error.message })
      else setServerError((error as Error).message)
    }
    setIsSaving(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const newErrors = validate(values, showPay)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    run(async () => {
      await saveWorker({
        id: worker?.id ?? null,
        id_number: padIdNumber(values.idNumber),
        first_name: values.firstName.trim(),
        last_name: values.lastName.trim(),
        display_name: values.displayName.trim(),
        active: values.active,
        pay: showPay ? { pay_type: values.payType, amount_agorot: inputToAgorot(values.amount) as number } : null,
      })
      onDone('העובד נשמר')
    })
  }

  return (
    <Modal
      open={open}
      onClose={requestClose}
      title={worker ? 'עריכת עובד' : 'עובד חדש'}
      footer={
        <div className="flex items-center gap-3">
          <Button type="submit" form={formId} size="lg" disabled={isSaving} className="flex-1">
            {isSaving ? (
              <>
                <Spinner />
                שומר…
              </>
            ) : (
              'שמירה'
            )}
          </Button>
          <Button variant="neutral" size="lg" onClick={requestClose} disabled={isSaving}>
            ביטול
          </Button>
        </div>
      }
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="flex flex-col gap-3.5 lg:gap-[18px]">
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="שם פרטי"
            data-autofocus
            value={values.firstName}
            onChange={(event) => set('firstName', event.target.value)}
            // A new nickname starts as the first name, the user can change it
            onBlur={() => !values.displayName.trim() && set('displayName', values.firstName.trim())}
            error={errors.firstName}
          />
          <TextField
            label="שם משפחה"
            value={values.lastName}
            onChange={(event) => set('lastName', event.target.value)}
            error={errors.lastName}
          />
          <div className="col-span-2 lg:col-span-1">
            <TextField
              label="שם תצוגה / כינוי"
              hint="כך יופיע בלוח העבודה ובטיפים"
              value={values.displayName}
              onChange={(event) => set('displayName', event.target.value)}
              error={errors.displayName}
            />
          </div>
          <div className="col-span-2 lg:col-span-1">
            <TextField
              label="תעודת זהות"
              hint="9 ספרות, כולל ספרת ביקורת"
              dir="ltr"
              inputMode="numeric"
              maxLength={9}
              autoComplete="off"
              className="text-left tabular-nums"
              value={values.idNumber}
              onChange={(event) => set('idNumber', event.target.value)}
              onBlur={() => set('idNumber', padIdNumber(values.idNumber))}
              error={errors.idNumber}
            />
          </div>
        </div>

        {showPay && (
          <PayFields
            payType={values.payType}
            onPayTypeChange={(payType) => set('payType', payType)}
            amount={values.amount}
            onAmountChange={(amount) => set('amount', amount)}
            error={errors.amount}
            showChangeNote={payChanged}
          />
        )}

        <div className="flex items-center justify-between gap-4 rounded-xl bg-cream px-4 py-3">
          <div>
            <p id={activeLabelId} className="text-[15px] font-bold">עובד פעיל</p>
            <p id={activeHintId} className="text-[13px] text-muted">עובד לא פעיל לא מופיע בלוח העבודה ובטיפים</p>
          </div>
          <Switch
            checked={values.active}
            onChange={(active) => set('active', active)}
            labelledBy={activeLabelId}
            describedBy={activeHintId}
          />
        </div>

        {serverError && <Alert>{serverError}</Alert>}
      </form>
    </Modal>
  )
}
