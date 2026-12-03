import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Campo from '../componentes/Campo'
import SelectorZona from '../componentes/SelectorZona'
import { useSesion } from '../context/SesionContext'
import {
  hayErrores, normalizarRun, validarApellidos, validarCalle, validarEmail, validarFechaNacimiento,
  validarNombre, validarPassword, validarRepetirPassword, validarRun, validarSeleccion
} from '../utils/validaciones'

const VACIO = { run: '', fechaNacimiento: '', nombre: '', apellidos: '', email: '', password: '', repetir: '', calle: '', depto: '', region: '', comuna: '', indicaciones: '' }

export function validarRegistro(f) {
  return {
    run: validarRun(f.run),
    fechaNacimiento: validarFechaNacimiento(f.fechaNacimiento),
    nombre: validarNombre(f.nombre),
    apellidos: validarApellidos(f.apellidos),
    email: validarEmail(f.email),
    password: validarPassword(f.password),
    repetir: validarRepetirPassword(f.repetir, f.password),
    calle: validarCalle(f.calle),
    region: validarSeleccion(f.region, 'la región'),
    comuna: validarSeleccion(f.comuna, 'la comuna')
  }
}

export default function CrearSesion() {
  const { registrar } = useSesion()
  const navegar = useNavigate()
  const [f, setF] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)

  const campo = (nombre) => ({ value: f[nombre], error: errores[nombre], onChange: (e) => setF({ ...f, [nombre]: e.target.value }) })

  const enviar = async (e) => {
    e.preventDefault()
    const nuevos = validarRegistro(f)
    setErrores(nuevos)
    setErrorServidor('')
    if (hayErrores(nuevos)) return
    setEnviando(true)
    try {
      await registrar({
        run: normalizarRun(f.run), nombre: f.nombre.trim(), apellidos: f.apellidos.trim(), email: f.email.trim(), password: f.password,
        region: f.region, comuna: f.comuna, direccion: `${f.calle}${f.depto ? ', depto ' + f.depto : ''}`
      })
      navegar('/', { replace: true })
    } catch (err) {
      setErrorServidor(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="container my-5 formulario-centrado ancho">
      <h1>Registro de nuevo usuario</h1>
      <p className="text-muted">Bienvenid@. Los campos con <span className="text-danger">*</span> son obligatorios.</p>
      {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}
      <form onSubmit={enviar} noValidate>
        <div className="row">
          <div className="col-md-6"><Campo id="run" etiqueta="RUN" obligatorio placeholder="ej: 11111111K" {...campo('run')} /></div>
          <div className="col-md-6"><Campo id="fechaNacimiento" type="date" etiqueta="Fecha de nacimiento" obligatorio {...campo('fechaNacimiento')} /></div>
          <div className="col-md-6"><Campo id="nombre" etiqueta="Nombre" obligatorio autoComplete="given-name" {...campo('nombre')} /></div>
          <div className="col-md-6"><Campo id="apellidos" etiqueta="Apellidos" obligatorio autoComplete="family-name" {...campo('apellidos')} /></div>
          <div className="col-12"><Campo id="email" type="email" etiqueta="Correo" obligatorio autoComplete="email" {...campo('email')} /></div>
          <div className="col-md-6"><Campo id="password" type="password" etiqueta="Contraseña (4 a 10 caracteres)" obligatorio autoComplete="new-password" {...campo('password')} /></div>
          <div className="col-md-6"><Campo id="repetir" type="password" etiqueta="Repetir contraseña" obligatorio autoComplete="new-password" {...campo('repetir')} /></div>
        </div>
        <h2 className="fs-4 mt-3">Dirección de entrega de los productos</h2>
        <div className="row">
          <div className="col-md-8"><Campo id="calle" etiqueta="Calle" obligatorio {...campo('calle')} /></div>
          <div className="col-md-4"><Campo id="depto" etiqueta="Departamento (opcional)" placeholder="Ej: 603" {...campo('depto')} /></div>
        </div>
        <SelectorZona region={f.region} comuna={f.comuna} errorRegion={errores.region} errorComuna={errores.comuna}
          onRegion={(v) => setF((x) => ({ ...x, region: v }))} onComuna={(v) => setF((x) => ({ ...x, comuna: v }))} />
        <Campo as="textarea" id="indicaciones" etiqueta="Indicaciones para la entrega (opcional)" rows="3"
          placeholder="Ej.: Entre calles, color del edificio, no tiene timbre." {...campo('indicaciones')} />
        <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Guardando...' : 'Guardar'}</button>
      </form>
    </div>
  )
}
