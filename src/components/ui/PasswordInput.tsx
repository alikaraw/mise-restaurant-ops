import { useState, type ComponentProps } from 'react'
import Input from './Input'

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type'>

export default function PasswordInput({ className = '', dir, ...rest }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    // dir goes on the wrapper so the button (end-0) and the text padding (pe-12) are on the same side
    <div className="relative" dir={dir}>
      <Input type={isVisible ? 'text' : 'password'} className={`pe-12 ${className}`} {...rest} />

      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
        aria-label={isVisible ? 'הסתר סיסמה' : 'הצג סיסמה'}
        aria-pressed={isVisible}
        className="absolute inset-y-0 end-0 flex w-12 items-center justify-center rounded-lg text-muted hover:text-ink focus-visible:outline-3 focus-visible:outline-brand-green"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {isVisible && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  )
}
