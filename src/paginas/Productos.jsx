import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ListaProductos from '../componentes/ListaProductos'
import { categoriasApi, productosApi } from '../api/servicios'
import { useCargar } from '../utils/useCargar'

// Filtro puro (se prueba aparte): texto en nombre/descripcion + categoría
export function filtrarProductos(productos, { texto = '', categoriaId = '' }) {
  const t = texto.trim().toLowerCase()
  return (productos || []).filter((p) =>
    (!categoriaId || String(p.categoriaId) === String(categoriaId)) &&
    (!t || `${p.nombre} ${p.descripcion || ''}`.toLowerCase().includes(t)))
}

// Catálogo completo con buscador y filtro por categoría (estilo Pinkie)
export default function Productos() {
  const [params, setParams] = useSearchParams()
  const [texto, setTexto] = useState(params.get('q') || '')
  const [categoriaId, setCategoriaId] = useState(params.get('categoria') || '')
  const productos = useCargar(() => productosApi.listar(), [])
  const categorias = useCargar(() => categoriasApi.listar(), [])
  const visibles = filtrarProductos(productos.datos, { texto, categoriaId })

  const actualizar = (q, cat) => {
    const nuevos = {}
    if (q) nuevos.q = q
    if (cat) nuevos.categoria = cat
    setParams(nuevos, { replace: true })
  }

  return (
    <div className="container py-4">
      <h1 className="text-center mb-3">Catálogo</h1>
      <div className="row g-2 mb-4">
        <div className="col-12 col-md-8">
          <input className="form-control" type="search" placeholder="Buscar prenda..." aria-label="Buscar prenda" value={texto}
            onChange={(e) => { setTexto(e.target.value); actualizar(e.target.value, categoriaId) }} />
        </div>
        <div className="col-12 col-md-4">
          <select className="form-select" aria-label="Categoría" value={categoriaId}
            onChange={(e) => { setCategoriaId(e.target.value); actualizar(texto, e.target.value) }}>
            <option value="">Todas las categorías</option>
            {(categorias.datos || []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
      </div>
      {!productos.cargando && !productos.error && (
        <p className="text-muted small">{visibles.length} {visibles.length === 1 ? 'resultado' : 'resultados'}</p>
      )}
      <ListaProductos cargando={productos.cargando} error={productos.error} productos={visibles} onReintentar={productos.recargar}
        vacio="No encontramos prendas con ese filtro." />
    </div>
  )
}
