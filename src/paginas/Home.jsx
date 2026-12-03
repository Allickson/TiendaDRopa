import { Link } from 'react-router-dom'
import CategoriaCard from '../componentes/CategoriaCard'
import ListaProductos from '../componentes/ListaProductos'
import { categoriasApi, productosApi } from '../api/servicios'
import { useCargar } from '../utils/useCargar'
import { resumenCategoria } from './Categorias'

export default function Home() {
  const productos = useCargar(() => productosApi.listar(), [])
  const categorias = useCargar(() => categoriasApi.listar(), [])
  const lista = productos.datos || []
  const ofertas = lista.filter((p) => p.precioOferta != null && p.precioOferta < p.precio)

  return (
    <div className="container py-4">
      <section className="hero-pinkie text-center py-4 mb-4">
        <img src="/img/logo.png" alt="Pinkie, tienda de ropa desde 2026" className="hero-logo rounded-circle" />
      </section>

      <section className="mb-5">
        <h2 className="text-center mb-3">Categorías</h2>
        <div className="row g-3 justify-content-center">
          {(categorias.datos || []).map((c) => {
            const { cantidad, imagen } = resumenCategoria(lista, c.id)
            return <div className="col-6 col-md-3" key={c.id}><CategoriaCard categoria={c} cantidad={cantidad} imagen={imagen} /></div>
          })}
        </div>
      </section>

      <section>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="mb-0">Ofertas de la semana</h2>
          <Link to="/productos" className="btn btn-outline-secondary btn-sm">Ver todo el catálogo</Link>
        </div>
        <ListaProductos cargando={productos.cargando} error={productos.error} productos={ofertas} onReintentar={productos.recargar} vacio="Por ahora no hay ofertas." />
      </section>
    </div>
  )
}
