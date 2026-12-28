import { isValidISODate, todayISO } from './date'
import { normalizeAvatarId } from './avatars'
import { roundMoney } from './format'
import { createId } from './id'

export const MAX_NAME_LENGTH = 80
export const MAX_PHONE_LENGTH = 40
export const MAX_NOTE_LENGTH = 240
export const MAX_REASON_LENGTH = 240

export const cleanText = (value, maxLength) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

const isValidTimestamp = (value) =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value))

export function normalizeTransaction(raw) {
  if (!raw || typeof raw !== 'object') return null

  const type = raw.type === 'loan' || raw.type === 'payment' ? raw.type : null
  const amount = roundMoney(Number(raw.amount))

  if (!type || !Number.isFinite(amount) || amount <= 0) return null

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
    type,
    amount,
    date: isValidISODate(raw.date) ? raw.date : todayISO(),
    reason: cleanText(raw.reason, MAX_REASON_LENGTH),
    createdAt: isValidTimestamp(raw.createdAt)
      ? raw.createdAt
      : new Date().toISOString(),
  }
}

export function normalizeDebtor(raw) {
  if (!raw || typeof raw !== 'object') return null

  const name = cleanText(raw.name, MAX_NAME_LENGTH)
  if (!name) return null

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
    name,
    phone: cleanText(raw.phone, MAX_PHONE_LENGTH),
    note: cleanText(raw.note, MAX_NOTE_LENGTH),
    avatar: normalizeAvatarId(raw.avatar),
    createdAt: isValidTimestamp(raw.createdAt)
      ? raw.createdAt
      : new Date().toISOString(),
    transactions: Array.isArray(raw.transactions)
      ? raw.transactions.map(normalizeTransaction).filter(Boolean)
      : [],
  }
}

/** Validates any stored data. Never throws: it discards invalid entries. */
export function sanitizeDebtors(value) {
  if (!Array.isArray(value)) return []
  return value.map(normalizeDebtor).filter(Boolean)
}
