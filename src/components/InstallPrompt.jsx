import { useEffect, useState } from 'react'
import { DownloadIcon, XIcon } from './Icons'

const DISMISS_KEY = 'spot-me:install-dismissed'

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState(null)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const handlePrompt = (event) => {
      event.preventDefault()
      setInstallEvent(event)
    }
    const handleInstalled = () => setInstallEvent(null)

    window.addEventListener('beforeinstallprompt', handlePrompt)
    window.addEventListener('appinstalled', handleInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  if (!installEvent || dismissed) return null

  const handleInstall = async () => {
    installEvent.prompt()
    try {
      await installEvent.userChoice
    } finally {
      setInstallEvent(null)
    }
  }

  const handleDismiss = () => {
    setDismissed(true)
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* sessionStorage puede estar bloqueado; no es crítico */
    }
  }

  return (
    <aside className="install-banner" aria-label="Instalar aplicación">
      <span className="install-banner__icon">
        <DownloadIcon size={18} />
      </span>
      <div className="install-banner__text">
        <p className="install-banner__title">Lleva Spot Me contigo</p>
        <p className="install-banner__description">
          Instálala y ábrela como una app, incluso sin internet.
        </p>
      </div>
      <button type="button" className="btn btn--small btn--primary" onClick={handleInstall}>
        Instalar
      </button>
      <button
        type="button"
        className="icon-button icon-button--sm install-banner__close"
        onClick={handleDismiss}
        aria-label="Descartar aviso de instalación"
      >
        <XIcon size={16} />
      </button>
    </aside>
  )
}
