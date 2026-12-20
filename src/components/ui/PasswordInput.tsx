import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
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
        {isVisible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  )
}
