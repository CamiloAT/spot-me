import { useEffect, useId, useRef, useState } from 'react'
import { useAuth } from '../../auth/AuthProvider'
import { useTheme } from '../../theme/ThemeProvider'
import { getInitials } from '../../utils/format'
import { AlertTriangleIcon, LogOutIcon, MoonIcon, SunIcon } from '../Icons/Icons'
import './UserMenu.css'

const SIGN_OUT_ERROR = 'No se pudo cerrar la sesión. Inténtalo de nuevo.'

export default function UserMenu() {
  const { user, signOut } = useAuth()
  const { isDark, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState('')
  const [imageFailed, setImageFailed] = useState(false)

  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)
  const menuId = useId()

  const displayName = user?.name?.trim() || user?.email || 'Tu cuenta'
  const showImage = Boolean(user?.image) && !imageFailed

  useEffect(() => {
    setImageFailed(false)
  }, [user?.image])

  useEffect(() => {
    if (!open) return undefined

    const panel = panelRef.current
    panel
      ?.querySelector(
        '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
      )
      ?.focus({ preventScroll: true })

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleFocusIn = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus({ preventScroll: true })
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const toggleMenu = () => {
    setError('')
    setOpen((current) => !current)
  }

  const handleSignOut = async () => {
    if (isSigningOut) return

    setIsSigningOut(true)
    setError('')

    try {
      await signOut()
    } catch (signOutError) {
      console.error('[Spot Me] Sign out failed.', signOutError)
      setError(SIGN_OUT_ERROR)
      setIsSigningOut(false)
    }
  }

  const avatar = (
    <span className="user-menu__avatar" aria-hidden="true">
      {showImage ? (
        <img
          src={user.image}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        getInitials(displayName)
      )}
    </span>
  )

  return (
    <div className="user-menu" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="user-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Cuenta de ${displayName}`}
        onClick={toggleMenu}
      >
        {avatar}
      </button>

      {open ? (
        <div
          ref={panelRef}
          id={menuId}
          className="user-menu__panel"
          role="menu"
          aria-label="Cuenta"
        >
          <div className="user-menu__identity">
            {avatar}
            <div className="user-menu__identity-text">
              <p className="user-menu__full-name">{displayName}</p>
              {user?.email ? <p className="user-menu__email">{user.email}</p> : null}
            </div>
          </div>

          {error ? (
            <p className="user-menu__error" role="alert">
              <AlertTriangleIcon size={14} />
              <span>{error}</span>
            </p>
          ) : null}

          <div className="user-menu__theme">
            <span className="user-menu__theme-label" id={`${menuId}-theme`}>
              Tema
            </span>
            <div
              className="user-menu__theme-toggle"
              role="group"
              aria-labelledby={`${menuId}-theme`}
            >
              <button
                type="button"
                role="menuitemradio"
                aria-checked={!isDark}
                aria-label="Modo claro"
                className={`user-menu__theme-option${!isDark ? ' is-active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <SunIcon size={16} />
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={isDark}
                aria-label="Modo oscuro"
                className={`user-menu__theme-option${isDark ? ' is-active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <MoonIcon size={16} />
              </button>
            </div>
          </div>

          <div className="user-menu__divider" role="none" />

          <button
            type="button"
            role="menuitem"
            className="user-menu__signout"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? (
              <span className="user-menu__spinner" aria-hidden="true" />
            ) : (
              <LogOutIcon size={17} />
            )}
            {isSigningOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </button>
        </div>
      ) : null}
    </div>
  )
}
