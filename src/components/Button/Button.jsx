import './Button.css'

const joinClasses = (...classes) => classes.filter(Boolean).join(' ')

export default function Button({
  variant = 'primary',
  size,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={joinClasses('btn', `btn--${variant}`, size && `btn--${size}`, className)}
      {...props}
    >
      {children}
    </button>
  )
}
