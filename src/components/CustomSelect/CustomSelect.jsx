import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { CheckIcon, ChevronDownIcon } from '../Icons/Icons'
import './CustomSelect.css'

const POPUP_GAP = 6
const VIEWPORT_MARGIN = 8

export default function CustomSelect({
  id,
  value,
  onChange,
  options = [],
  placeholder = 'Selecciona una opción',
  menuLabel = 'Opciones',
  autoFocus = false,
}) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const listboxId = useId()

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    const menu = menuRef.current
    if (!trigger || !menu) return

    const triggerRect = trigger.getBoundingClientRect()
    const menuRect = menu.getBoundingClientRect()
    if (!menuRect.height) return

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const width = Math.min(
      triggerRect.width,
      viewportWidth - VIEWPORT_MARGIN * 2,
    )
    const spaceAbove = triggerRect.top
    const spaceBelow = viewportHeight - triggerRect.bottom
    const fitsAbove = spaceAbove >= menuRect.height + POPUP_GAP + VIEWPORT_MARGIN
    const fitsBelow = spaceBelow >= menuRect.height + POPUP_GAP + VIEWPORT_MARGIN

    let placeAbove
    if (fitsBelow) {
      placeAbove = false
    } else if (fitsAbove) {
      placeAbove = true
    } else {
      placeAbove = spaceAbove > spaceBelow
    }

    let left = triggerRect.left
    if (left + width > viewportWidth - VIEWPORT_MARGIN) {
      left = viewportWidth - VIEWPORT_MARGIN - width
    }
    if (left < VIEWPORT_MARGIN) left = VIEWPORT_MARGIN

    const top = placeAbove
      ? Math.max(VIEWPORT_MARGIN, triggerRect.top - POPUP_GAP - menuRect.height)
      : Math.min(
          viewportHeight - VIEWPORT_MARGIN - menuRect.height,
          triggerRect.bottom + POPUP_GAP,
        )

    setPosition((previous) =>
      previous &&
      previous.left === left &&
      previous.top === top &&
      previous.width === width &&
      previous.placement === (placeAbove ? 'top' : 'bottom')
        ? previous
        : { left, top, width, placement: placeAbove ? 'top' : 'bottom' },
    )
  }, [])

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }
    updatePosition()
  }, [open, updatePosition, options.length])

  useEffect(() => {
    if (!open) return undefined

    const selectedOptionIndex = options.findIndex(
      (option) => option.value === value,
    )
    const initialOptions = menuRef.current?.querySelectorAll('[role="option"]')
    initialOptions?.[Math.max(0, selectedOptionIndex)]?.focus({
      preventScroll: true,
    })

    const handleResize = () => updatePosition()

    const handlePointerDown = (event) => {
      const target = event.target
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return
      }
      setOpen(false)
    }

    const handleFocusIn = (event) => {
      const target = event.target
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return
      }
      setOpen(false)
    }

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      triggerRef.current?.focus({ preventScroll: true })
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleResize, true)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleResize, true)
    }
  }, [open, options, updatePosition, value])

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
    }
  }

  const handleMenuKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return

    const optionNodes = [
      ...(menuRef.current?.querySelectorAll('[role="option"]') ?? []),
    ]
    if (optionNodes.length === 0) return

    event.preventDefault()
    const currentIndex = optionNodes.indexOf(document.activeElement)
    let nextIndex = currentIndex

    if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = optionNodes.length - 1
    } else if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % optionNodes.length
    } else {
      nextIndex =
        currentIndex <= 0 ? optionNodes.length - 1 : currentIndex - 1
    }

    optionNodes[nextIndex]?.focus({ preventScroll: true })
  }

  const handleSelect = (nextValue) => {
    onChange(nextValue)
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className={`custom-select${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`field__input custom-select__trigger${
          open ? ' custom-select__trigger--open' : ''
        }`}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        data-autofocus={autoFocus ? '' : undefined}
      >
        <span className={selected ? 'custom-select__value' : 'custom-select__placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDownIcon size={17} className="custom-select__chevron" />
      </button>

      {open
        ? createPortal(
            <div
              ref={menuRef}
              id={listboxId}
              className="custom-select__menu"
              role="listbox"
              aria-label={menuLabel}
              data-modal-portal="true"
              data-placement={position?.placement ?? 'bottom'}
              style={{
                left: position?.left ?? 0,
                top: position?.top ?? 0,
                width: position?.width,
                visibility: position ? 'visible' : 'hidden',
              }}
              onKeyDown={handleMenuKeyDown}
            >
              {options.length === 0 ? (
                <p className="custom-select__empty">No hay opciones disponibles.</p>
              ) : (
                options.map((option) => {
                  const isSelected = option.value === value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      className="custom-select__option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(option.value)}
                    >
                      <span className="custom-select__option-label">{option.label}</span>
                      {isSelected ? (
                        <CheckIcon size={16} className="custom-select__check" />
                      ) : null}
                    </button>
                  )
                })
              )}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
