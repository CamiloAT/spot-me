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
  return (
    <Modal title={title} onClose={onClose} size="sm">
      {({ close }) => (
        <>
          <p className="confirm__message">{message}</p>
          <FormActions>
            <Button variant="ghost" onClick={close} data-autofocus>
              {cancelLabel}
            </Button>
            <Button
              variant={tone === 'danger' ? 'danger' : 'primary'}
              onClick={() => {
                onConfirm()
                close()
              }}
            >
              {confirmLabel}
            </Button>
          </FormActions>
        </>
      )}
    </Modal>
  )
}
