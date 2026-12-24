import { X } from 'lucide-react'
import { useEffect, useId, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react'

type SheetProps = {
  open: boolean
  /** Called on X, Esc and a tap on the dark backdrop. */
  onClose: () => void
  title: string
  children: ReactNode
}

/**
 * Below lg: a panel that slides up from the bottom of the screen (thumb-friendly on a phone).
 * lg and up: a small centered dialog, 400px wide.
 * Built on the native <dialog>, like Modal: focus stays inside, Esc closes, focus returns on close.
 * The children stay rendered while it slides away; reset them with a `key` from the parent.
 */
export default function Sheet({ open, onClose, title, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()

    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault() // let the parent decide, like every other way of closing
    onClose()
  }

  // A tap that lands on the <dialog> itself (not on the content) was on the backdrop.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleClick}
      className="m-0 mt-auto max-h-[calc(100dvh-1rem)] w-full max-w-none translate-y-full overflow-y-auto rounded-t-[22px] bg-surface p-0 text-ink shadow-[0_-8px_30px_rgb(0_0_0/0.15)] transition-all transition-discrete duration-200 backdrop:bg-ink/45 open:translate-y-0 starting:open:translate-y-full motion-reduce:transition-none lg:m-auto lg:w-[400px] lg:translate-y-0 lg:rounded-2xl lg:shadow-2xl lg:starting:open:translate-y-0"
    >
      <div className="flex flex-col gap-3 px-4 pt-2.5 pb-[calc(20px+env(safe-area-inset-bottom))] lg:px-6 lg:pt-[22px] lg:pb-6">
        {/* Grab handle: only a visual hint that this is a sheet */}
        <span aria-hidden className="mx-auto h-[5px] w-10 rounded-full bg-border lg:hidden" />

        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="font-heading text-xl font-bold leading-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירה"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-cream hover:bg-divider focus-visible:outline-2 focus-visible:outline-brand-green"
          >
            <X size={22} strokeWidth={1.8} aria-hidden />
          </button>
        </div>

        {children}
      </div>
    </dialog>
  )
}
