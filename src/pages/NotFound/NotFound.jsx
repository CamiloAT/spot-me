import { useEffect } from 'react'
import { ArrowLeftIcon } from '../../components/Icons/Icons'
import { APP_NAME } from '../../config'
import { Brand, Shell } from '../Login/Login'
import '../Login/Login.css'
import './NotFound.css'

const APP_TITLE = 'Spot Me · Préstamos personales'

/**
 * Página 404 con la misma estética que el inicio de sesión.
 * - Con sesión: la acción vuelve a la libreta (`onHome` o `/`).
 * - Sin sesión: la acción lleva al inicio de sesión (`/`).
 */
export default function NotFound({ authenticated = false, onHome }) {
  useEffect(() => {
    document.title = `Página no encontrada · ${APP_NAME}`
  }, [])

  const handleAction = (event) => {
    if (!onHome) return
    event.preventDefault()
    onHome()
  }

  return (
    <Shell>
      <Brand />

      <section className="login__card not-found__card" aria-labelledby="not-found-title">
        <span className="login__chip not-found__chip">Error 404</span>
        <h1 className="not-found__code" id="not-found-title">
          404
        </h1>
        <p className="not-found__title">Esta página no existe</p>
        <p className="login__description">
          {authenticated
            ? 'Puede que el enlace esté mal escrito o que la página haya cambiado de lugar. Vuelve a tu libreta para seguir con tus deudores.'
            : 'Puede que el enlace esté mal escrito o que la página haya cambiado de lugar. Inicia sesión para entrar a tu libreta.'}
        </p>

        <a
          className="btn btn--primary login__google not-found__action"
          href="/"
          onClick={handleAction}
        >
          <ArrowLeftIcon size={18} />
          {authenticated ? 'Volver al inicio' : 'Iniciar sesión'}
        </a>
      </section>

      <p className="login__footer">{APP_TITLE}</p>
    </Shell>
  )
}
