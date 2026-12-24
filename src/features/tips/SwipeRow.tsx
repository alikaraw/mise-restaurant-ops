import { Trash2 } from 'lucide-react'
import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'

type SwipeRowProps = {
  /** Called when the row was dragged far enough to the right. */
  onSwipe: () => void
  /** Classes for the moving part (background, highlight…) */
  className?: string
  children: ReactNode
}

const START_DRAG_AT = 8 // px of movement before we decide "this is a swipe"
const DELETE_AT = 0.4 // dragged more than 40% of the row width → delete

/**
 * A list row you can drag to the right to delete. Underneath it, a red area with a bin is revealed.
 * Vertical movement is left alone, so the page still scrolls normally.
 * Swiping is a shortcut only: delete is also inside the edit sheet (keyboard, screen readers, desktop).
 */
export default function SwipeRow({ onSwipe, className = '', children }: SwipeRowProps) {
  const [offset, setOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const gesture = useRef<{ x: number; y: number; width: number; swiping: boolean } | null>(null)
  const didSwipe = useRef(false)

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    gesture.current = { x: event.clientX, y: event.clientY, width: event.currentTarget.offsetWidth, swiping: false }
    didSwipe.current = false
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current
    if (!current) return
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y

    if (!current.swiping) {
      if (Math.abs(dy) > START_DRAG_AT && Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null // it's a scroll, not a swipe
        return
      }
      if (dx < START_DRAG_AT) return
      current.swiping = true
      setIsDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId) // keep getting moves even outside the row
    }
    setOffset(Math.max(0, dx)) // only to the right
  }

  function handlePointerUp() {
    const current = gesture.current
    gesture.current = null
    if (!current?.swiping) return

    didSwipe.current = true
    setIsDragging(false)
    if (offset > current.width * DELETE_AT) {
      setOffset(current.width) // slide all the way out, then delete
      setTimeout(onSwipe, 150)
    } else {
      setOffset(0) // not far enough: spring back
    }
  }

  // A swipe ends with a "click" on whatever is under the finger; don't let it open the edit sheet.
  function handleClickCapture(event: MouseEvent) {
    if (didSwipe.current) {
      event.stopPropagation()
      event.preventDefault()
      didSwipe.current = false
    }
  }

  return (
    <div className="relative overflow-hidden">
      {/* Revealed on the left (the end side in RTL) as the row moves right.
          Only rendered while the row has moved: otherwise its edges peek out around the row on phones. */}
      {offset > 0 && (
        <div aria-hidden className="absolute inset-0 flex items-center justify-end bg-danger px-5 text-on-brand">
          <Trash2 size={22} strokeWidth={1.8} />
        </div>
      )}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          gesture.current = null
          setIsDragging(false)
          setOffset(0)
        }}
        onClickCapture={handleClickCapture}
        style={{ transform: `translateX(${offset}px)` }}
        // touch-pan-y: the browser handles vertical scrolling, we handle horizontal drags
        className={`relative touch-pan-y ${isDragging ? '' : 'transition-transform duration-150 motion-reduce:transition-none'} ${className}`}
      >
        {children}
      </div>
    </div>
  )
}
