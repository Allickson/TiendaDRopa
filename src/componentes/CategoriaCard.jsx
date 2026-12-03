import { Link } from 'react-router-dom'
import { urlImagen } from '../utils/formato'

// Tarjeta de categoría: foto (la del primer producto), nombre y cantidad de productos
export default function CategoriaCard({ categoria, cantidad, imagen }) {
  return (
    <Link to={`/categorias?id=${categoria.id}`} className="card card-producto h-100 text-center link-none">
      {imagen
        ? <img src={urlImagen(imagen)} className="card-img-top categoria-img" alt="" />
        : <div className="categoria-img categoria-img-vacia" aria-hidden="true" />}
      <div className="card-body py-2">
        <h3 className="h6 card-title mb-0">{categoria.nombre}</h3>
        <small className="text-muted">{cantidad} {cantidad === 1 ? 'producto' : 'productos'}</small>
      </div>
    </Link>
  )
}
