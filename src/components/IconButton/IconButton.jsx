import './IconButton.css'

const joinClasses = (...classes) => classes.filter(Boolean).join(' ')

export default function IconButton({
  size,
  tone = 'neutral',
  danger = false,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const accent = danger ? 'danger' : tone

  return (
    <button
      type={type}
      className={joinClasses(
        'icon-button',
        `icon-button--${accent}`,
        size && `icon-button--${size}`,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
