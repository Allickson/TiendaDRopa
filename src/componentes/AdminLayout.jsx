import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { useSesion } from '../context/SesionContext'

// Opciones del menú lateral. "roles" define quién ve cada opción:
// el VENDEDOR solo ve Órdenes y Productos; el ADMIN ve todo.
export const OPCIONES_ADMIN = [
  { a: '/admin', texto: 'Dashboard', icono: 'bi-speedometer2', roles: ['ADMIN'], fin: true },
  { a: '/admin/ordenes', texto: 'Órdenes', icono: 'bi-receipt', roles: ['ADMIN', 'VENDEDOR'] },
  { a: '/admin/productos', texto: 'Productos', icono: 'bi-bag', roles: ['ADMIN', 'VENDEDOR'] },
  { a: '/admin/categorias', texto: 'Categorías', icono: 'bi-tags', roles: ['ADMIN'] },
  { a: '/admin/usuarios', texto: 'Usuarios', icono: 'bi-people', roles: ['ADMIN'] }
]

export function opcionesPara(rol) {
  return OPCIONES_ADMIN.filter((o) => o.roles.includes(rol))
}

export default function AdminLayout() {
  const { usuario, logout } = useSesion()
  const navegar = useNavigate()
  const opciones = opcionesPara(usuario.rol)
  return (
    <div className="container-fluid">
      <div className="row">
        <nav className="col-md-3 col-lg-2 admin-sidebar p-3 no-imprimir" aria-label="Menú de administración">
          <p className="fw-bold mb-3">Pinkie · {usuario.nombre}</p>
          <ul className="nav nav-pills flex-md-column flex-nowrap overflow-auto gap-1">
            {opciones.map((o) => (
              <li className="nav-item" key={o.a}>
                <NavLink end={o.fin} to={o.a} className="nav-link text-nowrap"><i className={`bi ${o.icono} me-2`} aria-hidden="true"></i>{o.texto}</NavLink>
              </li>
            ))}
          </ul>
          <hr />
          <div className="d-flex flex-md-column gap-2">
            <Link to="/" className="btn btn-dark btn-sm"><i className="bi bi-shop me-1"></i>Ir a la tienda</Link>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => { logout(); navegar('/') }}>
              <i className="bi bi-box-arrow-left me-1"></i>Cerrar sesión
            </button>
          </div>
        </nav>
        <section className="col-md-9 col-lg-10 py-4 px-md-4"><Outlet /></section>
      </div>
    </div>
  )
}
