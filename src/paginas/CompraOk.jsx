import { Link, useLocation } from 'react-router-dom'
import { formatearFecha, formatearPrecio } from '../utils/formato'

// Boleta de compra; "Imprimir boleta en PDF" usa el diálogo de impresión del navegador
export default function CompraOk() {
  const { state } = useLocation()
  const boleta = state && state.boleta
  return (
    <div className="container py-4" style={{ maxWidth: '800px' }}>
      <h1 className="text-center text-success mb-1"><i className="bi bi-check-circle"></i> ¡Compra realizada con éxito!</h1>
      <p className="text-center">Gracias por comprar en Pinkie.</p>
      {boleta ? (
        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <p><strong>N° de orden:</strong> {boleta.numeroOrden} · <strong>Fecha:</strong> {formatearFecha(boleta.fecha)}</p>
            <p><strong>Envío a:</strong> {boleta.direccionEnvio}, {boleta.comunaEnvio}, {boleta.regionEnvio}</p>
            <table className="table">
              <thead><tr><th>Producto</th><th>Talla</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>
              <tbody>
                {boleta.detalles.map((d) => (
                  <tr key={`${d.productoId}-${d.talla}`}><td>{d.producto}</td><td>{d.talla}</td><td>{d.cantidad}</td><td>{formatearPrecio(d.precioUnitario)}</td><td>{formatearPrecio(d.subtotal)}</td></tr>
                ))}
              </tbody>
              <tfoot><tr><th colSpan="4" className="text-end">Total pagado</th><th className="total-orden">{formatearPrecio(boleta.total)}</th></tr></tfoot>
            </table>
          </div>
        </div>
      ) : (
        <p className="text-center text-muted">Puedes revisar el detalle en “Mis compras”.</p>
      )}
      <div className="d-flex flex-wrap justify-content-center gap-2 no-imprimir">
        {boleta && <button className="btn btn-outline-primary" onClick={() => window.print()}>Imprimir boleta en PDF</button>}
        <Link to="/mis-compras" className="btn btn-outline-primary">Mis compras</Link>
        <Link to="/productos" className="btn btn-primary">Seguir comprando</Link>
      </div>
    </div>
  )
}
