import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Campo from '../componentes/Campo'
import SelectorZona from '../componentes/SelectorZona'
import { boletasApi } from '../api/servicios'
import { useCarrito } from '../context/CarritoContext'
import { useSesion } from '../context/SesionContext'
import { aItemsBoleta } from '../utils/carrito'
import { formatearPrecio, urlImagen } from '../utils/formato'
import { hayErrores, validarCalle, validarSeleccion } from '../utils/validaciones'

export default function Comprar() {
  const { carrito, total, vaciar } = useCarrito()
  const { usuario } = useSesion()
  const navegar = useNavigate()
  const [form, setForm] = useState({ calle: usuario.direccion || '', depto: '', region: usuario.region || '', comuna: usuario.comuna || '', indicaciones: '' })
  const [errores, setErrores] = useState({})
  const [pagando, setPagando] = useState(false)

  if (carrito.length === 0) {
    return (
      <div className="container py-4 text-center">
        <p className="text-muted">No hay productos para pagar.</p>
        <Link to="/productos" className="btn btn-primary">Ver catálogo</Link>
      </div>
    )
  }

  const cambiar = (campo) => (valor) => setForm((f) => ({ ...f, [campo]: valor }))

  const pagar = async (e) => {
    e.preventDefault()
    const nuevos = {
      calle: validarCalle(form.calle),
      region: validarSeleccion(form.region, 'la región'),
      comuna: validarSeleccion(form.comuna, 'la comuna')
    }
    setErrores(nuevos)
    if (hayErrores(nuevos)) return

    setPagando(true)
    try {
      const boleta = await boletasApi.crear({
        items: aItemsBoleta(carrito),
        direccion: `${form.calle}${form.depto ? ', depto ' + form.depto : ''}`,
        region: form.region,
        comuna: form.comuna
      })
      vaciar()
      navegar('/compra-ok', { state: { boleta } })
    } catch (err) {
      navegar('/compra-error', { state: { mensaje: err.message } })
    } finally {
      setPagando(false)
    }
  }

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      <h1 className="mb-1">Carrito de compra</h1>
      <p className="text-muted">Completa la siguiente información</p>
      <div className="card shadow-sm"><div className="card-body">
      <div className="table-responsive mb-3">
        <table className="table align-middle">
          <thead><tr><th>Imagen</th><th>Nombre</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th></tr></thead>
          <tbody>
            {carrito.map((i) => (
              <tr key={i.id}>
                <td><img src={urlImagen(i.imagen)} alt={i.nombre} className="miniatura" /></td>
                <td>{i.nombre}</td><td>{formatearPrecio(i.precio)}</td><td>{i.cantidad}</td><td>{formatearPrecio(i.precio * i.cantidad)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fs-5"><span className="badge text-bg-primary">Total a pagar</span> <strong className="precio-nuevo">{formatearPrecio(total)}</strong></p>

      <form onSubmit={pagar} noValidate>
        <h2 className="fs-4 mt-4">Información del cliente</h2>
        <div className="row">
          <div className="col-md-4"><Campo id="nombre" etiqueta="Nombre" value={usuario.nombre} readOnly /></div>
          <div className="col-md-4"><Campo id="apellidos" etiqueta="Apellidos" value={usuario.apellidos} readOnly /></div>
          <div className="col-md-4"><Campo id="correo" etiqueta="Correo" value={usuario.email} readOnly /></div>
        </div>
        <h2 className="fs-4 mt-3">Dirección de entrega de los productos</h2>
        <p className="text-muted">Ingresa la dirección de forma detallada</p>
        <div className="row">
          <div className="col-md-8"><Campo id="calle" etiqueta="Calle" obligatorio value={form.calle} error={errores.calle} autoComplete="street-address" onChange={(e) => cambiar('calle')(e.target.value)} /></div>
          <div className="col-md-4"><Campo id="depto" etiqueta="Departamento (opcional)" placeholder="Ej: 603" value={form.depto} onChange={(e) => cambiar('depto')(e.target.value)} /></div>
        </div>
        <SelectorZona region={form.region} comuna={form.comuna} onRegion={cambiar('region')} onComuna={cambiar('comuna')} errorRegion={errores.region} errorComuna={errores.comuna} />
        <Campo as="textarea" id="indicaciones" etiqueta="Indicaciones para la entrega (opcional)" rows="3"
          placeholder="Ej.: Entre calles, color del edificio, no tiene timbre." value={form.indicaciones} onChange={(e) => cambiar('indicaciones')(e.target.value)} />
        <button type="submit" className="btn btn-primary btn-lg" disabled={pagando}>
          {pagando ? 'Procesando pago...' : `Pagar ahora ${formatearPrecio(total)}`}
        </button>
      </form>
      </div></div>
    </div>
  )
}
