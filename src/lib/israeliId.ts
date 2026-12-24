// Israeli ID number (teudat zehut) helpers.

/** Keeps digits only and pads a short number with leading zeros: "12345678" → "012345678". */
export function padIdNumber(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits.length > 0 && digits.length < 9 ? digits.padStart(9, '0') : digits
}

/**
 * Check digit test: multiply the digits by 1, 2, 1, 2… from the left,
 * subtract 9 from any product over 9, and the sum must divide by 10.
 */
export function isValidIsraeliId(id: string) {
  if (!/^\d{9}$/.test(id) || id === '000000000') return false

  let sum = 0
  for (let i = 0; i < 9; i++) {
    let product = Number(id[i]) * (i % 2 === 0 ? 1 : 2)
    if (product > 9) product -= 9
    sum += product
  }
  return sum % 10 === 0
}

/** Personal data: tables show only the last 4 digits. "123456782" → "•••••6782" */
export function maskIdNumber(id: string) {
  return `•••••${id.slice(-4)}`
}
