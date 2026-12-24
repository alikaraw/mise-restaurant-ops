import { useId } from 'react'
import Input from '../../components/ui/Input'
import SegmentedControl from '../../components/ui/SegmentedControl'
import type { PayType } from './workersApi'

type PayFieldsProps = {
  payType: PayType
  onPayTypeChange: (payType: PayType) => void
  amount: string
  onAmountChange: (amount: string) => void
  error?: string
  /** Editing, and the type or amount differs from the current pay. */
  showChangeNote: boolean
}

const payTypeOptions: { value: PayType; label: string }[] = [
  { value: 'daily', label: 'שכר יומי' },
  { value: 'global', label: 'שכר גלובלי חודשי' },
]

/** Pay type + amount. Only rendered for users with wages access. */
export default function PayFields({ payType, onPayTypeChange, amount, onAmountChange, error, showChangeNote }: PayFieldsProps) {
  const amountId = useId()
  const errorId = `${amountId}-error`
  const noteId = `${amountId}-note`
  const isDaily = payType === 'daily'
  const describedBy = [error && errorId, showChangeNote && noteId].filter(Boolean).join(' ') || undefined

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold">סוג שכר</span>
        <SegmentedControl label="סוג שכר" options={payTypeOptions} value={payType} onChange={onPayTypeChange} tall />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={amountId} className="text-[15px] font-semibold">
          {isDaily ? 'שכר יומי' : 'שכר חודשי'}
        </label>
        {/* dir="ltr" on the wrapper: "₪" at the start (left) and "ליום" at the end (right) of the number */}
        <div className="relative" dir="ltr">
          <span aria-hidden className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-muted">
            ₪
          </span>
          <Input
            id={amountId}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
            hasError={Boolean(error)}
            aria-describedby={describedBy}
            className="ps-9 pe-20 tabular-nums"
          />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 end-3.5 flex items-center text-muted">
            {isDaily ? 'ליום' : 'לחודש'}
          </span>
        </div>
        {error && (
          <p id={errorId} className="text-sm text-danger">
            {error}
          </p>
        )}
        {showChangeNote && (
          <p id={noteId} className="text-[13px] text-muted">
            השינוי יחול מהיום. ימים קודמים יחושבו לפי השכר הקודם.
          </p>
        )}
      </div>
    </>
  )
}
