import type { ReactNode } from 'react'

type AlertVariant = 'success' | 'warning' | 'danger'

type AlertProps = {
  variant?: AlertVariant
  children: ReactNode
}

const variantClasses: Record<AlertVariant, string> = {
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
}

export default function Alert({ variant = 'danger', children }: AlertProps) {
  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={`rounded-lg px-4 py-3 text-sm font-semibold ${variantClasses[variant]}`}
    >
      {children}
    </div>
  )
}
