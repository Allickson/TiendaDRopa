import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'
import { formatearPrecio, urlImagen } from '../utils/formato'

export default function Carrito() {
  const { carrito, total, cambiar, quitar, vaciar } = useCarrito()
  const [porEliminar, setPorEliminar] = useState(null)
  const navegar = useNavigate()

  if (carrito.length === 0) {
    return (
      <div className="container py-4 text-center">
        <h1 className="mb-3">Tu carrito</h1>
        <p>Tu carrito está vacío.</p>
        <Link to="/productos" className="btn btn-primary">Ver catálogo</Link>
      </div>
    )
  }

  const confirmar = () => { quitar(porEliminar.id, porEliminar.talla); setPorEliminar(null) }

  return (
    <div className="container py-4">
      <h1 className="mb-4">Tu carrito</h1>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead><tr><th>Imagen</th><th>Producto</th><th>Talla</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead>
          <tbody>
            {carrito.map((i) => {
              const enMaximo = typeof i.stock === 'number' && i.cantidad >= i.stock
              return (
                <tr key={`${i.id}-${i.talla}`}>
                  <td><img src={urlImagen(i.imagen)} alt={i.nombre} className="miniatura" /></td>
                  <td>{i.nombre}</td>
                  <td>{i.talla}</td>
                  <td>{formatearPrecio(i.precio)}</td>
                  <td className="text-nowrap">
                    <button className="btn btn-outline-secondary btn-sm" aria-label={`Quitar una unidad de ${i.nombre} talla ${i.talla}`}
                      disabled={i.cantidad <= 1} onClick={() => cambiar(i.id, i.talla, i.cantidad - 1)}>-</button>
                    <span className="mx-2">{i.cantidad}</span>
                    <button className="btn btn-outline-secondary btn-sm" aria-label={`Agregar una unidad de ${i.nombre} talla ${i.talla}`}
                      disabled={enMaximo} onClick={() => cambiar(i.id, i.talla, i.cantidad + 1)}>+</button>
                    {enMaximo && <small className="d-block text-muted">Máximo disponible</small>}
                  </td>
                  <td>{formatearPrecio(i.precio * i.cantidad)}</td>
                  <td><button className="btn btn-outline-danger btn-sm" onClick={() => setPorEliminar(i)}>Eliminar</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="d-flex flex-wrap justify-content-end align-items-center gap-3">
        <h2 className="h4 mb-0">Total: {formatearPrecio(total)}</h2>
        <button className="btn btn-outline-secondary" onClick={vaciar}>Vaciar carrito</button>
        <button className="btn btn-primary" onClick={() => navegar('/comprar')}>Comprar ahora</button>
      </div>

      {porEliminar && (
        <>
          <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="tituloModal">
            <div className="modal-dialog modal-dialog-centered"><div className="modal-content">
              <div className="modal-header"><h5 className="modal-title" id="tituloModal">Confirmar eliminación</h5>
                <button type="button" className="btn-close" aria-label="Cerrar" onClick={() => setPorEliminar(null)}></button></div>
              <div className="modal-body">¿Estás seguro de que deseas eliminar <strong>{porEliminar.nombre}</strong> (talla {porEliminar.talla}) del carrito?</div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setPorEliminar(null)}>Cancelar</button>
                <button className="btn btn-danger" onClick={confirmar}>Eliminar</button>
              </div>
            </div></div>
          </div>
          <div className="modal-backdrop show"></div>
        </>
      )}
    </div>
  )
}
