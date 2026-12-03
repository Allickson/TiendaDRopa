import { Link } from 'react-router-dom'
import { formatearPrecio, urlImagen } from '../utils/formato'

/** Tarjeta de producto (estilo Pinkie): muestra las tallas y lleva al detalle para elegir una. */
export default function ProductCard({ producto }) {
  const enOferta = producto.precioOferta != null && producto.precioOferta < producto.precio
  const agotado = producto.stock <= 0
  return (
    <div className="card card-producto h-100 text-center">
      {enOferta && <span className="badge text-bg-danger position-absolute top-0 start-0 m-2">Oferta</span>}
      <img src={urlImagen(producto.imagen)} className="card-img-top" alt={producto.nombre} />
      <div className="card-body d-flex flex-column">
        <h3 className="h5 card-title">{producto.nombre}</h3>
        {enOferta && <p className="precio-descuento text-decoration-line-through mb-0">{formatearPrecio(producto.precio)}</p>}
        <p className="precio-nuevo mb-2">{formatearPrecio(enOferta ? producto.precioOferta : producto.precio)}</p>
        <p className="tallas-lista mb-3" aria-label="Tallas">
          {(producto.tallas || []).map((t) => (
            <span key={t.talla} className={`talla-chip${t.stock <= 0 ? ' agotada' : ''}`}>{t.talla}</span>
          ))}
        </p>
        <div className="mt-auto">
          <Link to={`/producto/${producto.id}`} className={`btn ${agotado ? 'btn-outline-secondary' : 'btn-primary'}`}>
            {agotado ? 'Agotado' : 'Elegir talla'}
          </Link>
        </div>
      </div>
    </div>
  )
}
