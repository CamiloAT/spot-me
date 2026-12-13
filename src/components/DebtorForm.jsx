import { useState } from 'react'
import Modal from './Modal'

export default function DebtorForm({ debtor = null, onSubmit, onClose }) {
  const isEdit = Boolean(debtor)
  const [name, setName] = useState(debtor?.name ?? '')
  const [phone, setPhone] = useState(debtor?.phone ?? '')
  const [note, setNote] = useState(debtor?.note ?? '')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleanName = name.trim()

    if (!cleanName) {
      setError('Escribe el nombre del deudor.')
      return
    }

    try {
      onSubmit({ name: cleanName, phone: phone.trim(), note: note.trim() })
    } catch (submitError) {
      setError(submitError?.message || 'No se pudo guardar el deudor.')
    }
  }

  return (
    <Modal
      title={isEdit ? 'Editar deudor' : 'Nuevo deudor'}
      subtitle={
        isEdit
          ? 'Actualiza sus datos de contacto.'
          : 'Agrega a alguien a tu libreta de cuentas.'
      }
      onClose={onClose}
    >
      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="debtor-name">
            Nombre <span className="field__required">*</span>
          </label>
          <input
            id="debtor-name"
            className="field__input"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError('')
            }}
            placeholder="Ej.: Camila Torres"
            maxLength={80}
            autoComplete="off"
            aria-invalid={Boolean(error) && !name.trim()}
            data-autofocus
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="debtor-phone">
            Teléfono <span className="field__optional">(opcional)</span>
          </label>
          <input
            id="debtor-phone"
            className="field__input"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Ej.: 300 123 4567"
            maxLength={40}
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="debtor-note">
            Nota <span className="field__optional">(opcional)</span>
          </label>
          <textarea
            id="debtor-note"
            className="field__input field__input--textarea"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ej.: compañera de trabajo, paga quincenal"
            maxLength={240}
            rows={2}
          />
        </div>

        {error ? (
          <p className="form__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--primary">
            {isEdit ? 'Guardar cambios' : 'Crear deudor'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
