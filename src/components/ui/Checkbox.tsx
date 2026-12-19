import type { ComponentProps } from 'react'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string
}

export default function Checkbox({ label, className = '', ...rest }: CheckboxProps) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-ink ${className}`}>
      <input type="checkbox" className="size-5 shrink-0 cursor-pointer accent-brand-green" {...rest} />
      {label}
    </label>
  )
}
