import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import IconButton from '../IconButton/IconButton'
import { XIcon } from '../Icons/Icons'
import './Modal.css'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Open modals in mounting order; only the topmost one reacts to keyboard/focus.
const openModals = []

/**
 * Accessible modal: bottom sheet on mobile and centered window on desktop.
 * Locks body scroll, closes with Escape or the backdrop, and traps focus.
 *
 * `children` may be a render function `({ close }) => node`; `close` plays the
 * exit animation first and then notifies `onClose`.
 */
export default function Modal({ title, subtitle, onClose, children, size = 'md' }) {
  const panelRef = useRef(null)
  const closeRef = useRef(onClose)
  const closingRef = useRef(false)
  const finishedRef = useRef(false)
  const [closing, setClosing] = useState(false)
  const titleId = useId()

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  const finishClose = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    closeRef.current?.()
  }, [])

  const requestClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
  }, [])

  // Fallback in case the animation event is skipped (e.g. reduced motion or tests).
  useEffect(() => {
    if (!closing) return undefined
    const timeout = window.setTimeout(finishClose, 500)
    return () => window.clearTimeout(timeout)
  }, [closing, finishClose])

  useEffect(() => {
    const previousActive = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const panel = panelRef.current
    if (!panel) return undefined

    openModals.push(panel)

    const preferred = panel.querySelector('[data-autofocus]')
    const firstField = panel.querySelector(
      'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])',
    )
    const target = preferred ?? firstField ?? panel.querySelector(FOCUSABLE)
    target?.focus({ preventScroll: true })

    const handleKeyDown = (event) => {
      // A nested modal (e.g. avatar picker inside debtor form) owns the keyboard.
      if (openModals[openModals.length - 1] !== panel) return

      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }

      if (event.key !== 'Tab') return

      const portalNodes = [...document.querySelectorAll(`[data-modal-portal] ${FOCUSABLE}`)]
      const nodes = [...panel.querySelectorAll(FOCUSABLE), ...portalNodes].filter(
        (node) => node.offsetParent !== null,
      )
      if (nodes.length === 0) {
        event.preventDefault()
        return
      }

      const first = nodes[0]
      const last = nodes[nodes.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      const index = openModals.indexOf(panel)
      if (index !== -1) openModals.splice(index, 1)
      previousActive?.focus?.({ preventScroll: true })
    }
  }, [requestClose])

  const handleAnimationEnd = (event) => {
    if (!closing || event.target !== event.currentTarget) return
    finishClose()
  }

  return createPortal(
    <div
      className={`modal-backdrop ${closing ? 'modal-backdrop--closing' : ''}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div
        className={`modal modal--${size} ${closing ? 'modal--closing' : ''}`}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onAnimationEnd={handleAnimationEnd}
      >
        <div className="modal__header">
          <div className="modal__heading">
            <h2 className="modal__title" id={titleId}>
              {title}
            </h2>
            {subtitle ? <p className="modal__subtitle">{subtitle}</p> : null}
          </div>
          <IconButton onClick={requestClose} aria-label="Cerrar">
            <XIcon />
          </IconButton>
        </div>
        <div className="modal__body">
          {typeof children === 'function' ? children({ close: requestClose }) : children}
        </div>
      </div>
    </div>,
    document.body,
  )
}
