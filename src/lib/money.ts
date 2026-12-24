// Money is stored in agorot (integers): 45000 = 450 NIS. These helpers convert for the UI.

const numberFormat = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 2 })

/** 45000 → "₪450", 123450 → "₪1,234.5" */
export function formatAgorot(agorot: number) {
  return `₪${numberFormat.format(agorot / 100)}`
}

/** For a form field: 45050 → "450.5", null → "" */
export function agorotToInput(agorot: number | null) {
  return agorot === null ? '' : String(agorot / 100)
}

/**
 * What the user typed in shekels → agorot. "450.5" → 45050.
 * Returns null for an empty field, and NaN if it isn't a valid amount.
 */
export function inputToAgorot(text: string): number | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return NaN
  // Math.round fixes floating point noise: 0.29 * 100 = 28.999999999999996
  return Math.round(Number(trimmed) * 100)
}
