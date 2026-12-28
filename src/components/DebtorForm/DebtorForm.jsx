import { useState } from 'react'
import Avatar from '../Avatar/Avatar'
import AvatarPicker from '../AvatarPicker/AvatarPicker'
import Button from '../Button/Button'
import { CameraIcon } from '../Icons/Icons'
import { Form, FormActions, FormError, FormField } from '../Form/Form'
import Modal from '../Modal/Modal'
import { getAvatarLabel } from '../../utils/avatars'
import './DebtorForm.css'

export default function DebtorForm({ debtor = null, onSubmit, onClose }) {
  const isEdit = Boolean(debtor)
  const [name, setName] = useState(debtor?.name ?? '')
  const [phone, setPhone] = useState(debtor?.phone ?? '')
  const [note, setNote] = useState(debtor?.note ?? '')
  const [avatar, setAvatar] = useState(debtor?.avatar ?? '')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [showPhotoAction, setShowPhotoAction] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event, close) => {
    event.preventDefault()
    if (isSubmitting) return
    const cleanName = name.trim()

    if (!cleanName) {
      setError('Escribe el nombre del deudor.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      await onSubmit({
        name: cleanName,
        phone: phone.trim(),
        note: note.trim(),
        avatar,
      })
      close()
    } catch (submitError) {
      setError(submitError?.message || 'No se pudo guardar el deudor.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openPicker = () => {
    setShowPhotoAction(false)
    setPickerOpen(true)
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
      <>
        <Form className="debtor-form" onSubmit={(event) => handleSubmit(event, close)}>
          {isEdit ? (
            <div className="debtor-form__photo-edit">
              <button
                type="button"
                className="debtor-form__avatar-button"
                onClick={() => setShowPhotoAction((visible) => !visible)}
                aria-label="Cambiar foto de perfil"
                aria-expanded={showPhotoAction}
              >
                <Avatar name={name} avatar={avatar} size="lg" />
                <span className="debtor-form__avatar-badge" aria-hidden="true">
                  <CameraIcon size={13} />
                </span>
              </button>

              {showPhotoAction ? (
                <button
                  type="button"
                  className="debtor-form__change-photo"
                  onClick={openPicker}
                >
                  <CameraIcon size={14} />
                  Cambiar foto de perfil
                </button>
              ) : null}
            </div>
          ) : null}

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

          {!isEdit ? (
            <div className="field">
              <span className="field__label">Foto de perfil</span>
              <div className="debtor-form__photo">
                <button
                  type="button"
                  className="debtor-form__avatar-button"
                  onClick={openPicker}
                  aria-label="Elegir foto de perfil"
                >
                  <Avatar name={name} avatar={avatar} size="lg" />
                  <span className="debtor-form__avatar-badge" aria-hidden="true">
                    <CameraIcon size={13} />
                  </span>
                </button>
                <div className="debtor-form__photo-info">
                  <span className="debtor-form__photo-value">{getAvatarLabel(avatar)}</span>
                  <span className="debtor-form__photo-hint">
                    Usa las iniciales o elige una ilustración.
                  </span>
                </div>
                <Button variant="ghost" size="small" onClick={openPicker}>
                  {avatar ? 'Cambiar foto' : 'Elegir foto'}
                </Button>
              </div>
            </div>
          ) : null}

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
            <Button variant="ghost" onClick={close} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
              {isSubmitting
                ? 'Guardando…'
                : isEdit
                  ? 'Guardar cambios'
                  : 'Crear deudor'}
            </Button>
          </FormActions>
        </Form>

        {pickerOpen ? (
          <AvatarPicker
            name={name}
            selected={avatar}
            onSelect={setAvatar}
            onClose={() => setPickerOpen(false)}
          />
        ) : null}
      </>
      )}
    </Modal>
  )
}
