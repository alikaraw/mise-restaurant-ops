import { useEffect, useRef } from 'react'

/**
 * While there are unsaved changes, stops the user from leaving the page by accident:
 * - a click on a link inside the app (e.g. the sidebar) calls onLeave(path) instead of navigating,
 * - closing or refreshing the tab shows the browser's own warning.
 */
export function useLeaveGuard(isActive: boolean, onLeave: (path: string) => void) {
  // Always call the newest onLeave, without adding the listeners again on every render
  const onLeaveRef = useRef(onLeave)
  useEffect(() => {
    onLeaveRef.current = onLeave
  })

  useEffect(() => {
    if (!isActive) return

    function handleClick(event: MouseEvent) {
      const link = (event.target as Element).closest?.('a[href]')
      const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0
      if (!(link instanceof HTMLAnchorElement) || opensElsewhere || link.origin !== window.location.origin) return
      // React Router sees that the click was cancelled and doesn't navigate
      event.preventDefault()
      if (link.pathname !== window.location.pathname) onLeaveRef.current(link.pathname)
    }
    const handleUnload = (event: BeforeUnloadEvent) => event.preventDefault()

    document.addEventListener('click', handleClick, true) // true = before React handles the click
    window.addEventListener('beforeunload', handleUnload)
    return () => {
      document.removeEventListener('click', handleClick, true)
      window.removeEventListener('beforeunload', handleUnload)
    }
  }, [isActive])
}
