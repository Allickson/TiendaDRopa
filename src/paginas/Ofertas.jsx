import ListaProductos from '../componentes/ListaProductos'
import { productosApi } from '../api/servicios'
import { useCargar } from '../utils/useCargar'

export default function Ofertas() {
  const { datos, cargando, error, recargar } = useCargar(() => productosApi.listar(), [])
  const ofertas = (datos || []).filter((p) => p.precioOferta != null)
  return (
    <div className="container my-4">
      <h1 className="mb-3">Ofertas</h1>
      <ListaProductos cargando={cargando} error={error} productos={ofertas} onReintentar={recargar} vacio="Por ahora no hay productos en oferta." />
    </div>
  )
}
