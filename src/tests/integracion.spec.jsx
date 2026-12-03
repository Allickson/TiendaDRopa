import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import Producto from '../paginas/Producto'
import Comprar from '../paginas/Comprar'
import Productos from '../paginas/admin/Productos'
import Ordenes from '../paginas/admin/Ordenes'
import Home from '../paginas/Home'
import { boletasApi, categoriasApi, productosApi } from '../api/servicios'
import { Envoltorio, iniciarComo, limpiarTodo } from './ayuda'

const polera = { id: 1, nombre: 'Polera', descripcion: 'Polera de algodón', precio: 7990, precioOferta: null, stock: 5, tallas: [{ talla: 'S', stock: 3 }, { talla: 'M', stock: 2 }], imagen: 'polera.png', categoriaId: 1, categoriaNombre: 'Superiores' }
const blusa = { id: 2, nombre: 'Blusa', descripcion: 'Blusa liviana', precio: 7990, precioOferta: 5990, stock: 4, tallas: [{ talla: 'M', stock: 4 }], imagen: 'blusa.png', categoriaId: 1, categoriaNombre: 'Superiores' }

describe('Páginas conectadas a la API (con espías en lugar del backend)', () => {
  beforeEach(limpiarTodo)
  afterEach(limpiarTodo)

  it('Home muestra las ofertas y las categorías que entrega la API', async () => {
    spyOn(productosApi, 'listar').and.resolveTo([polera, blusa])
    spyOn(categoriasApi, 'listar').and.resolveTo([{ id: 1, nombre: 'Superiores' }])
    render(<Envoltorio><Home /></Envoltorio>)
    expect((await screen.findAllByText('Blusa')).length).toBeGreaterThan(0)
    expect(await screen.findByText('Superiores')).toBeTruthy()
    expect(screen.getByText('Ofertas de la semana')).toBeTruthy()
  })

  it('Home muestra un error claro si el backend no responde', async () => {
    spyOn(productosApi, 'listar').and.rejectWith(new Error('No se pudo conectar con el servidor'))
    spyOn(categoriasApi, 'listar').and.resolveTo([])
    render(<Envoltorio><Home /></Envoltorio>)
    expect(await screen.findByText(/No se pudo conectar/)).toBeTruthy()
  })

  it('Detalle del producto muestra descripción y agrega al carrito', async () => {
    spyOn(productosApi, 'obtener').and.resolveTo(polera)
    render(
      <Envoltorio ruta="/producto/1">
        <Routes><Route path="/producto/:id" element={<Producto />} /></Routes>
      </Envoltorio>
    )
    expect(await screen.findByText('Polera de algodón')).toBeTruthy()
    // sin elegir talla no agrega nada
    fireEvent.click(screen.getByText(/Agregar al carrito/))
    expect(screen.getByText('Elige una talla')).toBeTruthy()
    expect(window.localStorage.getItem('tienda_carrito')).toBe('[]')
    // con talla sí
    fireEvent.click(screen.getByRole('button', { name: 'M' }))
    fireEvent.click(screen.getByText(/Agregar al carrito/))
    const item = JSON.parse(window.localStorage.getItem('tienda_carrito'))[0]
    expect(item.id).toBe(1)
    expect(item.talla).toBe('M')
    expect(item.stock).toBe(2)
  })

  it('Comprar envía la boleta al backend con los productos y la dirección', async () => {
    iniciarComo('CLIENTE')
    window.localStorage.setItem('tienda_carrito', JSON.stringify([{ id: 2, talla: 'M', nombre: 'Blusa', precio: 5990, imagen: 'blusa.png', stock: 4, cantidad: 2 }]))
    const espia = spyOn(boletasApi, 'crear').and.resolveTo({ id: 1, numeroOrden: 'ORD-1', total: 11980, detalles: [], fecha: new Date().toISOString() })
    render(
      <Envoltorio ruta="/comprar">
        <Routes><Route path="/comprar" element={<Comprar />} /><Route path="/compra-ok" element={<p>Compra OK</p>} /></Routes>
      </Envoltorio>
    )
    fireEvent.change(screen.getByLabelText(/Calle/), { target: { value: 'Los Olmos 123' } })
    fireEvent.change(screen.getByLabelText(/Región/), { target: { value: 'Región Metropolitana de Santiago' } })
    fireEvent.change(screen.getByLabelText(/Comuna/), { target: { value: 'Maipú' } })
    fireEvent.click(screen.getByText(/Pagar ahora/))
    await waitFor(() => expect(espia).toHaveBeenCalled())
    const cuerpo = espia.calls.mostRecent().args[0]
    expect(cuerpo.items).toEqual([{ productoId: 2, talla: 'M', cantidad: 2 }])
    expect(cuerpo.comuna).toBe('Maipú')
    expect(await screen.findByText('Compra OK')).toBeTruthy()
  })

  it('Comprar sin dirección no llama al backend', () => {
    iniciarComo('CLIENTE')
    window.localStorage.setItem('tienda_carrito', JSON.stringify([{ id: 2, talla: 'M', nombre: 'Blusa', precio: 5990, imagen: 'blusa.png', stock: 4, cantidad: 1 }]))
    const espia = spyOn(boletasApi, 'crear')
    render(<Envoltorio><Comprar /></Envoltorio>)
    fireEvent.click(screen.getByText(/Pagar ahora/))
    expect(espia).not.toHaveBeenCalled()
    expect(screen.getByText('La calle es obligatoria')).toBeTruthy()
  })

  it('el vendedor ve la lista de productos pero sin botones de editar/eliminar/nuevo', async () => {
    iniciarComo('VENDEDOR')
    spyOn(productosApi, 'listar').and.resolveTo([polera])
    render(<Envoltorio><Productos /></Envoltorio>)
    expect(await screen.findByText('Polera')).toBeTruthy()
    expect(screen.getByText('Ver')).toBeTruthy()
    expect(screen.queryByText('Editar')).toBeNull()
    expect(screen.queryByText('Eliminar')).toBeNull()
    expect(screen.queryByText(/Nuevo producto/)).toBeNull()
  })

  it('el administrador sí ve editar, eliminar y nuevo producto', async () => {
    iniciarComo('ADMIN')
    spyOn(productosApi, 'listar').and.resolveTo([polera])
    render(<Envoltorio><Productos /></Envoltorio>)
    expect(await screen.findByText('Editar')).toBeTruthy()
    expect(screen.getByText('Eliminar')).toBeTruthy()
    expect(screen.getByText(/Nuevo producto/)).toBeTruthy()
  })

  it('Órdenes lista las boletas con su total', async () => {
    iniciarComo('VENDEDOR')
    spyOn(boletasApi, 'listar').and.resolveTo([{ id: 1, numeroOrden: 'ORD-AB12', fecha: '2026-11-28T10:00:00', clienteNombre: 'Clienta Demo', total: 11980, estado: 'PAGADA' }])
    render(<Envoltorio><Ordenes /></Envoltorio>)
    expect(await screen.findByText('ORD-AB12')).toBeTruthy()
    expect(screen.getByText('$11.980')).toBeTruthy()
  })
})
