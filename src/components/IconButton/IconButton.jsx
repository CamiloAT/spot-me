import './IconButton.css'

const joinClasses = (...classes) => classes.filter(Boolean).join(' ')

export default function IconButton({
  size,
  danger = false,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={joinClasses(
        'icon-button',
        size && `icon-button--${size}`,
        danger && 'icon-button--danger',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
