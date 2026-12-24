import { useEffect, useState } from 'react'

/**
 * Returns `value`, but only after it stopped changing for `delay` ms.
 * Used for search: filter once the user pauses typing, not on every key.
 */
export function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer) // typed again before the time ran out: start over
  }, [value, delay])

  return debounced
}
