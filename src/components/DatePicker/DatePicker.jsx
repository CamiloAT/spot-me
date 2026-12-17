import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { DayPicker } from 'react-day-picker'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarIcon } from '../Icons/Icons'
import { parseISODate } from '../../utils/date'
import 'react-day-picker/style.css'
import './DatePicker.css'

const POPUP_GAP = 6
const VIEWPORT_MARGIN = 8

export default function DatePicker({ id, value, onChange, placeholder = 'Seleccionar fecha…' }) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const popupRef = useRef(null)
  const popupId = useId()
  const selected = parseISODate(value) ?? undefined

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    const popup = popupRef.current
    if (!trigger || !popup) return

    const triggerRect = trigger.getBoundingClientRect()
    const popupRect = popup.getBoundingClientRect()
    if (!popupRect.width || !popupRect.height) return

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const spaceAbove = triggerRect.top
    const spaceBelow = viewportHeight - triggerRect.bottom
    const fitsAbove = spaceAbove >= popupRect.height + POPUP_GAP + VIEWPORT_MARGIN
    const fitsBelow = spaceBelow >= popupRect.height + POPUP_GAP + VIEWPORT_MARGIN
    const isMobile = window.matchMedia('(max-width: 639px)').matches

    // On mobile the calendar opens upward (more room above the field);
    // on desktop it prefers below and flips up when there is no space.
    let placeAbove
    if (isMobile) {
      placeAbove = fitsAbove || !fitsBelow
    } else if (fitsBelow) {
      placeAbove = false
    } else if (fitsAbove) {
      placeAbove = true
    } else {
      placeAbove = spaceAbove > spaceBelow
    }

    let left = triggerRect.left
    if (left + popupRect.width > viewportWidth - VIEWPORT_MARGIN) {
      left = viewportWidth - VIEWPORT_MARGIN - popupRect.width
    }
    if (left < VIEWPORT_MARGIN) left = VIEWPORT_MARGIN

    const top = placeAbove
      ? Math.max(VIEWPORT_MARGIN, triggerRect.top - POPUP_GAP - popupRect.height)
      : Math.min(
          viewportHeight - VIEWPORT_MARGIN - popupRect.height,
          triggerRect.bottom + POPUP_GAP,
        )

    setPosition((previous) =>
      previous && previous.left === left && previous.top === top
        ? previous
        : { left, top, placement: placeAbove ? 'top' : 'bottom' },
    )
  }, [])

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }
    updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return undefined

    const handleResize = () => updatePosition()

    const handlePointerDown = (event) => {
      const target = event.target
      if (rootRef.current?.contains(target) || popupRef.current?.contains(target)) return
      setOpen(false)
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleResize, true)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleResize, true)
    }
  }, [open, updatePosition])

  const handleSelect = (day) => {
    if (!day) return

    onChange(format(day, 'yyyy-MM-dd'))
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div className="datepicker" ref={rootRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`field__input datepicker__trigger ${open ? 'datepicker__trigger--open' : ''}`}
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
      >
        <span className={selected ? 'datepicker__value' : 'datepicker__placeholder'}>
          {selected ? format(selected, 'dd/MM/yyyy') : placeholder}
        </span>
        <CalendarIcon size={18} className="datepicker__icon" />
      </button>

      {open
        ? createPortal(
            <div
              ref={popupRef}
              className="datepicker__popup"
              id={popupId}
              role="dialog"
              aria-label="Elegir fecha"
              data-modal-portal="true"
              data-placement={position?.placement ?? 'bottom'}
              style={{
                left: position?.left ?? 0,
                top: position?.top ?? 0,
                visibility: position ? 'visible' : 'hidden',
              }}
            >
              <DayPicker
                mode="single"
                required
                selected={selected}
                onSelect={handleSelect}
                defaultMonth={selected ?? new Date()}
                locale={es}
                weekStartsOn={1}
                fixedWeeks
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
