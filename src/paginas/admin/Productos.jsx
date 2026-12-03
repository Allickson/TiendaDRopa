import { Link } from 'react-router-dom'
import Estado from '../../componentes/Estado'
import { productosApi } from '../../api/servicios'
import { useSesion } from '../../context/SesionContext'
import { useCarrito } from '../../context/CarritoContext'
import { useCargar } from '../../utils/useCargar'
import { formatearPrecio, urlImagen } from '../../utils/formato'

export default function Productos() {
  const { tieneRol } = useSesion()
  const { avisar } = useCarrito()
  const { datos, cargando, error, recargar } = useCargar(() => productosApi.listar(), [])
  const esAdmin = tieneRol('ADMIN')

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar el producto ${p.nombre}?`)) return
    try { await productosApi.eliminar(p.id); avisar('success', 'Producto eliminado'); recargar() } catch (e) { avisar('danger', e.message) }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0">Productos</h1>
        {esAdmin && <Link to="/admin/productos/nuevo" className="btn btn-primary"><i className="bi bi-plus-lg"></i> Nuevo producto</Link>}
      </div>
      <Estado cargando={cargando} error={error} onReintentar={recargar} />
      {datos && (
        <div className="table-responsive"><table className="table table-hover align-middle">
          <thead><tr><th>Imagen</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Oferta</th><th>Tallas (stock)</th><th></th></tr></thead>
          <tbody>
            {datos.map((p) => (
              <tr key={p.id}>
                <td><img src={urlImagen(p.imagen)} alt={p.nombre} className="miniatura" /></td><td>{p.nombre}</td><td>{p.categoriaNombre}</td>
                <td>{formatearPrecio(p.precio)}</td><td>{p.precioOferta != null ? formatearPrecio(p.precioOferta) : '—'}</td><td>{(p.tallas || []).map((t) => `${t.talla}: ${t.stock}`).join(' · ')} <span className="text-muted">(total {p.stock})</span></td>
                <td className="text-nowrap">
                  <Link className="btn btn-sm btn-outline-primary me-1" to={`/admin/productos/${p.id}`}>Ver</Link>
                  {esAdmin && <Link className="btn btn-sm btn-outline-secondary me-1" to={`/admin/productos/${p.id}/editar`}>Editar</Link>}
                  {esAdmin && <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p)}>Eliminar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}
