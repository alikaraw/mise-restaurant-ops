import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Outlet } from 'react-router-dom'
import { ToastProvider } from '../ui/Toast'
import MobileTopBar from './MobileTopBar'
import Sidebar from './Sidebar'

/**
 * The app shell around every signed-in page.
 * lg and up: fixed sidebar. Below lg: top bar + the same sidebar inside a drawer.
 * The page itself is shown in place of <Outlet />.
 * Scrolling: from lg only the content column scrolls, so its scrollbar never moves the sidebar.
 * Below lg the whole window scrolls, so the phone browser can hide its address bar.
 */
export default function AppLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const drawerRef = useRef<HTMLDialogElement>(null)

  // Open/close the native <dialog> to match our state, and lock the page scroll while it's open.
  // showModal() gives us for free: Esc closes it, focus stays inside, the page behind can't be clicked,
  // and on close the browser returns focus to the menu button.
  useEffect(() => {
    const drawer = drawerRef.current
    if (!drawer) return

    if (isMenuOpen && !drawer.open) drawer.showModal()
    if (!isMenuOpen && drawer.open) drawer.close()

    document.body.style.overflow = isMenuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  // If the window grows to desktop size while the drawer is open, close it.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const closeOnDesktop = () => desktop.matches && setIsMenuOpen(false)
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  // The sidebar fills the whole panel, so a click that lands on the <dialog> itself was on the backdrop.
  function handleDrawerClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) setIsMenuOpen(false)
  }

  return (
    <div className="flex min-h-dvh bg-cream font-body text-ink lg:h-dvh lg:overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden h-full w-[264px] shrink-0 border-e border-divider bg-surface lg:block">
        <Sidebar />
      </aside>

      {/* scrollbar-gutter keeps the space for the scrollbar even on short pages, so nothing jumps */}
      <div className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto lg:[scrollbar-gutter:stable]">
        <MobileTopBar isMenuOpen={isMenuOpen} onMenuClick={() => setIsMenuOpen(true)} />

        <main className="flex-1 px-4 py-6 lg:px-12 lg:py-10">
          {/* Pages can call useToast() to show a short message like "העובד נשמר" */}
          <ToastProvider>
            <Outlet />
          </ToastProvider>
        </main>
      </div>

      {/* Mobile drawer. Slides in from the right (the start side in RTL); no animation with reduced motion. */}
      <dialog
        ref={drawerRef}
        aria-label="תפריט"
        onClose={() => setIsMenuOpen(false)} // also fires when Esc closes it
        onClick={handleDrawerClick}
        className="fixed inset-y-0 start-0 m-0 h-dvh max-h-none w-[300px] max-w-[85vw] translate-x-full bg-surface p-0 text-ink shadow-xl transition-all transition-discrete duration-200 backdrop:bg-ink/45 open:translate-x-0 starting:open:translate-x-full motion-reduce:transition-none"
      >
        <Sidebar onClose={() => setIsMenuOpen(false)} />
      </dialog>
    </div>
  )
}
