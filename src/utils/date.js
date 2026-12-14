import { LOCALE } from '../config'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const pad = (value) => String(value).padStart(2, '0')

/** Today's date in YYYY-MM-DD using the local time zone (not UTC). */
export function todayISO() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function isValidISODate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

/**
 * Converts 'YYYY-MM-DD' to a local Date.
 * Avoids the classic one-day offset produced by `new Date('2026-01-01')` (UTC).
 */
export function parseISODate(value) {
  if (!isValidISODate(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Example: "12 dic 2026" */
export function formatDate(value) {
  const date = parseISODate(value)
  if (!date) return 'Fecha inválida'
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/** Example: "Diciembre 2026", used to group the history. */
export function formatMonth(value) {
  const date = parseISODate(value)
  if (!date) return 'Sin fecha'
  const label = new Intl.DateTimeFormat(LOCALE, {
    month: 'long',
    year: 'numeric',
  }).format(date)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** Stable key used to group by month: YYYY-MM */
export function monthKey(value) {
  return isValidISODate(value) ? value.slice(0, 7) : 'sin-fecha'
}
