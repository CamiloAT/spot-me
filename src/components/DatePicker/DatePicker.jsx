import { useEffect, useId, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarIcon } from '../Icons/Icons'
import { parseISODate } from '../../utils/date'
import 'react-day-picker/style.css'
import './DatePicker.css'

export default function DatePicker({ id, value, onChange, placeholder = 'Seleccionar fecha…' }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const popupId = useId()
  const selected = parseISODate(value) ?? undefined

  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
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

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [open])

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

      {open ? (
        <div
          className="datepicker__popup"
          id={popupId}
          role="dialog"
          aria-label="Elegir fecha"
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
        </div>
      ) : null}
    </div>
  )
}
