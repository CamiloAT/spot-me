import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  LEGACY_STORAGE_OWNER_KEY,
  STORAGE_KEY,
  USER_STORAGE_PREFIX,
} from '../config'
import {
  deleteDebtorRow,
  fetchDebtors,
  insertDebtor,
  insertDebtors,
  updateDebtorRow,
} from '../data/debtorApi'
import { normalizeAvatarId } from '../utils/avatars'
import {
  cleanText,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_PHONE_LENGTH,
  normalizeDebtor,
  normalizeTransaction,
  sanitizeDebtors,
} from '../utils/debtors'
import { roundMoney } from '../utils/format'
import { createId } from '../utils/id'

export { normalizeDebtor, sanitizeDebtors }

/* -------------------------------------------------------------------------- */
/*  Legacy localStorage backup (migrated once to Neon)                        */
/* -------------------------------------------------------------------------- */

export function getUserStorageKey(userId) {
  const id = String(userId ?? '').trim()
  if (!id) throw new Error('A user id is required to load debtors.')
  return `${USER_STORAGE_PREFIX}${encodeURIComponent(id)}`
}

function safeGetItem(storageKey) {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(storageKey)
  } catch (error) {
    console.warn('[Spot Me] Could not read local data.', error)
    return null
  }
}

function readStoredList(storageKey) {
  const raw = safeGetItem(storageKey)
  if (raw === null) return null

  try {
    return sanitizeDebtors(JSON.parse(raw))
  } catch (error) {
    console.warn('[Spot Me] Could not read the saved local data.', error)
    return null
  }
}

function readLocalBackup(userId) {
  const userKey = getUserStorageKey(userId)
  const owner = safeGetItem(LEGACY_STORAGE_OWNER_KEY)
  const canClaimLegacy = !owner || owner === userKey

  let legacyPresent = false
  let legacyDebtors = []

  if (canClaimLegacy) {
    const legacyRaw = safeGetItem(STORAGE_KEY)
    if (legacyRaw !== null) {
      legacyPresent = true
      try {
        legacyDebtors = sanitizeDebtors(JSON.parse(legacyRaw))
      } catch (error) {
        console.warn('[Spot Me] Could not read the legacy saved data.', error)
      }
    }
  }

  const byId = new Map()
  for (const debtor of readStoredList(userKey) ?? []) byId.set(debtor.id, debtor)
  for (const debtor of legacyDebtors) {
    if (!byId.has(debtor.id)) byId.set(debtor.id, debtor)
  }

  return {
    userKey,
    legacyPresent,
    canClaimLegacy,
    debtors: [...byId.values()],
  }
}

function clearLocalBackup(backup) {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.removeItem(backup.userKey)
    if (backup.legacyPresent && backup.canClaimLegacy) {
      window.localStorage.setItem(LEGACY_STORAGE_OWNER_KEY, backup.userKey)
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch (error) {
    console.warn('[Spot Me] Could not clean up the local backup.', error)
  }
}

/* -------------------------------------------------------------------------- */
/*  Calculations                                                              */
/* -------------------------------------------------------------------------- */

/** Individual balance: loans minus payments. */
export function getDebtorBalance(debtor) {
  if (!debtor?.transactions?.length) return 0

  const balance = debtor.transactions.reduce(
    (total, transaction) =>
      total + (transaction.type === 'loan' ? transaction.amount : -transaction.amount),
    0,
  )

  return roundMoney(balance)
}

/** Sum of every pending balance (credit balances subtract from the total). */
export function getTotalBalance(debtors) {
  return roundMoney(debtors.reduce((total, debtor) => total + getDebtorBalance(debtor), 0))
}

/** History from newest to oldest (by date, then by creation time). */
export function sortTransactions(transactions) {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1
    return 0
  })
}

/* -------------------------------------------------------------------------- */
/*  Main hook                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Debtor state persisted in Neon (Postgres via the Data API), scoped to the
 * signed-in user by RLS and the `user_id` filter.
 */
