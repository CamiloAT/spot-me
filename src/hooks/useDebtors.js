import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { STORAGE_KEY } from '../config'
import { isValidISODate, todayISO } from '../utils/date'
import { roundMoney } from '../utils/format'
import { createId } from '../utils/id'

const MAX_NAME_LENGTH = 80
const MAX_PHONE_LENGTH = 40
const MAX_NOTE_LENGTH = 240
const MAX_REASON_LENGTH = 240

/* -------------------------------------------------------------------------- */
/*  Normalización y lectura defensiva                                          */
/* -------------------------------------------------------------------------- */

const cleanText = (value, maxLength) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

const isValidTimestamp = (value) =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value))

function normalizeTransaction(raw) {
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

function normalizeDebtor(raw) {
  if (!raw || typeof raw !== 'object') return null

  const name = cleanText(raw.name, MAX_NAME_LENGTH)
  if (!name) return null

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
    name,
    phone: cleanText(raw.phone, MAX_PHONE_LENGTH),
    note: cleanText(raw.note, MAX_NOTE_LENGTH),
    createdAt: isValidTimestamp(raw.createdAt)
      ? raw.createdAt
      : new Date().toISOString(),
    transactions: Array.isArray(raw.transactions)
      ? raw.transactions.map(normalizeTransaction).filter(Boolean)
      : [],
  }
}

/** Valida cualquier dato guardado. Nunca lanza: descarta lo que no tenga forma válida. */
export function sanitizeDebtors(value) {
  if (!Array.isArray(value)) return []
  return value.map(normalizeDebtor).filter(Boolean)
}

function readStoredDebtors() {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return sanitizeDebtors(JSON.parse(raw))
  } catch (error) {
    console.warn('[Spot Me] No se pudieron leer los datos guardados.', error)
    return []
  }
}

/* -------------------------------------------------------------------------- */
/*  Cálculos                                                                   */
/* -------------------------------------------------------------------------- */

/** Saldo individual: suma de préstamos menos suma de devoluciones. */
export function getDebtorBalance(debtor) {
  if (!debtor?.transactions?.length) return 0

  const balance = debtor.transactions.reduce(
    (total, transaction) =>
      total + (transaction.type === 'loan' ? transaction.amount : -transaction.amount),
    0,
  )

  return roundMoney(balance)
}

/** Suma de todos los saldos pendientes (los saldos a favor restan). */
export function getTotalBalance(debtors) {
  return roundMoney(debtors.reduce((total, debtor) => total + getDebtorBalance(debtor), 0))
}

/** Historial de más reciente a más antiguo (por fecha y luego por creación). */
export function sortTransactions(transactions) {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1
    return 0
  })
}

/* -------------------------------------------------------------------------- */
/*  Hook principal                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Estado de deudores + persistencia en localStorage.
 *
 * Para migrar a una API REST/Firebase más adelante solo hay que sustituir:
 *   - readStoredDebtors()  -> fetch inicial
 *   - el efecto de guardado -> POST/PUT/DELETE
 * Los componentes no saben dónde se persisten los datos.
 */
export function useDebtors() {
  const [debtors, setDebtors] = useState(readStoredDebtors)
  const [storageError, setStorageError] = useState(null)

  // Evita reescribir en el montaje (y así no pisar datos corruptos o de otra versión).
  const lastSerializedRef = useRef(null)
  const serialized = JSON.stringify(debtors)
  if (lastSerializedRef.current === null) lastSerializedRef.current = serialized

  useEffect(() => {
    if (serialized === lastSerializedRef.current) return

    try {
      window.localStorage.setItem(STORAGE_KEY, serialized)
      lastSerializedRef.current = serialized
      setStorageError((current) => (current ? null : current))
    } catch (error) {
      console.error('[Spot Me] No se pudieron guardar los datos.', error)
      setStorageError(
        'No se pudo guardar en este dispositivo. Revisa el espacio disponible o el modo privado del navegador.',
      )
    }
  }, [serialized])

  // Sincronización entre pestañas abiertas.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY) return

      try {
        const incoming = event.newValue ? sanitizeDebtors(JSON.parse(event.newValue)) : []
        setDebtors(incoming)
        lastSerializedRef.current = event.newValue ?? '[]'
      } catch (error) {
        console.warn('[Spot Me] Cambio externo con formato inválido.', error)
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const addDebtor = useCallback(({ name, phone = '', note = '' }) => {
    const cleanName = cleanText(name, MAX_NAME_LENGTH)
    if (!cleanName) throw new Error('El nombre del deudor es obligatorio.')

    const debtor = {
      id: createId(),
      name: cleanName,
      phone: cleanText(phone, MAX_PHONE_LENGTH),
      note: cleanText(note, MAX_NOTE_LENGTH),
      createdAt: new Date().toISOString(),
      transactions: [],
    }

    setDebtors((current) => [debtor, ...current])
    return debtor
  }, [])

  const updateDebtor = useCallback((debtorId, patch = {}) => {
    setDebtors((current) =>
      current.map((debtor) => {
        if (debtor.id !== debtorId) return debtor

        const nextName = cleanText(patch.name ?? debtor.name, MAX_NAME_LENGTH)
        return {
          ...debtor,
          name: nextName || debtor.name,
          phone:
            patch.phone === undefined
              ? debtor.phone
              : cleanText(patch.phone, MAX_PHONE_LENGTH),
          note:
            patch.note === undefined
              ? debtor.note
              : cleanText(patch.note, MAX_NOTE_LENGTH),
        }
      }),
    )
  }, [])

  const removeDebtor = useCallback((debtorId) => {
    setDebtors((current) => current.filter((debtor) => debtor.id !== debtorId))
  }, [])

  const addTransaction = useCallback((debtorId, input) => {
    const transaction = normalizeTransaction({
      ...input,
      id: createId(),
      createdAt: new Date().toISOString(),
    })

    if (!transaction) throw new Error('El movimiento no es válido.')

    setDebtors((current) =>
      current.map((debtor) =>
        debtor.id === debtorId
          ? { ...debtor, transactions: [...debtor.transactions, transaction] }
          : debtor,
      ),
    )

    return transaction
  }, [])

  const updateTransaction = useCallback((debtorId, transactionId, patch = {}) => {
    setDebtors((current) =>
      current.map((debtor) => {
        if (debtor.id !== debtorId) return debtor

        return {
          ...debtor,
          transactions: debtor.transactions.map((transaction) => {
            if (transaction.id !== transactionId) return transaction
            return (
              normalizeTransaction({ ...transaction, ...patch, id: transaction.id }) ??
              transaction
            )
          }),
        }
      }),
    )
  }, [])

  const removeTransaction = useCallback((debtorId, transactionId) => {
    setDebtors((current) =>
      current.map((debtor) =>
        debtor.id === debtorId
          ? {
              ...debtor,
              transactions: debtor.transactions.filter(
                (transaction) => transaction.id !== transactionId,
              ),
            }
          : debtor,
      ),
    )
  }, [])

  const totalBalance = useMemo(() => getTotalBalance(debtors), [debtors])

  const pendingCount = useMemo(
    () => debtors.filter((debtor) => getDebtorBalance(debtor) > 0.004).length,
    [debtors],
  )

  return {
    debtors,
    totalBalance,
    pendingCount,
    storageError,
    addDebtor,
    updateDebtor,
    removeDebtor,
    addTransaction,
    updateTransaction,
    removeTransaction,
  }
}
