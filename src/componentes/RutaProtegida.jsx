import { Navigate, useLocation } from 'react-router-dom'
import { useSesion } from '../context/SesionContext'

/**
 * Restringe una página:
 *  - sin sesión -> manda al login (y recuerda a dónde quería ir)
 *  - con sesión pero sin el rol pedido -> muestra "sin permiso"
 * Uso: <RutaProtegida roles={['ADMIN']}><Pagina /></RutaProtegida>
 */
export default function RutaProtegida({ roles, children }) {
  const { autenticado, usuario } = useSesion()
  const ubicacion = useLocation()

  if (!autenticado) return <Navigate to="/iniciar-sesion" replace state={{ desde: ubicacion.pathname }} />
  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div className="container my-5 text-center" role="alert">
        <h2>Acceso denegado</h2>
        <p className="text-muted">Tu rol ({usuario.rol}) no tiene permiso para ver esta página.</p>
        <a href="/" className="btn btn-primary">Volver a la tienda</a>
      </div>
    )
  }
  return children
}
