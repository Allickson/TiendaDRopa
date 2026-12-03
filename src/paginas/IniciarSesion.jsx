import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Campo from '../componentes/Campo'
import { useSesion } from '../context/SesionContext'
import { hayErrores, validarEmail } from '../utils/validaciones'

export function rutaInicial(usuario, desde) {
  if (desde) return desde
  if (usuario.rol === 'ADMIN') return '/admin'
  if (usuario.rol === 'VENDEDOR') return '/admin/ordenes'
  return '/'
}

export default function IniciarSesion() {
  const { login } = useSesion()
  const navegar = useNavigate()
  const { state } = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    const nuevos = { email: validarEmail(email), password: password ? '' : 'La contraseña es obligatoria' }
    setErrores(nuevos)
    setErrorServidor('')
    if (hayErrores(nuevos)) return
    setEnviando(true)
    try {
      const usuario = await login(email.trim(), password)
      navegar(rutaInicial(usuario, state && state.desde), { replace: true })
    } catch (err) {
      setErrorServidor(err.estado === 401 ? 'Usuario o contraseña mal ingresados.' : err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="container py-4" style={{ maxWidth: '460px' }}>
      <h1 className="text-center mb-3">Iniciar sesión</h1>
      {errorServidor && <div className="alert alert-danger" role="alert"><strong>¡Error!</strong> {errorServidor}</div>}
      <form onSubmit={enviar} noValidate>
        <Campo id="email" type="email" etiqueta="Correo" value={email} error={errores.email} autoComplete="username" onChange={(e) => setEmail(e.target.value)} />
        <Campo id="password" type="password" etiqueta="Contraseña" value={password} error={errores.password} autoComplete="current-password" onChange={(e) => setPassword(e.target.value)} />
        <p className="mb-3">¿No tienes cuenta? <Link to="/crear-sesion">Regístrate aquí</Link></p>
        <button type="submit" className="btn btn-primary w-100" disabled={enviando}>{enviando ? 'Ingresando...' : 'Ingresar'}</button>
      </form>
    </div>
  )
}
