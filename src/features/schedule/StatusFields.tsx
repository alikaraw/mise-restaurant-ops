import type { ComponentProps } from 'react'
import { statuses, statusLabels, type Status } from './scheduleApi'

// Small pieces shared by the desktop table and the phone cards.

// text-base (16px) on phones, otherwise iPhones zoom in when the field gets focus
export const fieldClasses =
  'w-full rounded-lg border px-3 text-base text-ink outline-none placeholder:text-muted focus:outline-2 focus:outline-brand-green lg:text-[15px]'

const pillClasses: Record<Status, string> = {
  worked: 'bg-success-bg text-success',
  vacation: 'bg-warning-bg text-warning',
  sick: 'bg-danger-bg text-danger',
  absent: 'bg-inactive-bg text-muted',
}

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[13px] font-semibold ${pillClasses[status]}`}>
      {statusLabels[status]}
    </span>
  )
}

type StatusSelectProps = Omit<ComponentProps<'select'>, 'value' | 'onChange'> & {
  value: Status
  onChange: (status: Status) => void
}

/** Looks the same whatever is chosen, on purpose. */
export function StatusSelect({ value, onChange, className = '', ...rest }: StatusSelectProps) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as Status)}
      className={`${fieldClasses} cursor-pointer border-border bg-surface font-semibold ${className}`}
      {...rest}
    >
      {statuses.map((status) => (
        <option key={status} value={status}>
          {statusLabels[status]}
        </option>
      ))}
    </select>
  )
}

type CashInputProps = {
  value: string
  onChange: (value: string) => void
  workerName: string
  isInvalid: boolean
  disabled?: boolean
  className?: string
}

export function CashInput({ value, onChange, workerName, isInvalid, disabled, className = '' }: CashInputProps) {
  return (
    <div className="relative">
      <span aria-hidden className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted">
        ₪
      </span>
      {/* The input itself is left-to-right, so its "end" is the right side: where the ₪ is */}
      <input
        dir="ltr"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label={`טיפים במזומן של ${workerName}, בשקלים`}
        aria-invalid={isInvalid || undefined}
        className={`${fieldClasses} pe-8 text-right tabular-nums disabled:cursor-not-allowed disabled:bg-cream ${
          isInvalid ? 'border-danger bg-danger-bg' : 'border-border bg-surface'
        } ${className}`}
      />
    </div>
  )
}