export function useDebtors(userId) {
  const [debtors, setDebtors] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [storageError, setStorageError] = useState('')

  const debtorsRef = useRef([])
  const mountedRef = useRef(true)
  const requestIdRef = useRef(0)
  const inFlightLoadRef = useRef(false)
  const mutationCountRef = useRef(0)
  const mutationSeqRef = useRef(0)

  const commitDebtors = useCallback((next) => {
    debtorsRef.current = next
    if (mountedRef.current) setDebtors(next)
  }, [])

  const loadFromCloud = useCallback(
    async ({ silent = false } = {}) => {
      if (silent && inFlightLoadRef.current) return

      const requestId = ++requestIdRef.current
      inFlightLoadRef.current = true
      const startMutationSeq = mutationSeqRef.current

      if (!silent) {
        setIsLoading(true)
        setLoadError('')
      }

      try {
        let remote = await fetchDebtors(userId)
        if (requestId !== requestIdRef.current) return
        if (startMutationSeq !== mutationSeqRef.current) return

        if (remote.length === 0) {
          const backup = readLocalBackup(userId)

          if (backup.debtors.length > 0) {
            const migrated = await insertDebtors(backup.debtors)
            clearLocalBackup(backup)
            if (requestId !== requestIdRef.current) return
            remote = migrated.length > 0 ? migrated : backup.debtors
          } else {
            clearLocalBackup(backup)
          }
        } else {
          // Cloud is the source of truth from now on. Drop any obsolete local
          // backup so it cannot be re-imported if the user deletes everything.
          clearLocalBackup(readLocalBackup(userId))
        }

        if (requestId !== requestIdRef.current) return
        if (startMutationSeq !== mutationSeqRef.current) return

        commitDebtors(remote)
        if (mountedRef.current) {
          setLoadError('')
          setStorageError('')
        }
      } catch (error) {
        console.error('[Spot Me] Could not load debtors from Neon.', error)
        if (requestId !== requestIdRef.current) return

        const message =
          error?.message ||
          'No se pudieron cargar los deudores desde la nube. Inténtalo de nuevo.'

        if (mountedRef.current) {
          if (silent) setStorageError(message)
          else setLoadError(message)
        }
      } finally {
        if (requestId === requestIdRef.current) {
          inFlightLoadRef.current = false
          if (!silent && mountedRef.current) setIsLoading(false)
        }
      }
    },
    [userId, commitDebtors],
  )

  // Initial load on mount and whenever the signed-in account changes.
  useEffect(() => {
    mountedRef.current = true
    loadFromCloud({ silent: false })

    return () => {
      mountedRef.current = false
      requestIdRef.current += 1
      inFlightLoadRef.current = false
    }
  }, [loadFromCloud])

  // Pick up changes made on other devices when the app regains focus.
  useEffect(() => {
    const refreshFromCloud = () => {
      if (document.hidden) return
      if (inFlightLoadRef.current || mutationCountRef.current > 0) return
      loadFromCloud({ silent: true })
    }

    window.addEventListener('focus', refreshFromCloud)
    window.addEventListener('online', refreshFromCloud)
    document.addEventListener('visibilitychange', refreshFromCloud)

    return () => {
      window.removeEventListener('focus', refreshFromCloud)
      window.removeEventListener('online', refreshFromCloud)
      document.removeEventListener('visibilitychange', refreshFromCloud)
    }
  }, [loadFromCloud])

  const reload = useCallback(() => loadFromCloud({ silent: false }), [loadFromCloud])

  const runMutation = useCallback(async (task) => {
    mutationCountRef.current += 1
    mutationSeqRef.current += 1

    try {
      return await task()
    } finally {
      mutationCountRef.current = Math.max(0, mutationCountRef.current - 1)
      mutationSeqRef.current += 1
    }
  }, [])

  const addDebtor = useCallback(
    async ({ name, phone = '', note = '', avatar = '' }) => {
      const cleanName = cleanText(name, MAX_NAME_LENGTH)
      if (!cleanName) throw new Error('El nombre del deudor es obligatorio.')

      const debtor = {
        id: createId(),
        name: cleanName,
        phone: cleanText(phone, MAX_PHONE_LENGTH),
        note: cleanText(note, MAX_NOTE_LENGTH),
        avatar: normalizeAvatarId(avatar),
        createdAt: new Date().toISOString(),
        transactions: [],
      }

      return runMutation(async () => {
        const saved = await insertDebtor(debtor)
        commitDebtors([saved, ...debtorsRef.current.filter((item) => item.id !== saved.id)])
        return saved
      })
    },
    [commitDebtors, runMutation],
  )

  const updateDebtor = useCallback(
    async (debtorId, patch = {}) => {
      const current = debtorsRef.current.find((debtor) => debtor.id === debtorId)
      if (!current) {
        throw new Error('El deudor ya no existe. Recarga la página e inténtalo de nuevo.')
      }

      const nextName = cleanText(patch.name ?? current.name, MAX_NAME_LENGTH)
      const updated = {
        ...current,
        name: nextName || current.name,
        phone:
          patch.phone === undefined
            ? current.phone
            : cleanText(patch.phone, MAX_PHONE_LENGTH),
        note:
          patch.note === undefined
            ? current.note
            : cleanText(patch.note, MAX_NOTE_LENGTH),
        avatar:
          patch.avatar === undefined
            ? current.avatar
            : normalizeAvatarId(patch.avatar),
      }

      return runMutation(async () => {
        const saved = await updateDebtorRow(updated)
        commitDebtors(
          debtorsRef.current.map((debtor) => (debtor.id === saved.id ? saved : debtor)),
        )
        return saved
      })
    },
    [commitDebtors, runMutation],
  )

  const removeDebtor = useCallback(
    async (debtorId) => {
      return runMutation(async () => {
        await deleteDebtorRow(debtorId)
        commitDebtors(debtorsRef.current.filter((debtor) => debtor.id !== debtorId))
      })
    },
    [commitDebtors, runMutation],
  )

  const addTransaction = useCallback(
    async (debtorId, input) => {
      const transaction = normalizeTransaction({
        ...input,
        id: createId(),
        createdAt: new Date().toISOString(),
      })

      if (!transaction) throw new Error('El movimiento no es válido.')

      return runMutation(async () => {
        const current = debtorsRef.current.find((debtor) => debtor.id === debtorId)
        if (!current) {
          throw new Error('El deudor ya no existe. Recarga la página e inténtalo de nuevo.')
        }

        const saved = await updateDebtorRow({
          ...current,
          transactions: [...current.transactions, transaction],
        })
        commitDebtors(
          debtorsRef.current.map((debtor) => (debtor.id === saved.id ? saved : debtor)),
        )

        return saved.transactions.find((item) => item.id === transaction.id) ?? transaction
      })
    },
    [commitDebtors, runMutation],
  )

  const updateTransaction = useCallback(
    async (debtorId, transactionId, patch = {}) => {
      return runMutation(async () => {
        const current = debtorsRef.current.find((debtor) => debtor.id === debtorId)
        if (!current) {
          throw new Error('El deudor ya no existe. Recarga la página e inténtalo de nuevo.')
        }

        const existing = current.transactions.find((item) => item.id === transactionId)
        if (!existing) {
          throw new Error(
            'El movimiento ya no existe. Recarga la página e inténtalo de nuevo.',
          )
        }

        const nextTransaction = normalizeTransaction({
          ...existing,
          ...patch,
          id: existing.id,
          createdAt: existing.createdAt,
        })
        if (!nextTransaction) throw new Error('El movimiento no es válido.')

        const saved = await updateDebtorRow({
          ...current,
          transactions: current.transactions.map((item) =>
            item.id === transactionId ? nextTransaction : item,
          ),
        })
        commitDebtors(
          debtorsRef.current.map((debtor) => (debtor.id === saved.id ? saved : debtor)),
        )

        return saved.transactions.find((item) => item.id === transactionId) ?? nextTransaction
      })
    },
    [commitDebtors, runMutation],
  )

  const removeTransaction = useCallback(
    async (debtorId, transactionId) => {
      return runMutation(async () => {
        const current = debtorsRef.current.find((debtor) => debtor.id === debtorId)
        if (!current) {
          throw new Error('El deudor ya no existe. Recarga la página e inténtalo de nuevo.')
        }

        if (!current.transactions.some((item) => item.id === transactionId)) {
          throw new Error(
            'El movimiento ya no existe. Recarga la página e inténtalo de nuevo.',
          )
        }

        const saved = await updateDebtorRow({
          ...current,
          transactions: current.transactions.filter((item) => item.id !== transactionId),
        })
        commitDebtors(
          debtorsRef.current.map((debtor) => (debtor.id === saved.id ? saved : debtor)),
        )
      })
    },
    [commitDebtors, runMutation],
  )

  const totalBalance = useMemo(() => getTotalBalance(debtors), [debtors])

  const pendingCount = useMemo(
    () => debtors.filter((debtor) => getDebtorBalance(debtor) > 0.004).length,
    [debtors],
  )

  return {
    debtors,
    totalBalance,
    pendingCount,
    isLoading,
    loadError,
    storageError,
    reload,
    addDebtor,
    updateDebtor,
    removeDebtor,
    addTransaction,
    updateTransaction,
    removeTransaction,
  }
}
