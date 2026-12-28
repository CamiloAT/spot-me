import { createClient } from '@neon/neon-js'
import { BetterAuthReactAdapter } from '@neon/neon-js/auth/react/adapters'

function readHttpUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return ''

  try {
    const url = new URL(raw.trim())
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''
    if (url.username || url.password || url.search || url.hash) return ''
    return url.toString().replace(/\/+$/, '')
  } catch {
    return ''
  }
}

/**
 * Derives the Data API URL from a standard Neon Auth URL so existing `.env`
 * files keep working:
 *   https://ep-xxxx.neonauth.<region>.aws.neon.tech/neondb/auth
 *   -> https://ep-xxxx.apirest.<region>.aws.neon.tech/neondb/rest/v1
 */
function deriveDataApiUrl(authUrl) {
  if (!authUrl) return ''

  try {
    const url = new URL(authUrl)
    const labels = url.hostname.split('.')
    const authLabel = labels.indexOf('neonauth')
    if (authLabel === -1) return ''

    labels[authLabel] = 'apirest'
    url.hostname = labels.join('.')

    const path = url.pathname.replace(/\/+$/, '')
    if (!path.endsWith('/auth')) return ''
    url.pathname = `${path.slice(0, -'/auth'.length)}/rest/v1`

    return url.toString().replace(/\/+$/, '')
  } catch {
    return ''
  }
}

export const NEON_AUTH_URL = readHttpUrl(import.meta.env.VITE_NEON_AUTH_URL)
export const NEON_DATA_API_URL =
  readHttpUrl(import.meta.env.VITE_NEON_DATA_API_URL) || deriveDataApiUrl(NEON_AUTH_URL)

export const isAuthConfigured = Boolean(NEON_AUTH_URL)
export const isNeonConfigured = Boolean(NEON_AUTH_URL && NEON_DATA_API_URL)

export const neonClient = isNeonConfigured
  ? createClient({
      auth: {
        url: NEON_AUTH_URL,
        adapter: BetterAuthReactAdapter({
          fetchOptions: { credentials: 'include' },
        }),
      },
      dataApi: {
        url: NEON_DATA_API_URL,
      },
    })
  : null
