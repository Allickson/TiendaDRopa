import ProductCard from './ProductCard'
import Estado from './Estado'

/** Grilla de productos con estado de carga/error. Reutilizada por Home, Ofertas, Categorías y Buscar. */
export default function ListaProductos({ cargando, error, productos, onReintentar, vacio = 'No hay productos para mostrar.' }) {
  if (cargando || error) return <Estado cargando={cargando} error={error} onReintentar={onReintentar} />
  if (!productos || productos.length === 0) return <p className="text-muted text-center my-4">{vacio}</p>
  return (
    <div className="row g-3">
      {productos.map((p) => (
        <div key={p.id} className="col-6 col-md-4 col-lg-3"><ProductCard producto={p} /></div>
      ))}
    </div>
  )
}
