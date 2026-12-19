import type { ComponentProps } from 'react'

type CardProps = ComponentProps<'div'>

export default function Card({ className = '', ...rest }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface p-6 shadow-sm ${className}`}
      {...rest}
    />
  )
}
