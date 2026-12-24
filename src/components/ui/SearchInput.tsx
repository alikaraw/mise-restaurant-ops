import { Search } from 'lucide-react'
import type { ComponentProps } from 'react'
import Input from './Input'

type SearchInputProps = Omit<ComponentProps<typeof Input>, 'type'> & {
  /** No visible label, so this name is required for screen readers. */
  'aria-label': string
}

/** A text field with a magnifier icon at the start. */
export default function SearchInput({ className = '', ...rest }: SearchInputProps) {
  return (
    <div className="relative">
      <Search
        size={20}
        strokeWidth={1.8}
        aria-hidden
        className="pointer-events-none absolute inset-y-0 start-3.5 my-auto text-muted"
      />
      <Input type="search" className={`ps-11 ${className}`} {...rest} />
    </div>
  )
}
