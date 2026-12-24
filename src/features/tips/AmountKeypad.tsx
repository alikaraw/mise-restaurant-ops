import { Delete } from 'lucide-react'
import { useEffect } from 'react'
import { pressKey } from './keypad'

type AmountKeypadProps = {
  value: string
  onChange: (value: string) => void
  /** Enter on a physical keyboard */
  onSubmit: () => void
  /** Listen to the physical keyboard. False while the sheet is closed (it stays rendered while sliding away). */
  listenToKeyboard: boolean
}

const QUICK_AMOUNTS = ['10', '20', '30', '50']
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace']

/**
 * Big amount display + quick amounts + a phone-style keypad.
 * No <input>, so the phone's own keyboard never opens. On a computer, typing works too.
 */
export default function AmountKeypad({ value, onChange, onSubmit, listenToKeyboard }: AmountKeypadProps) {
  // Physical keyboard: digits, point (or comma), Backspace, Enter.
  useEffect(() => {
    if (!listenToKeyboard) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === 'Enter') {
        event.preventDefault() // otherwise Enter would also "click" the focused button
        onSubmit()
        return
      }
      const key = event.key === 'Backspace' ? 'backspace' : event.key === ',' ? '.' : event.key
      if (KEYS.includes(key)) {
        event.preventDefault()
        onChange(pressKey(value, key))
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [value, onChange, onSubmit, listenToKeyboard])

  return (
    <>
      <output
        aria-live="polite"
        dir="ltr"
        className={`py-1 text-center font-heading text-5xl font-bold tabular-nums ${value ? 'text-ink' : 'text-border'}`}
      >
        ₪{value || '0'}
      </output>

      {/* Quick amounts SET the amount, they don't add to it */}
      <div className="grid grid-cols-4 gap-2">
        {QUICK_AMOUNTS.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => onChange(amount)}
            className="min-h-11 rounded-full border border-divider bg-cream font-body text-base font-bold tabular-nums hover:bg-divider focus-visible:outline-2 focus-visible:outline-brand-green"
          >
            ₪{amount}
          </button>
        ))}
      </div>

      {/* dir="ltr": digits run 1 2 3 from left to right, like a phone keypad */}
      <div dir="ltr" className="grid grid-cols-3 gap-2">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(pressKey(value, key))}
            aria-label={key === 'backspace' ? 'מחיקת ספרה' : key === '.' ? 'נקודה' : undefined}
            className="flex h-[54px] items-center justify-center rounded-xl bg-surface-muted font-heading text-2xl font-medium hover:bg-divider active:bg-divider focus-visible:outline-2 focus-visible:outline-brand-green lg:h-13 lg:text-[22px]"
          >
            {key === 'backspace' ? <Delete size={24} strokeWidth={1.8} aria-hidden /> : key}
          </button>
        ))}
      </div>
    </>
  )
}
