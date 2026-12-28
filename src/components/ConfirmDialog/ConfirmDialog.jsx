import { useState } from 'react'
import Button from '../Button/Button'
import { FormActions, FormError } from '../Form/Form'
import Modal from '../Modal/Modal'
import './ConfirmDialog.css'

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Eliminar',
  cancelLabel = 'Cancelar',
  tone = 'danger',
  onConfirm,
  onClose,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async (close) => {
    if (isSubmitting) return

    setIsSubmitting(true)
    setError('')

    try {
      await onConfirm()
      close()
    } catch (confirmError) {
      setError(confirmError?.message || 'No se pudo completar la acción. Inténtalo de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} size="sm">
      {({ close }) => (
        <>
          <p className="confirm__message">{message}</p>
          <FormError>{error}</FormError>
          <FormActions>
            <Button variant="ghost" onClick={close} disabled={isSubmitting} data-autofocus>
              {cancelLabel}
            </Button>
            <Button
              variant={tone === 'danger' ? 'danger' : 'primary'}
              onClick={() => handleConfirm(close)}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? 'Eliminando…' : confirmLabel}
            </Button>
          </FormActions>
        </>
      )}
    </Modal>
  )
}
