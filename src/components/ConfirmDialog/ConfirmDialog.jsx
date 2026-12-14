import Button from '../Button/Button'
import { FormActions } from '../Form/Form'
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
  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <Modal title={title} onClose={onClose} size="sm">
      <p className="confirm__message">{message}</p>
      <FormActions>
        <Button variant="ghost" onClick={onClose} data-autofocus>
          {cancelLabel}
        </Button>
        <Button
          variant={tone === 'danger' ? 'danger' : 'primary'}
          onClick={handleConfirm}
        >
          {confirmLabel}
        </Button>
      </FormActions>
    </Modal>
  )
}
