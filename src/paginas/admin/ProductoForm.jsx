import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Campo from '../../componentes/Campo'
import Estado from '../../componentes/Estado'
import { categoriasApi, productosApi } from '../../api/servicios'
import { useCarrito } from '../../context/CarritoContext'
import { useCargar } from '../../utils/useCargar'
import { hayErrores, validarNombre, validarPrecio, validarSeleccion, validarTallas } from '../../utils/validaciones'

const TALLAS_SUGERIDAS = ['XS', 'S', 'M', 'L', 'XL']
const VACIO = { nombre: '', descripcion: '', precio: '', precioOferta: '', imagen: '', categoriaId: '', tallas: [] }

export function validarProducto(f) {
  const e = {
    nombre: validarNombre(f.nombre), precio: validarPrecio(f.precio), tallas: validarTallas(f.tallas),
    categoriaId: validarSeleccion(f.categoriaId, 'una categoría'),
    precioOferta: f.precioOferta === '' ? '' : validarPrecio(f.precioOferta)
  }
  if (!e.precioOferta && f.precioOferta !== '' && Number(f.precioOferta) > Number(f.precio)) e.precioOferta = 'La oferta no puede ser mayor al precio'
  return e
}

export default function ProductoForm() {
  const { id } = useParams()
  const editando = !!id
  const navegar = useNavigate()
  const { avisar } = useCarrito()
  const categorias = useCargar(() => categoriasApi.listar(), [])
  const [f, setF] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')

  useEffect(() => {
    if (!editando) return
    productosApi.obtener(id).then((p) => setF({
      nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio, precioOferta: p.precioOferta ?? '', imagen: p.imagen || '', categoriaId: p.categoriaId,
      tallas: (p.tallas || []).map((t) => ({ talla: t.talla, stock: t.stock }))
    })).catch((e) => setErrorServidor(e.message))
  }, [id, editando])

  const campo = (n) => ({ value: f[n], error: errores[n], onChange: (e) => setF({ ...f, [n]: e.target.value }) })

  const cambiarTalla = (i, campoTalla, valor) => setF({ ...f, tallas: f.tallas.map((t, k) => (k === i ? { ...t, [campoTalla]: valor } : t)) })
  const agregarTalla = (nombre = '') => setF({ ...f, tallas: [...f.tallas, { talla: nombre, stock: 0 }] })
  const quitarTalla = (i) => setF({ ...f, tallas: f.tallas.filter((_, k) => k !== i) })
  const sugeridasLibres = TALLAS_SUGERIDAS.filter((n) => !f.tallas.some((t) => String(t.talla).trim().toUpperCase() === n))

  const guardar = async (e) => {
    e.preventDefault()
    const nuevos = validarProducto(f)
    setErrores(nuevos)
    if (hayErrores(nuevos)) return
    const cuerpo = {
      nombre: f.nombre.trim(), descripcion: f.descripcion, precio: Number(f.precio), imagen: f.imagen,
      tallas: f.tallas.map((t) => ({ talla: String(t.talla).trim().toUpperCase(), stock: Number(t.stock) })),
      precioOferta: f.precioOferta === '' ? null : Number(f.precioOferta), categoriaId: Number(f.categoriaId)
    }
    try {
      if (editando) await productosApi.actualizar(id, cuerpo); else await productosApi.crear(cuerpo)
      avisar('success', editando ? 'Producto actualizado' : 'Producto creado')
      navegar('/admin/productos')
    } catch (err) { setErrorServidor(err.message) }
  }

  return (
    <>
      <h1>{editando ? 'Editar producto' : 'Nuevo producto'}</h1>
      {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}
      <Estado cargando={categorias.cargando} error={categorias.error} />
      <form onSubmit={guardar} noValidate className="formulario-ancho">
        <Campo id="nombre" etiqueta="Nombre" obligatorio {...campo('nombre')} />
        <Campo as="textarea" id="descripcion" rows="3" etiqueta="Descripción" {...campo('descripcion')} />
        <div className="row">
          <div className="col-md-6"><Campo id="precio" type="number" min="0" etiqueta="Precio" obligatorio {...campo('precio')} /></div>
          <div className="col-md-6"><Campo id="precioOferta" type="number" min="0" etiqueta="Precio de oferta (opcional)" {...campo('precioOferta')} /></div>
        </div>
        <fieldset className="mb-3">
          <legend className="fs-6">Tallas y stock <span className="text-danger">*</span></legend>
          {f.tallas.map((t, i) => (
            <div className="row g-2 mb-2 align-items-center" key={i}>
              <div className="col-5 col-md-3"><input className="form-control" aria-label={`Talla ${i + 1}`} placeholder="Talla (M, 40...)" value={t.talla} onChange={(e) => cambiarTalla(i, 'talla', e.target.value)} /></div>
              <div className="col-5 col-md-3"><input className="form-control" type="number" min="0" aria-label={`Stock talla ${i + 1}`} placeholder="Stock" value={t.stock} onChange={(e) => cambiarTalla(i, 'stock', e.target.value)} /></div>
              <div className="col-2"><button type="button" className="btn btn-outline-danger btn-sm" aria-label={`Quitar talla ${i + 1}`} onClick={() => quitarTalla(i)}>Quitar</button></div>
            </div>
          ))}
          <div className="d-flex flex-wrap gap-2 align-items-center">
            {sugeridasLibres.map((n) => <button key={n} type="button" className="btn btn-outline-primary btn-sm" onClick={() => agregarTalla(n)}>+ {n}</button>)}
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => agregarTalla('')}>+ Otra talla</button>
          </div>
          {errores.tallas && <div className="text-danger small mt-1" role="alert">{errores.tallas}</div>}
        </fieldset>
        <Campo id="imagen" etiqueta="Imagen (nombre del archivo en /img)" placeholder="polera.png" {...campo('imagen')} />
        <Campo as="select" id="categoriaId" etiqueta="Categoría" obligatorio {...campo('categoriaId')}>
          <option value="">Seleccione una categoría</option>
          {(categorias.datos || []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Campo>
        <button type="submit" className="btn btn-primary me-2">Guardar</button>
        <Link to="/admin/productos" className="btn btn-outline-secondary">Cancelar</Link>
      </form>
    </>
  )
}
