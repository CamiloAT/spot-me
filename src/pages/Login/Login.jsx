import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthProvider'
import Button from '../../components/Button/Button'
import {
  AlertTriangleIcon,
  GoogleIcon,
  LockIcon,
  LogoMark,
} from '../../components/Icons/Icons'
import { APP_NAME, APP_TAGLINE } from '../../config'
import './Login.css'

const APP_TITLE = 'Spot Me · Préstamos personales'
const GOOGLE_ERROR_MESSAGE =
  'No se pudo iniciar sesión con Google. Inténtalo de nuevo.'
const SESSION_ERROR_MESSAGE =
  'No se pudo conectar con el servicio de autenticación. Revisa tu conexión e inténtalo de nuevo.'

function readCallbackError() {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  return params.get('error') ? GOOGLE_ERROR_MESSAGE : ''
}

export function Brand() {
  return (
    <header className="login__brand">
      <LogoMark size={54} />
      <div className="login__brand-text">
        <p className="login__brand-name">{APP_NAME}</p>
        <p className="login__brand-tagline">{APP_TAGLINE}</p>
      </div>
    </header>
  )
}

/* Figuras geométricas decorativas (puramente visuales). */
export function Decor() {
  return (
    <div className="login-decor" aria-hidden="true">
      <span className="shape shape--pill-tall" />
      <span className="shape shape--ring-gold" />
      <span className="shape shape--bar-soft" />
      <span className="shape shape--dot-left" />

      <span className="shape shape--pill-wide" />
      <span className="shape shape--rings" />
      <span className="shape shape--bar-gold" />
      <span className="shape shape--dot-right" />
    </div>
  )
}

export function Shell({ children }) {
  return (
    <main className="page page--login">
      <Decor />
      <div className="login">{children}</div>
    </main>
  )
}

export default function Login({ status = 'login' }) {
  const { signInWithGoogle, sessionError } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(readCallbackError)

  useEffect(() => {
    if (status === 'loading') {
      document.title = `Comprobando sesión · ${APP_NAME}`
    } else if (status === 'config-missing') {
      document.title = `Configuración pendiente · ${APP_NAME}`
    } else {
      document.title = `Iniciar sesión · ${APP_NAME}`
    }
  }, [status])

  const handleGoogleSignIn = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)
    setError('')

    try {
      await signInWithGoogle()
      // Better Auth redirects the browser to Google; if it does not, allow retry.
    } catch (signInError) {
      console.error('[Spot Me] Google sign-in failed.', signInError)
      setError(GOOGLE_ERROR_MESSAGE)
      setIsSubmitting(false)
    }
  }

  if (status === 'loading') {
    return (
      <Shell>
        <Brand />
        <section className="login__card login__card--status" role="status" aria-live="polite">
          <h1 className="login__title">Comprobando tu sesión…</h1>
          <p className="login__description">
            Un momento, estamos verificando tu cuenta de Google.
          </p>
        </section>
        <p className="login__footer">{APP_TITLE}</p>
      </Shell>
    )
  }

  if (status === 'config-missing') {
    return (
      <Shell>
        <Brand />
        <section className="login__card" aria-labelledby="login-title">
          <span className="login__chip login__chip--warning">
            <AlertTriangleIcon size={14} />
            Configuración pendiente
          </span>
          <h1 className="login__title" id="login-title">
            Neon Auth y Data API no están configurados
          </h1>
          <p className="login__description">
            Para iniciar sesión con Google y guardar tus deudores en la nube faltan las
            URL de autenticación y de la Data API de tu proyecto de Neon.
          </p>

          <div className="login__setup">
            <p className="login__setup-label">
              Añade estas variables en un archivo <code>.env.local</code> en la raíz del
              proyecto:
            </p>
            <pre className="login__code">
              <code>
                VITE_NEON_AUTH_URL=https://ep-xxxx.neonauth.&lt;región&gt;.aws.neon.tech/neondb/auth{'\n'}
                VITE_NEON_DATA_API_URL=https://ep-xxxx.apirest.&lt;región&gt;.aws.neon.tech/neondb/rest/v1
              </code>
            </pre>
            <p className="login__setup-hint">
              Copia la <strong>Auth Base URL</strong> y la <strong>API URL</strong> de la
              Data API de tu rama en Neon. La URL de la Data API se deduce
              automáticamente si solo defines la de Auth. Después reinicia el servidor
              de desarrollo (o vuelve a ejecutar <code>npm run build</code>).
            </p>
          </div>
        </section>
        <p className="login__footer">
          Consulta el README para completar la configuración de Neon y Google OAuth.
        </p>
      </Shell>
    )
  }

  const visibleError = error || (sessionError ? SESSION_ERROR_MESSAGE : '')

  return (
    <Shell>
      <Brand />

      <section className="login__card" aria-labelledby="login-title">
        <h1 className="login__title" id="login-title">
          Entra a tu libreta
        </h1>
        <p className="login__description">
          Inicia sesión con tu cuenta de Google para ver y gestionar tus deudores.
        </p>

        <Button
          variant="google"
          className="login__google"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <span className="login__spinner" aria-hidden="true" />
          ) : (
            <GoogleIcon size={20} />
          )}
          {isSubmitting ? 'Conectando con Google…' : 'Continuar con Google'}
        </Button>

        {visibleError ? (
          <p className="login__error" role="alert">
            <AlertTriangleIcon size={15} />
            <span>{visibleError}</span>
          </p>
        ) : null}

        <p className="login__note">
          <LockIcon size={13} />
          <span>Tus deudores se guardan en la nube de Neon y se sincronizan entre tus dispositivos.</span>
        </p>
      </section>

      <p className="login__footer">{APP_TITLE}</p>
    </Shell>
  )
}