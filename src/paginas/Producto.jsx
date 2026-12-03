import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Estado from '../componentes/Estado'
import { productosApi } from '../api/servicios'
import { useCargar } from '../utils/useCargar'
import { useCarrito } from '../context/CarritoContext'
import { formatearPrecio, urlImagen } from '../utils/formato'

export default function Producto() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { agregar } = useCarrito()
  const [cantidad, setCantidad] = useState(1)
  const [talla, setTalla] = useState('')
  const [errorTalla, setErrorTalla] = useState('')
  const { datos: p, cargando, error, recargar } = useCargar(() => productosApi.obtener(id), [id])

  if (cargando || error) return <div className="container my-4"><Estado cargando={cargando} error={error} onReintentar={recargar} /></div>

  const enOferta = p.precioOferta != null && p.precioOferta < p.precio
  const tallaElegida = (p.tallas || []).find((t) => t.talla === talla)
  const maximo = tallaElegida ? tallaElegida.stock : 1
  const elegir = (t) => { setTalla(t); setErrorTalla(''); setCantidad(1) }
  const agregarAlCarrito = () => {
    if (!talla) { setErrorTalla('Elige una talla'); return }
    agregar(p, talla, Number(cantidad))
  }
  return (
    <div className="container my-4">
      <button className="btn btn-outline-secondary mb-3" onClick={() => navegar(-1)}><i className="bi bi-arrow-left"></i> Volver</button>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item"><Link to={`/categorias?id=${p.categoriaId}`}>{p.categoriaNombre}</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{p.nombre}</li>
        </ol>
      </nav>
      <div className="row g-4">
        <div className="col-md-6 text-center"><img src={urlImagen(p.imagen)} alt={p.nombre} className="img-fluid rounded detalle-img" /></div>
        <div className="col-md-6">
          <h1>{p.nombre}</h1>
          <p className="fs-4">
            {enOferta && <span className="precio-descuento text-decoration-line-through me-3">{formatearPrecio(p.precio)}</span>}
            <strong className="precio-nuevo">{formatearPrecio(enOferta ? p.precioOferta : p.precio)}</strong>
          </p>
          <p>{p.descripcion}</p>
          <ul>
            <li><strong>Categoría:</strong> {p.categoriaNombre}</li>
            <li><strong>Disponibilidad:</strong> {p.stock > 0 ? `${p.stock} unidades en total` : 'Agotado'}</li>
            <li><strong>Despacho:</strong> a todo Chile</li>
          </ul>
          <p className="mb-1"><strong>Talla</strong></p>
          <div className="selector-tallas mb-1" role="group" aria-label="Talla">
            {(p.tallas || []).map((t) => (
              <button key={t.talla} type="button" disabled={t.stock <= 0} aria-pressed={talla === t.talla}
                className={`btn ${talla === t.talla ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => elegir(t.talla)}>
                {t.talla}
              </button>
            ))}
          </div>
          {errorTalla && <p className="text-danger small mb-2" role="alert">{errorTalla}</p>}
          {tallaElegida && <p className="text-muted small mb-2">{tallaElegida.stock} unidades en talla {tallaElegida.talla}</p>}
          <div className="d-flex align-items-center gap-3 mt-3">
            <label htmlFor="cantidad" className="form-label mb-0">Cantidad</label>
            <input id="cantidad" type="number" min="1" max={maximo} value={cantidad} onChange={(e) => setCantidad(e.target.value)} className="form-control cantidad-input" />
            <button className="btn btn-primary" disabled={p.stock <= 0} onClick={agregarAlCarrito}><i className="bi bi-cart-plus"></i> Agregar al carrito</button>
          </div>
        </div>
      </div>
    </div>
  )
}
