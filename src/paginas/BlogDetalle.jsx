import { Link, useParams } from 'react-router-dom'
import { entradas } from '../data/blog'
import { formatearFechaCorta } from '../utils/formato'

export default function BlogDetalle() {
  const { id } = useParams()
  const entrada = entradas.find((e) => e.id === Number(id))

  if (!entrada) {
    return (
      <div className="container py-4 text-center">
        <h1>Artículo no encontrado</h1>
        <Link to="/blog" className="btn btn-primary">Volver al blog</Link>
      </div>
    )
  }

  return (
    <article className="container py-4" style={{ maxWidth: '760px' }}>
      <Link to="/blog" className="small">‹ Volver al blog</Link>
      <h1 className="mt-2">{entrada.titulo}</h1>
      <p className="text-muted">{formatearFechaCorta(entrada.fecha)}</p>
      <img src={entrada.imagen} alt="" className="img-fluid rounded mb-3 blog-img-detalle" />
      {entrada.contenido.map((parrafo, i) => <p key={i}>{parrafo}</p>)}
    </article>
  )
}
