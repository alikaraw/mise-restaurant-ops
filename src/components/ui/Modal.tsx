import { X } from 'lucide-react'
import { useEffect, useId, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react'

type ModalProps = {
  open: boolean
  /** Called on X, Esc and a click on the dark backdrop. The parent decides whether to really close. */
  onClose: () => void
  title: string
  children: ReactNode
  /** Buttons row. On phones it sticks to the bottom of the screen. */
  footer?: ReactNode
}

/**
 * Popup built on the native <dialog>: focus stays inside, the page behind can't be clicked,
 * and on close the browser returns focus to the button that opened it.
 * lg and up: a centered 560px panel. Below lg: full screen, with a top bar and a sticky footer.
 * Put data-autofocus on the field that should get focus when it opens.
 */
export default function Modal({ open, onClose, title, children, footer }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && dialog.open) dialog.close()

    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Esc fires "cancel". Stop the browser from closing by itself, and let the parent decide.
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault()
    onClose()
  }

  // A click that lands on the <dialog> itself (not on the content inside it) was on the backdrop.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleClick}
      className="m-0 size-full max-h-none max-w-none bg-surface p-0 text-ink backdrop:bg-ink/45 lg:m-auto lg:h-fit lg:max-h-[calc(100dvh-2rem)] lg:w-[560px] lg:max-w-[92vw] lg:rounded-2xl lg:shadow-2xl"
    >
      {/* Only render the content while open, so a form inside starts fresh every time */}
      {open && (
        <div className="flex h-full flex-col lg:h-auto lg:gap-[18px] lg:px-8 lg:py-7">
          <div className="flex h-15 shrink-0 items-center justify-between gap-3 border-b border-divider px-4 lg:h-auto lg:border-0 lg:p-0">
            <h2 id={titleId} className="font-heading text-xl font-bold leading-tight text-brand-red lg:text-2xl">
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

          <div className="min-h-0 flex-1 overflow-y-auto p-4 lg:overflow-visible lg:p-0">{children}</div>

          {footer && (
            <div className="shrink-0 border-t border-divider px-4 pt-3 pb-5 lg:mt-1 lg:border-0 lg:p-0">{footer}</div>
          )}
        </div>
      )}
    </dialog>
  )
}
