import { useState } from 'react'
import Campo from '../../componentes/Campo'
import Estado from '../../componentes/Estado'
import { categoriasApi } from '../../api/servicios'
import { useCarrito } from '../../context/CarritoContext'
import { useCargar } from '../../utils/useCargar'

// CRUD de categorías en una sola vista (solo ADMIN)
export default function Categorias() {
  const { avisar } = useCarrito()
  const { datos, cargando, error, recargar } = useCargar(() => categoriasApi.listar(), [])
  const [nombre, setNombre] = useState('')
  const [editandoId, setEditandoId] = useState(null)
  const [errorForm, setErrorForm] = useState('')

  const limpiar = () => { setNombre(''); setEditandoId(null); setErrorForm('') }

  const guardar = async (e) => {
    e.preventDefault()
    if (!nombre.trim()) { setErrorForm('El nombre es obligatorio'); return }
    try {
      if (editandoId) await categoriasApi.actualizar(editandoId, { nombre }); else await categoriasApi.crear({ nombre })
      avisar('success', editandoId ? 'Categoría actualizada' : 'Categoría creada')
      limpiar(); recargar()
    } catch (err) { setErrorForm(err.message) }
  }

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar la categoría ${c.nombre}?`)) return
    try { await categoriasApi.eliminar(c.id); avisar('success', 'Categoría eliminada'); recargar() } catch (err) { avisar('danger', err.message) }
  }

  return (
    <>
      <h1>Categorías</h1>
      <form onSubmit={guardar} noValidate className="row g-2 align-items-start mb-4">
        <div className="col-sm-6"><Campo id="nombreCategoria" etiqueta={editandoId ? 'Editar categoría' : 'Nueva categoría'} value={nombre} error={errorForm} onChange={(e) => setNombre(e.target.value)} /></div>
        <div className="col-sm-6 pt-sm-4 mt-sm-2">
          <button className="btn btn-primary me-2" type="submit">{editandoId ? 'Actualizar' : 'Agregar'}</button>
          {editandoId && <button className="btn btn-outline-secondary" type="button" onClick={limpiar}>Cancelar</button>}
        </div>
      </form>
      <Estado cargando={cargando} error={error} onReintentar={recargar} />
      {datos && (
        <table className="table align-middle"><thead><tr><th>ID</th><th>Nombre</th><th></th></tr></thead>
          <tbody>{datos.map((c) => (
            <tr key={c.id}><td>{c.id}</td><td>{c.nombre}</td><td className="text-end">
              <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => { setEditandoId(c.id); setNombre(c.nombre); setErrorForm('') }}>Editar</button>
              <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(c)}>Eliminar</button>
            </td></tr>
          ))}</tbody></table>
      )}
    </>
  )
}
