import { useCallback, useEffect, useState } from 'react'

// Hook para cargar datos del backend: devuelve { datos, cargando, error, recargar }
export function useCargar(funcion, dependencias = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: '' })

  const cargar = useCallback(() => {
    let cancelado = false
    setEstado((e) => ({ ...e, cargando: true, error: '' }))
    funcion()
      .then((datos) => !cancelado && setEstado({ datos, cargando: false, error: '' }))
      .catch((e) => !cancelado && setEstado({ datos: null, cargando: false, error: e.message || 'Error al cargar' }))
    return () => {
      cancelado = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencias)

  useEffect(() => cargar(), [cargar])
  return { ...estado, recargar: cargar }
}
