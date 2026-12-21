import smile from '../assets/images/smile.webp'
import penguin from '../assets/images/penguin.webp'
import heart from '../assets/images/heart.webp'
import sunglasses from '../assets/images/sunglasses.webp'
import piggyBank from '../assets/images/piggy-bank.webp'
import cat from '../assets/images/cat.webp'
import plant from '../assets/images/plant.webp'
import rocket from '../assets/images/rocket.webp'
import coffee from '../assets/images/coffee.webp'
import rabbit from '../assets/images/rabbit.webp'

/**
 * Preset profile pictures bundled with the app (offline-friendly).
 * `id` is what gets stored on each debtor; an empty id means "initials".
 */
export const AVATAR_PRESETS = [
  { id: 'smile', label: 'Sonrisa', src: smile },
  { id: 'penguin', label: 'Pingüino', src: penguin },
  { id: 'heart', label: 'Corazón', src: heart },
  { id: 'sunglasses', label: 'Gafas de sol', src: sunglasses },
  { id: 'piggy-bank', label: 'Alcancía', src: piggyBank },
  { id: 'cat', label: 'Gato', src: cat },
  { id: 'plant', label: 'Planta', src: plant },
  { id: 'rocket', label: 'Cohete', src: rocket },
  { id: 'coffee', label: 'Café', src: coffee },
  { id: 'rabbit', label: 'Conejo', src: rabbit },
]

const PRESETS_BY_ID = new Map(AVATAR_PRESETS.map((preset) => [preset.id, preset]))

/** Returns a valid preset id, or '' to fall back to initials. */
export function normalizeAvatarId(value) {
  return typeof value === 'string' && PRESETS_BY_ID.has(value) ? value : ''
}

/** Returns the preset matching an id, or null when initials should be used. */
export function getAvatarPreset(value) {
  return typeof value === 'string' ? PRESETS_BY_ID.get(value) ?? null : null
}

export function getAvatarLabel(value) {
  return getAvatarPreset(value)?.label ?? 'Iniciales'
}
