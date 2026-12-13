import Modal from './Modal'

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
      <div className="form-actions">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={onClose}
          data-autofocus
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn ${tone === 'danger' ? 'btn--danger' : 'btn--primary'}`}
          onClick={handleConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
