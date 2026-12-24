// Rules for the tip keypad, kept apart from the JSX so they're easy to read (and test).
// The value is the text the user typed, in shekels: "", "25", "25.5".

const MAX_LENGTH = 6

/** What the value becomes after pressing a key ('0'-'9', '.', or 'backspace'). */
export function pressKey(value: string, key: string): string {
  if (key === 'backspace') return value.slice(0, -1)
  if (value.length >= MAX_LENGTH) return value

  if (key === '.') {
    // Only one point, and not as the first character
    if (value === '' || value.includes('.')) return value
    return value + '.'
  }

  if (/^\d$/.test(key)) {
    if (value === '' && key === '0') return value // no leading zero
    const [, decimals] = value.split('.')
    if (decimals !== undefined && decimals.length >= 1) return value // one digit after the point (tens of agorot)
    return value + key
  }

  return value
}

/** "25.5" → 2550, "25." → 2500, "" → 0 */
export function keypadToAgorot(value: string) {
  const number = Number(value.replace(/\.$/, ''))
  return Number.isFinite(number) ? Math.round(number * 100) : 0
}

/** 2550 → "25.5", for editing an existing tip */
export function agorotToKeypad(agorot: number) {
  return String(agorot / 100)
}
