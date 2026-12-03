import { useEffect } from 'react'
import { useCarrito } from '../context/CarritoContext'

// Mensaje flotante (como el toast de la plantilla). Se cierra solo a los 3 segundos.
export default function Aviso() {
  const { aviso, cerrarAviso } = useCarrito()

  useEffect(() => {
    if (!aviso) return undefined
    const t = setTimeout(cerrarAviso, 3000)
    return () => clearTimeout(t)
  }, [aviso, cerrarAviso])

  if (!aviso) return null
  return (
    <div className={`alert alert-${aviso.tipo} aviso-flotante shadow`} role="status">
      {aviso.texto}
      <button type="button" className="btn-close ms-3" aria-label="Cerrar" onClick={cerrarAviso}></button>
    </div>
  )
}
