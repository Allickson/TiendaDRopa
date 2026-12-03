// Campo de formulario con etiqueta, asterisco de obligatorio y mensaje de error.
// as = 'input' | 'select' | 'textarea'
export default function Campo({ id, etiqueta, error = '', obligatorio = false, as = 'input', children, ...resto }) {
  const Control = as
  const clase = as === 'select' ? 'form-select' : 'form-control'
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {etiqueta} {obligatorio && <span className="text-danger">*</span>}
      </label>
      <Control id={id} name={id} className={`${clase}${error ? ' is-invalid' : ''}`} aria-invalid={!!error} {...resto}>
        {children}
      </Control>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  )
}
