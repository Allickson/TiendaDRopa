import { Link, useParams } from 'react-router-dom'
import Estado from '../../componentes/Estado'
import { productosApi } from '../../api/servicios'
import { useCargar } from '../../utils/useCargar'
import { formatearPrecio, urlImagen } from '../../utils/formato'

// Detalle de solo lectura (lo ven ADMIN y VENDEDOR)
export default function ProductoDetalleAdmin() {
  const { id } = useParams()
  const { datos: p, cargando, error, recargar } = useCargar(() => productosApi.obtener(id), [id])
  if (cargando || error) return <Estado cargando={cargando} error={error} onReintentar={recargar} />
  return (
    <>
      <Link to="/admin/productos" className="btn btn-outline-secondary btn-sm mb-3"><i className="bi bi-arrow-left"></i> Volver a productos</Link>
      <h1>{p.nombre}</h1>
      <div className="row g-4">
        <div className="col-md-4"><img src={urlImagen(p.imagen)} alt={p.nombre} className="img-fluid rounded" /></div>
        <div className="col-md-8"><dl className="row">
          <dt className="col-sm-3">Descripción</dt><dd className="col-sm-9">{p.descripcion}</dd>
          <dt className="col-sm-3">Categoría</dt><dd className="col-sm-9">{p.categoriaNombre}</dd>
          <dt className="col-sm-3">Precio</dt><dd className="col-sm-9">{formatearPrecio(p.precio)}</dd>
          <dt className="col-sm-3">Precio oferta</dt><dd className="col-sm-9">{p.precioOferta != null ? formatearPrecio(p.precioOferta) : 'Sin oferta'}</dd>
          <dt className="col-sm-3">Stock total</dt><dd className="col-sm-9">{p.stock}</dd>
          <dt className="col-sm-3">Tallas</dt><dd className="col-sm-9">{(p.tallas || []).map((t) => <span key={t.talla} className="talla-chip me-1">{t.talla}: {t.stock}</span>)}</dd>
        </dl></div>
      </div>
    </>
  )
}
