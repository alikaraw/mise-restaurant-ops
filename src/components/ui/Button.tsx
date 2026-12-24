import type { ComponentProps } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'neutral'
type ButtonSize = 'md' | 'cta' | 'lg'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand-red text-on-brand hover:bg-brand-red-hover focus-visible:outline-brand-red',
  secondary: 'bg-brand-green text-on-brand hover:bg-brand-green-hover focus-visible:outline-brand-green',
  outline:
    'border-2 border-brand-green bg-surface text-brand-green hover:bg-brand-green/5 focus-visible:outline-brand-green',
  // Quiet secondary action, e.g. "ביטול"
  neutral: 'border border-border bg-surface text-ink hover:bg-cream focus-visible:outline-brand-green',
}

const sizeClasses: Record<ButtonSize, string> = {
  md: 'min-h-11 px-5 text-base font-semibold',
  // The main action in a page header: 44px on phones, 48px from lg
  cta: 'min-h-11 px-4 text-base font-medium lg:min-h-12 lg:px-5 lg:text-[17px]',
  lg: 'min-h-13 px-6 text-lg font-medium',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-heading transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    />
  )
}
