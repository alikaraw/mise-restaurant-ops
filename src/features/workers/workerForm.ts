import { isValidIsraeliId, padIdNumber } from '../../lib/israeliId'
import { agorotToInput, inputToAgorot } from '../../lib/money'
import type { PayType, WorkerWithPay } from './workersApi'

// The add/edit form's values and checks, kept apart from the dialog's JSX.

/** Everything is a string while typing; it's converted only when saving. */
export type WorkerFormValues = {
  firstName: string
  lastName: string
  displayName: string
  idNumber: string
  payType: PayType
  amount: string
  active: boolean
}

export type WorkerFormErrors = Partial<Record<'firstName' | 'lastName' | 'displayName' | 'idNumber' | 'amount', string>>

const REQUIRED = 'שדה חובה'

/** Empty for a new worker, or the worker's current values when editing. */
export function initialValues(worker: WorkerWithPay | null): WorkerFormValues {
  return {
    firstName: worker?.first_name ?? '',
    lastName: worker?.last_name ?? '',
    displayName: worker?.display_name ?? '',
    idNumber: worker?.id_number ?? '',
    payType: worker?.pay?.pay_type ?? 'daily',
    amount: agorotToInput(worker?.pay?.amount_agorot ?? null),
    active: worker?.active ?? true,
  }
}

/** Returns an error message per field. Empty object = all good. */
export function validate(values: WorkerFormValues, showPay: boolean): WorkerFormErrors {
  const errors: WorkerFormErrors = {}
  if (!values.firstName.trim()) errors.firstName = REQUIRED
  if (!values.lastName.trim()) errors.lastName = REQUIRED
  if (!values.displayName.trim()) errors.displayName = REQUIRED

  const idNumber = padIdNumber(values.idNumber)
  if (!idNumber) errors.idNumber = REQUIRED
  else if (!isValidIsraeliId(idNumber)) errors.idNumber = 'תעודת זהות לא תקינה'

  if (showPay) {
    const amount = inputToAgorot(values.amount)
    if (amount === null) errors.amount = REQUIRED
    else if (Number.isNaN(amount) || amount <= 0) errors.amount = 'יש להזין סכום גדול מ-0'
  }
  return errors
}

/** Did the user change anything? Used to ask "לצאת בלי לשמור?" before closing. */
export function hasChanges(current: WorkerFormValues, initial: WorkerFormValues) {
  return (Object.keys(current) as (keyof WorkerFormValues)[]).some((key) => current[key] !== initial[key])
}
