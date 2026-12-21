import { getInitials } from '../../utils/format'
import { getAvatarPreset } from '../../utils/avatars'
import './Avatar.css'

function getTone(name) {
  const value = String(name ?? '').trim()
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash + value.charCodeAt(index)) % 5
  }
  return hash + 1
}

export default function Avatar({ name, avatar = '', size = 'md' }) {
  const preset = getAvatarPreset(avatar)

  if (preset) {
    return (
      <span
        className={`avatar avatar--${size} avatar--photo`}
        aria-hidden="true"
      >
        <img className="avatar__img" src={preset.src} alt="" draggable="false" />
      </span>
    )
  }

  return (
    <span
      className={`avatar avatar--${size} avatar--tone-${getTone(name)}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  )
}
