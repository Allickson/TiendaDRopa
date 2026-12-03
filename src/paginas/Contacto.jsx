import { useState } from 'react'
import Campo from '../componentes/Campo'
import { hayErrores, validarEmail, validarMensaje, validarNombre } from '../utils/validaciones'

export function validarContacto(f) {
  return { nombre: validarNombre(f.nombre), email: validarEmail(f.email), mensaje: validarMensaje(f.mensaje) }
}

export default function Contacto() {
  const [f, setF] = useState({ nombre: '', email: '', mensaje: '' })
  const [errores, setErrores] = useState({})
  const [enviado, setEnviado] = useState(false)

  const campo = (n) => ({ value: f[n], error: errores[n], onChange: (e) => setF({ ...f, [n]: e.target.value }) })
  const enviar = (e) => {
    e.preventDefault()
    const nuevos = validarContacto(f)
    setErrores(nuevos)
    setEnviado(false)
    if (hayErrores(nuevos)) return
    setEnviado(true)
    setF({ nombre: '', email: '', mensaje: '' })
  }
  return (
    <div className="container py-4" style={{ maxWidth: '560px' }}>
      <h1 className="text-center mb-3">Contacto</h1>
      {enviado && <div className="alert alert-success" role="status">¡Gracias! Recibimos tu mensaje y te responderemos pronto.</div>}
      <form onSubmit={enviar} noValidate>
        <Campo id="nombre" etiqueta="Nombre" obligatorio {...campo('nombre')} />
        <Campo id="email" type="email" etiqueta="Email" obligatorio {...campo('email')} />
        <Campo as="textarea" id="mensaje" rows="4" etiqueta="Mensaje" obligatorio {...campo('mensaje')} />
        <button type="submit" className="btn btn-primary w-100">Enviar</button>
      </form>
    </div>
  )
}
