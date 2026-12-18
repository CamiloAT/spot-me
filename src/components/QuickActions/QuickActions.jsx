import { useEffect, useId, useRef, useState } from 'react'
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  PlusIcon,
  UserPlusIcon,
} from '../Icons/Icons'
import './QuickActions.css'

export default function QuickActions({
  onAddDebtor,
  onRegisterLoan,
  onRegisterPayment,
  canRegisterTransactions = true,
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const triggerRef = useRef(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const menu = menuRef.current
    const firstOption = menu?.querySelector('[role="menuitem"]:not(:disabled)')
    firstOption?.focus({ preventScroll: true })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus({ preventScroll: true })
        return
      }

      if (event.key !== 'Tab') return

      const options = menu
        ? [...menu.querySelectorAll('[role="menuitem"]:not(:disabled)')]
        : []
      const focusable = [...options, triggerRef.current].filter(Boolean)
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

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
    }
  }, [open])

  const chooseAction = (action) => {
    setOpen(false)
    action?.()
  }

  const actions = [
    {
      id: 'debtor',
      label: 'Añadir deudor',
      icon: UserPlusIcon,
      onSelect: onAddDebtor,
      disabled: false,
    },
    {
      id: 'loan',
      label: 'Registrar préstamo',
      icon: ArrowUpRightIcon,
      onSelect: onRegisterLoan,
      disabled: !canRegisterTransactions,
    },
    {
      id: 'payment',
      label: 'Registrar devolución',
      icon: ArrowDownLeftIcon,
      onSelect: onRegisterPayment,
      disabled: !canRegisterTransactions,
    },
  ]

  return (
    <div className={`quick-actions${open ? ' is-open' : ''}`}>
      <div
        className="quick-actions__backdrop"
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />

      <div
        ref={menuRef}
        id={menuId}
        className="quick-actions__menu"
        role="menu"
        aria-label="Acciones rápidas"
        aria-hidden={!open}
      >
        {actions.map((action) => {
          const Icon = action.icon

          return (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              className={`quick-actions__option quick-actions__option--${action.id}`}
              onClick={() => chooseAction(action.onSelect)}
              disabled={action.disabled}
              tabIndex={open ? 0 : -1}
              title={action.disabled ? 'Agrega un deudor primero' : undefined}
            >
              <span className="quick-actions__label">{action.label}</span>
              <span className="quick-actions__icon" aria-hidden="true">
                <Icon size={20} />
              </span>
            </button>
          )
        })}
      </div>

      <button
        ref={triggerRef}
        type="button"
        className="quick-actions__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? 'Cerrar acciones rápidas' : 'Abrir acciones rápidas'}
        onClick={() => setOpen((current) => !current)}
      >
        <PlusIcon size={26} className="quick-actions__plus" />
      </button>
    </div>
  )
}
