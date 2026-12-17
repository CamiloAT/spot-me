import { useState } from 'react'
import Button from '../Button/Button'
import { Form, FormActions, FormError, FormField } from '../Form/Form'
import Modal from '../Modal/Modal'
import './DebtorForm.css'

export default function DebtorForm({ debtor = null, onSubmit, onClose }) {
  const isEdit = Boolean(debtor)
  const [name, setName] = useState(debtor?.name ?? '')
  const [phone, setPhone] = useState(debtor?.phone ?? '')
  const [note, setNote] = useState(debtor?.note ?? '')
  const [error, setError] = useState('')

  const handleSubmit = (event, close) => {
    event.preventDefault()
    const cleanName = name.trim()

    if (!cleanName) {
      setError('Escribe el nombre del deudor.')
      return
    }

    try {
      onSubmit({ name: cleanName, phone: phone.trim(), note: note.trim() })
      close()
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
      {({ close }) => (
      <Form className="debtor-form" onSubmit={(event) => handleSubmit(event, close)}>
        <FormField id="debtor-name" label="Nombre" required>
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
        </FormField>

        <FormField id="debtor-phone" label="Teléfono" optional>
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
        </FormField>

        <FormField id="debtor-note" label="Nota" optional>
          <textarea
            id="debtor-note"
            className="field__input field__input--textarea"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ej.: compañera de trabajo, paga quincenal"
            maxLength={240}
            rows={2}
          />
        </FormField>

        <FormError>{error}</FormError>

        <FormActions>
          <Button variant="ghost" onClick={close}>
            Cancelar
          </Button>
          <Button type="submit">
            {isEdit ? 'Guardar cambios' : 'Crear deudor'}
          </Button>
        </FormActions>
      </Form>
      )}
    </Modal>
  )
}
