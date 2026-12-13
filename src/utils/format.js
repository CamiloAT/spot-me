import { CURRENCY_SYMBOL, LOCALE } from '../config'

/** Redondea a centavos para evitar errores de coma flotante (0.1 + 0.2). */
export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

const numberFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** Ej.: "$ 1.250.000" o "-$ 15.000" */
export function formatMoney(value) {
  const number = Number(value)
  const safe = Number.isFinite(number) ? number : 0
  const absolute = numberFormatter.format(Math.abs(roundMoney(safe)))
  return `${safe < 0 ? '-' : ''}${CURRENCY_SYMBOL} ${absolute}`
}

/** Texto sin acentos ni mayúsculas, para búsquedas tolerantes. */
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
 * Describe el saldo de un deudor de forma consistente en toda la app.
 * > 0: pendiente | < 0: a favor (pagó de más) | 0: saldado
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
