import { neonClient } from '../auth/authClient'
import { normalizeDebtor } from '../utils/debtors'

const TABLE = 'debtors'

class CloudError extends Error {
  constructor(message) {
    super(message)
    this.name = 'CloudError'
  }
}

function toCloudError(error, fallbackMessage) {
  if (error instanceof CloudError) return error

  const code = String(error?.code ?? '')
  const status = Number(error?.status ?? error?.statusCode ?? 0)
  const raw = [error?.message, error?.details, error?.hint].filter(Boolean).join(' ')
  const lower = raw.toLowerCase()

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return new CloudError(
      'No hay conexión con la nube de Neon. Revisa tu internet e inténtalo de nuevo.',
    )
  }

  if (
    error?.name === 'AuthRequiredError' ||
    status === 401 ||
    /jwt|not authenticated|no authorization|unauthorized|authrequirederror|authentication required|access token|valid token|token.*expired/i.test(
      lower,
    )
  ) {
    return new CloudError(
      'Tu sesión expiró o no es válida. Cierra sesión y vuelve a entrar con Google.',
    )
  }

  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    /could not find the table|relation .* does not exist|schema cache/i.test(lower)
  ) {
    return new CloudError(
      'La tabla «debtors» no está disponible en Neon. Ejecuta el SQL de src/database/neon-schema.sql y pulsa «Refresh schema cache» en la consola de Neon.',
    )
  }

  if (
    code === '42703' ||
    code === 'PGRST204' ||
    /could not find the .* column/i.test(lower)
  ) {
    return new CloudError(
      'El esquema de la tabla «debtors» está desactualizado. Revisa src/database/neon-schema.sql y pulsa «Refresh schema cache» en la consola de Neon.',
    )
  }

  if (
    code === '42501' ||
    status === 403 ||
    /permission denied|row-level security|violates row-level/i.test(lower)
  ) {
    return new CloudError(
      'No tienes permiso para acceder a la tabla «debtors». Revisa las políticas RLS y los permisos del rol authenticated en src/database/neon-schema.sql.',
    )
  }

  if (code === '23505' || status === 409) {
    return new CloudError(
      'Ya existe un registro con ese identificador. Recarga la página e inténtalo de nuevo.',
    )
  }

  if (/failed to fetch|networkerror|load failed|fetch failed|network request failed/i.test(lower)) {
    return new CloudError(
      'No se pudo conectar con la nube de Neon. Revisa tu conexión y la URL de la Data API.',
    )
  }

  return new CloudError(fallbackMessage)
}

async function runQuery(buildQuery, fallbackMessage) {
  if (!neonClient) {
    throw new CloudError('La conexión con Neon no está configurada.')
  }

  let result
  try {
    result = await buildQuery(neonClient)
  } catch (error) {
    console.error('[Spot Me] Neon Data API request failed:', error)
    throw toCloudError(error, fallbackMessage)
  }

  const { data, error, status, statusText } = result

  if (error) {
    console.error('[Spot Me] Neon Data API error:', { status, statusText, error })
    throw toCloudError({ ...error, status: error.status ?? status }, fallbackMessage)
  }

  return data
}

function debtorToRow(debtor) {
  return {
    id: debtor.id,
    name: debtor.name,
    phone: debtor.phone,
    note: debtor.note,
    avatar: debtor.avatar,
    transactions: debtor.transactions,
    created_at: debtor.createdAt,
    updated_at: new Date().toISOString(),
  }
}

function rowToDebtor(row) {
  if (!row || typeof row !== 'object') return null

  return normalizeDebtor({
    id: row.id,
    name: row.name,
    phone: row.phone,
    note: row.note,
    avatar: row.avatar,
    createdAt: row.created_at,
    transactions: row.transactions,
  })
}

function mapRows(rows) {
  if (!Array.isArray(rows)) return []
  return rows.map(rowToDebtor).filter(Boolean)
}

export async function fetchDebtors(userId) {
  const data = await runQuery(
    (client) =>
      client
        .from(TABLE)
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    'No se pudieron cargar los deudores desde la nube. Inténtalo de nuevo.',
  )

  return mapRows(data)
}

export async function insertDebtor(debtor) {
  const data = await runQuery(
    (client) => client.from(TABLE).insert(debtorToRow(debtor)).select(),
    'No se pudo guardar el deudor en la nube. Inténtalo de nuevo.',
  )

  const saved = mapRows(data)[0]
  if (!saved) {
    throw new CloudError(
      'Neon no devolvió el deudor guardado. Recarga la página e inténtalo de nuevo.',
    )
  }

  return saved
}

export async function insertDebtors(debtors) {
  if (!Array.isArray(debtors) || debtors.length === 0) return []

  const data = await runQuery(
    (client) =>
      client
        .from(TABLE)
        .insert(debtors.map(debtorToRow))
        .select(),
    'No se pudieron migrar los deudores guardados en este dispositivo. Inténtalo de nuevo.',
  )

  return mapRows(data)
}

export async function updateDebtorRow(debtor) {
  const data = await runQuery(
    (client) =>
      client
        .from(TABLE)
        .update({
          name: debtor.name,
          phone: debtor.phone,
          note: debtor.note,
          avatar: debtor.avatar,
          transactions: debtor.transactions,
          updated_at: new Date().toISOString(),
        })
        .eq('id', debtor.id)
        .select(),
    'No se pudo guardar el cambio en la nube. Inténtalo de nuevo.',
  )

  const saved = mapRows(data)[0]
  if (!saved) {
    throw new CloudError(
      'El deudor ya no existe o no tienes permiso para actualizarlo. Recarga la página e inténtalo de nuevo.',
    )
  }

  return saved
}

export async function deleteDebtorRow(debtorId) {
  const data = await runQuery(
    (client) => client.from(TABLE).delete().eq('id', debtorId).select('id'),
    'No se pudo eliminar el deudor en la nube. Inténtalo de nuevo.',
  )

  if (!Array.isArray(data) || data.length === 0) {
    throw new CloudError(
      'El deudor ya no existe o no tienes permiso para eliminarlo. Recarga la página e inténtalo de nuevo.',
    )
  }
}
