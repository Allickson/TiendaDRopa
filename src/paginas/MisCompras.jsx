import Estado from '../componentes/Estado'
import { boletasApi } from '../api/servicios'
import { useCargar } from '../utils/useCargar'
import { formatearFecha, formatearPrecio } from '../utils/formato'

export default function MisCompras() {
  const { datos, cargando, error, recargar } = useCargar(() => boletasApi.misCompras(), [])
  return (
    <div className="container my-4">
      <h1 className="mb-3">Mis compras</h1>
      <Estado cargando={cargando} error={error} onReintentar={recargar} />
      {datos && datos.length === 0 && <p className="text-muted">Aún no has realizado compras.</p>}
      <div className="accordion" id="compras">
        {(datos || []).map((b) => (
          <details className="card mb-2" key={b.id}>
            <summary className="card-header d-flex justify-content-between">
              <span><strong>{b.numeroOrden}</strong> · {formatearFecha(b.fecha)}</span>
              <span><span className="badge text-bg-secondary me-2">{b.estado}</span><strong>{formatearPrecio(b.total)}</strong></span>
            </summary>
            <div className="card-body">
              <ul className="mb-0">{b.detalles.map((d) => <li key={`${d.productoId}-${d.talla}`}>{d.cantidad} × {d.producto} (talla {d.talla}) — {formatearPrecio(d.subtotal)}</li>)}</ul>
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
