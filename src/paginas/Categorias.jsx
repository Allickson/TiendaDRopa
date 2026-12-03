import { Link, useSearchParams } from 'react-router-dom'
import CategoriaCard from '../componentes/CategoriaCard'
import ListaProductos from '../componentes/ListaProductos'
import { categoriasApi, productosApi } from '../api/servicios'
import { useCargar } from '../utils/useCargar'

// Cantidad de productos y foto de una categoría (la del primer producto)
export function resumenCategoria(productos, categoriaId) {
  const propios = (productos || []).filter((p) => p.categoriaId === categoriaId)
  return { cantidad: propios.length, imagen: propios.length ? propios[0].imagen : null }
}

// /categorias muestra todas; /categorias?id=N además lista sus productos
export default function Categorias() {
  const [params] = useSearchParams()
  const id = params.get('id')
  const categorias = useCargar(() => categoriasApi.listar(), [])
  const productos = useCargar(() => productosApi.listar(), [])
  const lista = productos.datos || []
  const cats = categorias.datos || []
  const actual = cats.find((c) => String(c.id) === id)
  const noExiste = id && !categorias.cargando && !actual

  return (
    <div className="container py-4">
      <h1 className="text-center mb-4">Categorías</h1>
      <div className="row g-3 justify-content-center mb-4">
        {cats.map((c) => {
          const { cantidad, imagen } = resumenCategoria(lista, c.id)
          return <div className="col-6 col-sm-4 col-md-3 col-lg-2" key={c.id}><CategoriaCard categoria={c} cantidad={cantidad} imagen={imagen} /></div>
        })}
      </div>

      {noExiste && (
        <div className="alert alert-warning text-center" role="alert">
          La categoría no existe. <Link to="/categorias">Ver todas</Link>
        </div>
      )}

      {actual && (
        <section>
          <h2 className="mb-3">{actual.nombre}</h2>
          <ListaProductos cargando={productos.cargando} error={productos.error}
            productos={lista.filter((p) => p.categoriaId === actual.id)} onReintentar={productos.recargar}
            vacio="Esta categoría todavía no tiene productos." />
        </section>
      )}
    </div>
  )
}
