import { CURRENCY_SYMBOL, LOCALE } from '../config'

/** Rounds to cents to avoid floating point errors (0.1 + 0.2). */
export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

const numberFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 0,
})

/** Example: "$ 1.250.000" or "-$ 15.000" */
export function formatMoney(value) {
  const number = Number(value)
  const safe = Number.isFinite(number) ? number : 0
  const absolute = numberFormatter.format(Math.abs(roundMoney(safe)))
  return `${safe < 0 ? '-' : ''}${CURRENCY_SYMBOL} ${absolute}`
}

/** Formats a numeric amount for an editable input: 1250000 -> "1.250.000". */
export function formatMoneyValue(value) {
  const number = roundMoney(Number(value))
  if (!Number.isFinite(number)) return ''

  const [integer, decimals] = String(Math.abs(number)).split('.')
  const grouped = integerFormatter.format(Number(integer))
  const sign = number < 0 ? '-' : ''
  return `${sign}${grouped}${decimals ? `,${decimals}` : ''}`
}

/**
 * Live-formats what the user types into a money input.
 * Dots are treated as thousands separators and the comma as decimals.
 */
export function formatMoneyInput(value) {
  const text = String(value ?? '')
  if (!text.trim()) return ''

  const cleaned = text.replace(/[^\d,]/g, '')
  const [rawInteger = '', ...rest] = cleaned.split(',')
  const hasDecimal = cleaned.includes(',')
  const integerDigits = rawInteger.replace(/^0+(?=\d)/, '')
  const decimals = rest.join('').slice(0, 2)
  const grouped = integerDigits ? integerFormatter.format(Number(integerDigits)) : ''

  if (!hasDecimal) return grouped
  return `${grouped || '0'},${decimals}`
}

/** Parses a formatted money input back to a number. */
export function parseMoneyInput(value) {
  const text = String(value ?? '').trim()
  if (!text) return NaN
  return Number(text.replace(/\./g, '').replace(',', '.'))
}

/** Accent- and case-insensitive text, used by the search field. */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function getInitials(name) {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/**
 * Describes a debtor balance consistently across the app.
 * > 0: pending | < 0: credit (overpaid) | 0: settled
 */
export function describeBalance(balance) {
  if (balance > 0.004) {
    return { tone: 'pending', label: 'Pendiente', short: 'Por cobrar' }
  }
  if (balance < -0.004) {
    return { tone: 'credit', label: 'A favor', short: 'A favor' }
  }
  return { tone: 'settled', label: 'Saldado', short: 'Saldado' }
}
