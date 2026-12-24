type Option<T extends string> = { value: T; label: string }

type SegmentedControlProps<T extends string> = {
  /** Read by screen readers as the name of the group, e.g. "סינון לפי סטטוס". */
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  /** Buttons 44px high instead of 40px (inside forms). */
  tall?: boolean
  /** Width/layout from outside, e.g. "w-full lg:w-fit". The buttons always share the width equally. */
  className?: string
}

/** A row of joined buttons where exactly one is chosen (aria-pressed tells screen readers which). */
export default function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  tall = false,
  className = '',
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-track p-1 ${className}`}
    >
      {options.map((option) => {
        const isSelected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={`grid min-w-22 place-items-center rounded-lg px-4 font-body text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-brand-green ${
              tall ? 'min-h-11' : 'min-h-10'
            } ${isSelected ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
          >
            {/* Bold text is wider. An invisible bold copy in the same grid cell reserves that width,
                so the buttons don't change size when the selection moves. */}
            <span aria-hidden className="invisible col-start-1 row-start-1 font-bold">
              {option.label}
            </span>
            <span className={`col-start-1 row-start-1 ${isSelected ? 'font-bold' : 'font-semibold'}`}>
              {option.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
