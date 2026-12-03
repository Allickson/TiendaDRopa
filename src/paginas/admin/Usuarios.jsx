import { Link } from 'react-router-dom'
import Estado from '../../componentes/Estado'
import { usuariosApi } from '../../api/servicios'
import { useCarrito } from '../../context/CarritoContext'
import { useCargar } from '../../utils/useCargar'

export default function Usuarios() {
  const { avisar } = useCarrito()
  const { datos, cargando, error, recargar } = useCargar(() => usuariosApi.listar(), [])
  const eliminar = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario ${u.email}?`)) return
    try { await usuariosApi.eliminar(u.id); avisar('success', 'Usuario eliminado'); recargar() } catch (e) { avisar('danger', e.message) }
  }
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0">Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn btn-primary"><i className="bi bi-plus-lg"></i> Nuevo usuario</Link>
      </div>
      <Estado cargando={cargando} error={error} onReintentar={recargar} />
      {datos && (
        <div className="table-responsive"><table className="table table-hover align-middle">
          <thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th></th></tr></thead>
          <tbody>{datos.map((u) => (
            <tr key={u.id}><td>{u.run}</td><td>{u.nombre} {u.apellidos}</td><td>{u.email}</td><td><span className="badge text-bg-primary">{u.rol}</span></td>
              <td className="text-nowrap"><Link className="btn btn-sm btn-outline-secondary me-1" to={`/admin/usuarios/${u.id}/editar`}>Editar</Link>
                <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(u)}>Eliminar</button></td></tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  )
}
