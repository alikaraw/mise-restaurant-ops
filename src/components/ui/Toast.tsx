import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

type ToastOptions = {
  /** A button on the end side, e.g. { label: 'ביטול', onClick: undo } */
  action?: { label: string; onClick: () => void }
  /** 'danger' = red, for errors */
  variant?: 'default' | 'danger'
  /** How long it stays, in ms. Default 3 seconds. */
  duration?: number
}

type ShowToast = (message: string, options?: ToastOptions) => void
type ToastState = { message: string; options: ToastOptions }

const ToastContext = createContext<ShowToast>(() => {})

/** Short message at the bottom of the screen, e.g. "העובד נשמר". Wraps the pages in AppLayout. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const hide = useCallback(() => {
    clearTimeout(timer.current)
    setToast(null)
  }, [])

  const showToast = useCallback<ShowToast>(
    (message, options = {}) => {
      setToast({ message, options })
      clearTimeout(timer.current) // a new message replaces the old one and restarts the clock
      timer.current = setTimeout(hide, options.duration ?? 3000)
    },
    [hide],
  )

  const action = toast?.options.action
  const isDanger = toast?.options.variant === 'danger'

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* role="status": screen readers announce the message without moving focus */}
      <div
        role="status"
        // On phones, a page with a fixed bar at the bottom (data-bottom-bar) pushes the toast above it
        className="pointer-events-none fixed inset-x-4 bottom-5 z-60 flex justify-center max-lg:in-[main:has([data-bottom-bar])]:bottom-28 lg:inset-x-0"
      >
        {toast && (
          <div
            // With a button: 6px around it on the end side too, the same as above and below it (52 - 40 = 12px)
            className={`pointer-events-auto flex min-h-13 w-full items-center justify-between gap-3 rounded-[14px] py-1.5 ps-4 shadow-xl lg:w-auto lg:min-w-[360px] ${
              action ? 'pe-1.5' : 'pe-4'
            } ${
              isDanger ? 'bg-danger text-on-brand' : 'bg-ink text-surface'
            }`}
          >
            <p className="text-[15px] font-semibold">{toast.message}</p>
            {action && (
              <button
                type="button"
                onClick={() => {
                  action.onClick()
                  hide()
                }}
                className="h-10 shrink-0 rounded-lg bg-surface/12 px-4 font-bold hover:bg-surface/20 focus-visible:outline-2 focus-visible:outline-surface"
              >
                {action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

/** const showToast = useToast(); showToast('העובד נשמר') */
// eslint-disable-next-line react-refresh/only-export-components -- the hook belongs next to its provider
export function useToast() {
  return useContext(ToastContext)
}
