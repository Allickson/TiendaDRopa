// Lógica pura del carrito (sin React ni localStorage) para poder probarla fácil.
// Un item es: { id, talla, nombre, precio, imagen, stock, cantidad }
// "stock" es el de la talla elegida. Un mismo producto en dos tallas son dos items distintos.

export const stockDeTalla = (producto, talla) => {
  const t = (producto.tallas || []).find((x) => x.talla === talla)
  return t ? t.stock : 0
}

const esItem = (id, talla) => (i) => i.id === id && i.talla === talla

export function agregarItem(carrito, producto, talla, cantidad = 1) {
  if (!talla) return { carrito, error: 'Elige una talla' }
  const stock = stockDeTalla(producto, talla)
  const precio = producto.precioOferta ?? producto.precio
  const existente = carrito.find(esItem(producto.id, talla))
  const actual = existente ? existente.cantidad : 0
  if (actual + cantidad > stock) {
    return { carrito, error: `Solo quedan ${stock} unidades de ${producto.nombre} talla ${talla}` }
  }
  if (existente) {
    return { carrito: carrito.map((i) => (esItem(producto.id, talla)(i) ? { ...i, cantidad: i.cantidad + cantidad, stock } : i)), error: '' }
  }
  const nuevo = { id: producto.id, talla, nombre: producto.nombre, precio, imagen: producto.imagen, stock, cantidad }
  return { carrito: [...carrito, nuevo], error: '' }
}

export function cambiarCantidad(carrito, id, talla, cantidad) {
  const item = carrito.find(esItem(id, talla))
  if (!item) return { carrito, error: '' }
  if (cantidad < 1) return { carrito, error: 'La cantidad mínima es 1' }
  if (cantidad > item.stock) return { carrito, error: `Solo quedan ${item.stock} unidades de ${item.nombre} talla ${talla}` }
  return { carrito: carrito.map((i) => (esItem(id, talla)(i) ? { ...i, cantidad } : i)), error: '' }
}

export const eliminarItem = (carrito, id, talla) => carrito.filter((i) => !esItem(id, talla)(i))

export const totalCarrito = (carrito) => carrito.reduce((suma, i) => suma + i.precio * i.cantidad, 0)

export const cantidadTotal = (carrito) => carrito.reduce((suma, i) => suma + i.cantidad, 0)

// Formato que espera el backend en POST /boletas
export const aItemsBoleta = (carrito) => carrito.map((i) => ({ productoId: i.id, talla: i.talla, cantidad: i.cantidad }))
