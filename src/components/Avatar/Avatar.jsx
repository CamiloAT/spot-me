import { getInitials } from '../../utils/format'
import './Avatar.css'

function getTone(name) {
  const value = String(name ?? '').trim()
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash + value.charCodeAt(index)) % 5
  }
  return hash + 1
}

export default function Avatar({ name, size = 'md' }) {
  return (
    <span
      className={`avatar avatar--${size} avatar--tone-${getTone(name)}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  )
}
