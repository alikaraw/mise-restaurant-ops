import { useId, type ComponentProps, type ReactNode } from 'react'
import Input from './Input'
import PasswordInput from './PasswordInput'

type TextFieldProps = ComponentProps<'input'> & {
  label: string
  /** Optional element on the end side of the label row, e.g. a "forgot password" link */
  labelAction?: ReactNode
  error?: string
}

export default function TextField({
  label,
  labelAction,
  error,
  id,
  type = 'text',
  ...rest
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  const inputProps = {
    id: inputId,
    hasError: Boolean(error),
    'aria-describedby': error ? errorId : undefined,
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

      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
