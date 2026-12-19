import type { ComponentProps } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'outline'
type ButtonSize = 'md' | 'lg'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand-red text-white hover:bg-brand-red-hover focus-visible:outline-brand-red',
  secondary: 'bg-brand-green text-white hover:bg-brand-green-hover focus-visible:outline-brand-green',
  outline:
    'border-2 border-brand-green bg-surface text-brand-green hover:bg-brand-green/5 focus-visible:outline-brand-green',
}

const sizeClasses: Record<ButtonSize, string> = {
  md: 'min-h-11 px-5 text-base font-semibold',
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
