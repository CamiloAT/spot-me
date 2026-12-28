import { useState } from 'react'
import Avatar from '../Avatar/Avatar'
import { FormError } from '../Form/Form'
import { CheckIcon } from '../Icons/Icons'
import Modal from '../Modal/Modal'
import { AVATAR_PRESETS } from '../../utils/avatars'
import './AvatarPicker.css'

export default function AvatarPicker({ name = '', selected = '', onSelect, onClose }) {
  const [pendingId, setPendingId] = useState(null)
  const [error, setError] = useState('')
  const isSaving = pendingId !== null

  const pick = async (value, close) => {
    if (isSaving) return

    if (value === selected) {
      close()
      return
    }

    setPendingId(value)
    setError('')

    try {
      await onSelect(value)
      close()
    } catch (selectError) {
      setError(selectError?.message || 'No se pudo cambiar la foto de perfil.')
      setPendingId(null)
    }
  }

  return (
    <Modal
      title="Foto de perfil"
      subtitle="Elige una ilustración o usa las iniciales del nombre."
      size="sm"
      onClose={onClose}
    >
      {({ close }) => (
        <>
          <ul className={`avatar-picker${isSaving ? ' avatar-picker--busy' : ''}`}>
            <li>
              <button
                type="button"
                className={`avatar-picker__option ${selected === '' ? 'is-selected' : ''} ${
                  pendingId === '' ? 'is-pending' : ''
                }`}
                aria-pressed={selected === ''}
                aria-busy={pendingId === ''}
                disabled={isSaving}
                onClick={() => pick('', close)}
              >
                <span className="avatar-picker__media">
                  <span className="avatar-picker__tile">
                    <Avatar name={name} avatar="" size="picker" />
                  </span>
                  {selected === '' ? (
                    <span className="avatar-picker__check" aria-hidden="true">
                      <CheckIcon size={13} />
                    </span>
                  ) : null}
                </span>
                <span className="avatar-picker__label">Iniciales</span>
              </button>
            </li>

            {AVATAR_PRESETS.map((preset) => {
              const isSelected = selected === preset.id
              return (
                <li key={preset.id}>
                  <button
                    type="button"
                    className={`avatar-picker__option ${isSelected ? 'is-selected' : ''} ${
                      pendingId === preset.id ? 'is-pending' : ''
                    }`}
                    aria-pressed={isSelected}
                    aria-busy={pendingId === preset.id}
                    disabled={isSaving}
                    onClick={() => pick(preset.id, close)}
                  >
                    <span className="avatar-picker__media">
                      <span className="avatar-picker__tile">
                        <img
                          className="avatar-picker__img"
                          src={preset.src}
                          alt=""
                          draggable="false"
                        />
                      </span>
                      {isSelected ? (
                        <span className="avatar-picker__check" aria-hidden="true">
                          <CheckIcon size={13} />
                        </span>
                      ) : null}
                    </span>
                    <span className="avatar-picker__label">{preset.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <FormError>{error}</FormError>
        </>
      )}
    </Modal>
  )
}
