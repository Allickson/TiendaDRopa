import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { agregarItem, cambiarCantidad, cantidadTotal, eliminarItem, totalCarrito } from '../utils/carrito'
import { guardar, leer } from '../utils/almacenamiento'

const CarritoContext = createContext(null)
const CLAVE = 'tienda_carrito'

export function CarritoProvider({ children }) {
  const [carrito, setCarrito] = useState(() => {
    const guardado = leer(CLAVE, [])
    // descarta items viejos sin talla (carritos guardados antes de existir las tallas)
    return Array.isArray(guardado) ? guardado.filter((i) => i && i.talla) : []
  })
  const [aviso, setAviso] = useState(null)

  useEffect(() => guardar(CLAVE, carrito), [carrito])

  const avisar = useCallback((tipo, texto) => setAviso({ tipo, texto, id: Date.now() }), [])
  const cerrarAviso = useCallback(() => setAviso(null), [])

  const agregar = useCallback((producto, talla, cantidad = 1) => {
    const r = agregarItem(carrito, producto, talla, cantidad)
    if (r.error) avisar('warning', r.error)
    else {
      setCarrito(r.carrito)
      avisar('success', `${producto.nombre} (talla ${talla}) agregado al carrito`)
    }
    return !r.error
  }, [carrito, avisar])

  const cambiar = useCallback((id, talla, cantidad) => {
    const r = cambiarCantidad(carrito, id, talla, cantidad)
    if (r.error) avisar('warning', r.error)
    else setCarrito(r.carrito)
  }, [carrito, avisar])

  const quitar = useCallback((id, talla) => setCarrito((c) => eliminarItem(c, id, talla)), [])
  const vaciar = useCallback(() => setCarrito([]), [])

  const valor = useMemo(
    () => ({ carrito, total: totalCarrito(carrito), cantidad: cantidadTotal(carrito), aviso, avisar, cerrarAviso, agregar, cambiar, quitar, vaciar }),
    [carrito, aviso, avisar, cerrarAviso, agregar, cambiar, quitar, vaciar]
  )
  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
}

export function useCarrito() {
  const ctx = useContext(CarritoContext)
  if (!ctx) throw new Error('useCarrito debe usarse dentro de <CarritoProvider>')
  return ctx
}
