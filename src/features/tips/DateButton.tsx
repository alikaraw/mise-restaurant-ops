import { CalendarDays } from 'lucide-react'
import { useRef } from 'react'
import { todayInIsrael } from '../../lib/dates'

type DateButtonProps = {
  /** "YYYY-MM-DD" */
  value: string
  onChange: (day: string) => void
  /** Visible text, e.g. "רביעי 16.12" or "החלפת תאריך" */
  label: string
}

/**
 * A button that opens the device's own date picker.
 * The real <input type="date"> sits invisible under the button; showPicker() opens it.
 */
export default function DateButton({ value, onChange, label }: DateButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function openPicker() {
    const input = inputRef.current
    if (!input) return
    // Older browsers without showPicker: focusing/clicking the input opens it instead
    if (typeof input.showPicker === 'function') input.showPicker()
    else input.click()
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={openPicker}
        className="flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-3 font-body text-[15px] font-semibold whitespace-nowrap hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green"
      >
        <CalendarDays size={20} strokeWidth={1.8} aria-hidden />
        {label}
      </button>
      <input
        ref={inputRef}
        type="date"
        value={value}
        max={todayInIsrael()} // no tips for days that haven't happened yet
        onChange={(event) => event.target.value && onChange(event.target.value)}
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0"
      />
    </div>
  )
}
