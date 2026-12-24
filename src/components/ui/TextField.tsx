import { useId, type ComponentProps, type ReactNode } from 'react'
import Input from './Input'
import PasswordInput from './PasswordInput'

type TextFieldProps = ComponentProps<'input'> & {
  label: string
  labelAction?: ReactNode
  /** Small grey help text under the field, e.g. "9 ספרות, כולל ספרת ביקורת". */
  hint?: string
  error?: string
}

export default function TextField({
  label,
  labelAction,
  hint,
  error,
  id,
  type = 'text',
  ...rest
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`

  // Screen readers read the hint and the error after the label.
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  const inputProps = {
    id: inputId,
    hasError: Boolean(error),
    'aria-describedby': describedBy,
    ...rest,
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={inputId} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        {labelAction}
      </div>

      {type === 'password' ? <PasswordInput {...inputProps} /> : <Input type={type} {...inputProps} />}

      {hint && (
        <p id={hintId} className="text-[13px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
