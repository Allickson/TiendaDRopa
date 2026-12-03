import { agregarItem, cambiarCantidad, eliminarItem, totalCarrito, cantidadTotal, aItemsBoleta } from '../utils/carrito'

describe('utils/carrito (con tallas)', () => {
  const polera = { id: 1, nombre: 'Polera', precio: 7990, precioOferta: null, imagen: 'polera.png', tallas: [{ talla: 'S', stock: 3 }, { talla: 'M', stock: 1 }] }
  const blusa = { id: 2, nombre: 'Blusa', precio: 7990, precioOferta: 5990, imagen: 'blusa.png', tallas: [{ talla: 'M', stock: 10 }] }

  it('exige elegir una talla', () => {
    const r = agregarItem([], polera, '')
    expect(r.carrito.length).toBe(0)
    expect(r.error).toContain('talla')
  })

  it('agrega un producto nuevo con su talla y cantidad 1', () => {
    const r = agregarItem([], polera, 'S')
    expect(r.error).toBe('')
    expect(r.carrito[0].talla).toBe('S')
    expect(r.carrito[0].cantidad).toBe(1)
    expect(r.carrito[0].stock).toBe(3)
  })

  it('usa el precio de oferta cuando existe', () => {
    expect(agregarItem([], blusa, 'M').carrito[0].precio).toBe(5990)
  })

  it('si agregas la misma talla suma la cantidad; otra talla es otro item', () => {
    const r1 = agregarItem([], polera, 'S')
    const r2 = agregarItem(r1.carrito, polera, 'S')
    expect(r2.carrito.length).toBe(1)
    expect(r2.carrito[0].cantidad).toBe(2)
    const r3 = agregarItem(r2.carrito, polera, 'M')
    expect(r3.carrito.length).toBe(2)
  })

  it('no deja superar el stock de la talla y devuelve un mensaje', () => {
    const r = agregarItem([], polera, 'M', 2)   // en M queda 1
    expect(r.carrito.length).toBe(0)
    expect(r.error).toContain('Solo quedan 1')
    expect(r.error).toContain('talla M')
  })

  it('cambiarCantidad respeta mínimo 1 y el stock de la talla', () => {
    const { carrito } = agregarItem([], polera, 'S')
    expect(cambiarCantidad(carrito, 1, 'S', 0).error).toContain('mínima')
    expect(cambiarCantidad(carrito, 1, 'S', 99).error).toContain('Solo quedan')
    expect(cambiarCantidad(carrito, 1, 'S', 2).carrito[0].cantidad).toBe(2)
  })

  it('calcula total y cantidad de unidades', () => {
    let c = agregarItem([], polera, 'S', 2).carrito
    c = agregarItem(c, blusa, 'M', 1).carrito
    expect(totalCarrito(c)).toBe(7990 * 2 + 5990)
    expect(cantidadTotal(c)).toBe(3)
  })

  it('elimina solo la talla indicada', () => {
    let c = agregarItem([], polera, 'S').carrito
    c = agregarItem(c, polera, 'M').carrito
    c = agregarItem(c, blusa, 'M').carrito
    expect(eliminarItem(c, 1, 'S').map((i) => `${i.id}-${i.talla}`)).toEqual(['1-M', '2-M'])
  })

  it('convierte el carrito al formato que espera el backend (con talla)', () => {
    const c = agregarItem([], polera, 'S', 2).carrito
    expect(aItemsBoleta(c)).toEqual([{ productoId: 1, talla: 'S', cantidad: 2 }])
  })
})
