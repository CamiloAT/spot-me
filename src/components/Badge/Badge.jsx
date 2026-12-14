import './Badge.css'

export default function Badge({ tone = 'pending', icon = null, children }) {
  return (
    <span className={`badge badge--${tone}`}>
      {icon}
      {children}
    </span>
  )
}
