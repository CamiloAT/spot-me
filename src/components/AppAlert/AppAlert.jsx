import { AlertTriangleIcon } from '../Icons/Icons'
import './AppAlert.css'

export default function AppAlert({ children }) {
  if (!children) return null

  return (
    <div className="app-alert" role="alert">
      <AlertTriangleIcon size={16} />
      <span>{children}</span>
    </div>
  )
}
