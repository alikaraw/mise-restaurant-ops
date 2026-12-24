type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  /** id of the visible text that names this switch */
  labelledBy: string
  /** id of the hint text under the name */
  describedBy?: string
}

/** On/off switch. A real button with role="switch", so keyboard and screen readers work. */
export default function Switch({ checked, onChange, labelledBy, describedBy }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      // after: an invisible area above and below, so the touch target is 44px high
      className={`relative inline-flex h-8 w-13 shrink-0 items-center rounded-full px-1 transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green ${
        checked ? 'bg-brand-green' : 'bg-border'
      }`}
    >
      {/* The knob starts on the start side (right in RTL) and moves left when on. */}
      <span
        aria-hidden
        className={`size-6 rounded-full bg-surface shadow transition-transform motion-reduce:transition-none ${
          checked ? '-translate-x-5' : ''
        }`}
      />
    </button>
  )
}
