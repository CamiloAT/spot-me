import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authClient, isAuthConfigured } from './authClient'

const AuthContext = createContext(null)

const MISSING_CONFIG_VALUE = {
  isConfigured: false,
  isPending: false,
  isRefetching: false,
  sessionError: null,
  user: null,
  signInWithGoogle: async () => {
    throw new Error('Neon Auth no está configurado.')
  },
  signOut: async () => {},
}

function ConfiguredAuthProvider({ children }) {
  const session = authClient.useSession()
  const [signedOut, setSignedOut] = useState(false)
  const sessionUser = session.data?.user ?? null

  // A fresh sign-in (including from another tab) always clears a local sign-out.
  useEffect(() => {
    if (sessionUser) setSignedOut(false)
  }, [sessionUser])

  const user = signedOut ? null : sessionUser

  const signInWithGoogle = useCallback(async () => {
    setSignedOut(false)
    const callbackURL = `${window.location.origin}${window.location.pathname}`

    const result = await authClient.signIn.social({
      provider: 'google',
      callbackURL,
    })

    if (result?.error) {
      throw new Error(result.error.message || 'No se pudo iniciar sesión con Google.')
    }

    return result
  }, [])

  const signOut = useCallback(async () => {
    const result = await authClient.signOut()

    if (result?.error) {
      throw new Error(result.error.message || 'No se pudo cerrar la sesión.')
    }

    setSignedOut(true)
  }, [])

  const value = useMemo(
    () => ({
      isConfigured: true,
      isPending: session.isPending,
      isRefetching: Boolean(session.isRefetching),
      sessionError: session.error ?? null,
      user,
      signInWithGoogle,
      signOut,
    }),
    [
      session.isPending,
      session.isRefetching,
      session.error,
      user,
      signInWithGoogle,
      signOut,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function AuthProvider({ children }) {
  if (!isAuthConfigured) {
    return (
      <AuthContext.Provider value={MISSING_CONFIG_VALUE}>
        {children}
      </AuthContext.Provider>
    )
  }

  return <ConfiguredAuthProvider>{children}</ConfiguredAuthProvider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
