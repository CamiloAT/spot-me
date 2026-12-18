import { createAuthClient } from '@neon/auth'
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters'

function readAuthUrl() {
  const raw = import.meta.env.VITE_NEON_AUTH_URL
  if (typeof raw !== 'string' || !raw.trim()) return ''

  try {
    const url = new URL(raw.trim())
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''
    return url.toString().replace(/\/+$/, '')
  } catch {
    return ''
  }
}

export const NEON_AUTH_URL = readAuthUrl()
export const isAuthConfigured = Boolean(NEON_AUTH_URL)

export const authClient = isAuthConfigured
  ? createAuthClient(NEON_AUTH_URL, {
      adapter: BetterAuthReactAdapter({
        fetchOptions: { credentials: 'include' },
      }),
    })
  : null
