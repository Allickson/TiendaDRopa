// Muestra "cargando" o el error de una carga; si no hay ninguno, no dibuja nada.
export default function Estado({ cargando, error, onReintentar }) {
  if (cargando) return <div className="text-center my-4"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Cargando...</span></div></div>
  if (error) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
        <span>{error}</span>
        {onReintentar && <button className="btn btn-sm btn-outline-danger" onClick={onReintentar}>Reintentar</button>}
      </div>
    )
  }
  return null
}
