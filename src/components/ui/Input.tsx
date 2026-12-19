import type { ComponentProps } from 'react'

type InputProps = ComponentProps<'input'> & {
  hasError?: boolean
}

export default function Input({ hasError = false, className = '', ...rest }: InputProps) {
  return (
    <input
      aria-invalid={hasError || undefined}
      className={`h-12 w-full rounded-lg border bg-surface px-3.5 text-base text-ink outline-none placeholder:text-muted focus:outline-3 focus:outline-offset-1 focus:outline-brand-green ${
        hasError ? 'border-danger' : 'border-border'
      } ${className}`}
      {...rest}
    />
  )
}
