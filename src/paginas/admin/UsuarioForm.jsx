import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Campo from '../../componentes/Campo'
import { usuariosApi } from '../../api/servicios'
import { useCarrito } from '../../context/CarritoContext'
import { hayErrores, validarApellidos, validarEmail, validarNombre, validarPassword, validarRun } from '../../utils/validaciones'

const VACIO = { run: '', nombre: '', apellidos: '', email: '', password: '', rol: 'CLIENTE' }

export function validarUsuario(f, editando) {
  return {
    run: validarRun(f.run), nombre: validarNombre(f.nombre), apellidos: validarApellidos(f.apellidos), email: validarEmail(f.email),
    // al editar, la contraseña vacía significa "no cambiar"
    password: editando && !f.password ? '' : validarPassword(f.password)
  }
}

export default function UsuarioForm() {
  const { id } = useParams()
  const editando = !!id
  const navegar = useNavigate()
  const { avisar } = useCarrito()
  const [f, setF] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')

  useEffect(() => {
    if (!editando) return
    usuariosApi.obtener(id).then((u) => setF({ run: u.run, nombre: u.nombre, apellidos: u.apellidos, email: u.email, password: '', rol: u.rol }))
      .catch((e) => setErrorServidor(e.message))
  }, [id, editando])

  const campo = (n) => ({ value: f[n], error: errores[n], onChange: (e) => setF({ ...f, [n]: e.target.value }) })

  const guardar = async (e) => {
    e.preventDefault()
    const nuevos = validarUsuario(f, editando)
    setErrores(nuevos)
    if (hayErrores(nuevos)) return
    try {
      if (editando) await usuariosApi.actualizar(id, f); else await usuariosApi.crear(f)
      avisar('success', editando ? 'Usuario actualizado' : 'Usuario creado')
      navegar('/admin/usuarios')
    } catch (err) { setErrorServidor(err.message) }
  }

  return (
    <>
      <h1>{editando ? 'Editar usuario' : 'Nuevo usuario'}</h1>
      {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}
      <form onSubmit={guardar} noValidate className="formulario-ancho">
        <Campo id="run" etiqueta="RUN" obligatorio placeholder="ej: 11111111K" {...campo('run')} />
        <div className="row">
          <div className="col-md-6"><Campo id="nombre" etiqueta="Nombre" obligatorio {...campo('nombre')} /></div>
          <div className="col-md-6"><Campo id="apellidos" etiqueta="Apellidos" obligatorio {...campo('apellidos')} /></div>
        </div>
        <Campo id="email" type="email" etiqueta="Correo" obligatorio {...campo('email')} />
        <Campo id="password" type="password" etiqueta={editando ? 'Contraseña (vacía = no cambiar)' : 'Contraseña'} obligatorio={!editando} autoComplete="new-password" {...campo('password')} />
        <Campo as="select" id="rol" etiqueta="Rol" obligatorio {...campo('rol')}>
          <option value="CLIENTE">Cliente</option><option value="VENDEDOR">Vendedor</option><option value="ADMIN">Administrador</option>
        </Campo>
        <button type="submit" className="btn btn-primary me-2">Guardar</button>
        <Link to="/admin/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
      </form>
    </>
  )
}
