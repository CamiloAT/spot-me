import './Form.css'

export function Form({ className = '', onSubmit, children, ...props }) {
  return (
    <form
      className={`form ${className}`.trim()}
      onSubmit={onSubmit}
      noValidate
      {...props}
    >
      {children}
    </form>
  )
}

export function FormField({
  id,
  label,
  required = false,
  optional = false,
  hint,
  children,
}) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
        {required ? <span className="field__required"> *</span> : null}
        {optional ? <span className="field__optional"> (opcional)</span> : null}
      </label>
      {children}
      {hint ? <p className="form__hint">{hint}</p> : null}
    </div>
  )
}

export function FormError({ children }) {
  if (!children) return null

  return (
    <p className="form__error" role="alert">
      {children}
    </p>
  )
}

export function FormActions({ children }) {
  return <div className="form-actions">{children}</div>
}
