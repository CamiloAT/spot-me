import './TopBar.css'
import { ArrowLeftIcon } from '../Icons/Icons'
import IconButton from '../IconButton/IconButton'

export default function TopBar({
  label,
  onBack,
  backLabel = 'Volver al inicio',
  children,
}) {
  return (
    <header className="topbar">
      <IconButton onClick={onBack} aria-label={backLabel}>
        <ArrowLeftIcon />
      </IconButton>
      <span className="topbar__label">{label}</span>
      {children ?? <span className="topbar__spacer" aria-hidden="true" />}
    </header>
  )
}
