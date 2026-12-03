import { Link } from 'react-router-dom'
import Estado from '../../componentes/Estado'
import { boletasApi } from '../../api/servicios'
import { useCargar } from '../../utils/useCargar'
import { formatearFecha, formatearPrecio } from '../../utils/formato'

export default function Ordenes() {
  const { datos, cargando, error, recargar } = useCargar(() => boletasApi.listar(), [])
  return (
    <>
      <h1>Órdenes</h1>
      <Estado cargando={cargando} error={error} onReintentar={recargar} />
      {datos && (
        <div className="table-responsive"><table className="table table-hover align-middle">
          <thead><tr><th>N° orden</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {datos.map((b) => (
              <tr key={b.id}>
                <td>{b.numeroOrden}</td><td>{formatearFecha(b.fecha)}</td><td>{b.clienteNombre}</td><td>{formatearPrecio(b.total)}</td>
                <td><span className="badge text-bg-secondary">{b.estado}</span></td>
                <td><Link className="btn btn-sm btn-outline-primary" to={`/admin/ordenes/${b.id}`}>Ver detalle</Link></td>
              </tr>
            ))}
            {datos.length === 0 && <tr><td colSpan="6" className="text-center text-muted">Aún no hay órdenes.</td></tr>}
          </tbody>
        </table></div>
      )}
    </>
  )
}
