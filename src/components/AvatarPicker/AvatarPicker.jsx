import Avatar from '../Avatar/Avatar'
import { CheckIcon } from '../Icons/Icons'
import Modal from '../Modal/Modal'
import { AVATAR_PRESETS } from '../../utils/avatars'
import './AvatarPicker.css'

export default function AvatarPicker({ name = '', selected = '', onSelect, onClose }) {
  const pick = (value, close) => {
    onSelect(value)
    close()
  }

  return (
    <Modal
      title="Foto de perfil"
      subtitle="Elige una ilustración o usa las iniciales del nombre."
      size="sm"
      onClose={onClose}
    >
      {({ close }) => (
        <ul className="avatar-picker">
          <li>
            <button
              type="button"
              className={`avatar-picker__option ${selected === '' ? 'is-selected' : ''}`}
              aria-pressed={selected === ''}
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
                  className={`avatar-picker__option ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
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
      )}
    </Modal>
  )
}
