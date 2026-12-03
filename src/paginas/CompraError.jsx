import { Link, useLocation } from 'react-router-dom'

export default function CompraError() {
  const { state } = useLocation()
  return (
    <div className="container py-4 text-center" style={{ maxWidth: '640px' }}>
      <h1 className="text-danger mb-3"><i className="bi bi-x-circle"></i> No pudimos completar tu compra</h1>
      <p>{(state && state.mensaje) || 'Ocurrió un problema al procesar el pago.'}</p>
      <p className="text-muted">No se realizó ningún cobro. Puede que no haya stock suficiente de alguna prenda; revisa tu carrito e inténtalo nuevamente.</p>
      <Link to="/carrito" className="btn btn-primary">Volver al carrito</Link>
    </div>
  )
}
