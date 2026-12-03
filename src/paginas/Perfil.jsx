import { useSesion } from '../context/SesionContext'

export default function Perfil() {
  const { usuario } = useSesion()
  return (
    <div className="container my-4 formulario-centrado">
      <h1>Mi perfil</h1>
      <div className="card"><div className="card-body">
        <dl className="row mb-0">
          <dt className="col-sm-4">Nombre</dt><dd className="col-sm-8">{usuario.nombre} {usuario.apellidos}</dd>
          <dt className="col-sm-4">RUN</dt><dd className="col-sm-8">{usuario.run}</dd>
          <dt className="col-sm-4">Correo</dt><dd className="col-sm-8">{usuario.email}</dd>
          <dt className="col-sm-4">Rol</dt><dd className="col-sm-8"><span className="badge text-bg-primary">{usuario.rol}</span></dd>
          <dt className="col-sm-4">Dirección</dt><dd className="col-sm-8">{[usuario.direccion, usuario.comuna, usuario.region].filter(Boolean).join(', ') || '—'}</dd>
        </dl>
      </div></div>
    </div>
  )
}
