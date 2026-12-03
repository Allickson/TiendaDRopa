import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Estado from '../../componentes/Estado'
import { boletasApi } from '../../api/servicios'
import { useSesion } from '../../context/SesionContext'
import { useCarrito } from '../../context/CarritoContext'
import { useCargar } from '../../utils/useCargar'
import { formatearFecha, formatearPrecio } from '../../utils/formato'

const ESTADOS = ['PAGADA', 'ENVIADA', 'ENTREGADA', 'ANULADA']

export default function OrdenDetalle() {
  const { id } = useParams()
  const { tieneRol } = useSesion()
  const { avisar } = useCarrito()
  const { datos: b, cargando, error, recargar } = useCargar(() => boletasApi.obtener(id), [id])
  const [estado, setEstado] = useState('')

  if (cargando || error) return <Estado cargando={cargando} error={error} onReintentar={recargar} />
  const esAdmin = tieneRol('ADMIN')
  const actual = estado || b.estado

  const guardar = async () => {
    try {
      await boletasApi.cambiarEstado(b.id, actual)
      avisar('success', 'Estado actualizado')
      recargar()
    } catch (e) { avisar('danger', e.message) }
  }

  return (
    <>
      <Link to="/admin/ordenes" className="btn btn-outline-secondary btn-sm mb-3"><i className="bi bi-arrow-left"></i> Volver a órdenes</Link>
      <h1>Orden {b.numeroOrden}</h1>
      <p><strong>Fecha:</strong> {formatearFecha(b.fecha)}<br /><strong>Cliente:</strong> {b.clienteNombre} ({b.clienteEmail})<br />
        <strong>Envío:</strong> {b.direccionEnvio}, {b.comunaEnvio}, {b.regionEnvio}</p>
      <div className="table-responsive"><table className="table">
        <thead><tr><th>Producto</th><th>Talla</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>
        <tbody>{b.detalles.map((d) => <tr key={`${d.productoId}-${d.talla}`}><td>{d.producto}</td><td>{d.talla}</td><td>{d.cantidad}</td><td>{formatearPrecio(d.precioUnitario)}</td><td>{formatearPrecio(d.subtotal)}</td></tr>)}</tbody>
        <tfoot><tr><th colSpan="4" className="text-end">Total</th><th>{formatearPrecio(b.total)}</th></tr></tfoot>
      </table></div>
      <div className="d-flex align-items-center gap-2">
        <label htmlFor="estado" className="form-label mb-0">Estado</label>
        {esAdmin ? (
          <>
            <select id="estado" className="form-select estado-select" value={actual} onChange={(e) => setEstado(e.target.value)}>
              {ESTADOS.map((e) => <option key={e}>{e}</option>)}
            </select>
            <button className="btn btn-primary" onClick={guardar}>Guardar estado</button>
          </>
        ) : <span className="badge text-bg-secondary">{b.estado}</span>}
      </div>
    </>
  )
}
