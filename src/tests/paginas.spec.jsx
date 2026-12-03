import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import ProductCard from '../componentes/ProductCard'
import IniciarSesion, { rutaInicial } from '../paginas/IniciarSesion'
import { validarRegistro } from '../paginas/CrearSesion'
import { validarContacto } from '../paginas/Contacto'
import Carrito from '../paginas/Carrito'
import { validarProducto } from '../paginas/admin/ProductoForm'
import { resumen } from '../paginas/admin/Dashboard'
import { MemoryRouter } from 'react-router-dom'
import { authApi } from '../api/servicios'
import { Envoltorio, USUARIOS, jwtFalso, limpiarTodo } from './ayuda'

const blusa = { id: 2, nombre: 'Blusa', precio: 7990, precioOferta: 5990, imagen: 'blusa.png', stock: 4, tallas: [{ talla: 'S', stock: 3 }, { talla: 'M', stock: 1 }, { talla: 'L', stock: 0 }] }

describe('ProductCard', () => {
  it('muestra nombre, precio normal tachado y precio de oferta', () => {
    render(<MemoryRouter><ProductCard producto={blusa} /></MemoryRouter>)
    expect(screen.getByText('Blusa')).toBeTruthy()
    expect(screen.getByText('$7.990')).toBeTruthy()
    expect(screen.getByText('$5.990')).toBeTruthy()
  })

  it('muestra las tallas y marca como agotadas las que no tienen stock', () => {
    render(<MemoryRouter><ProductCard producto={blusa} /></MemoryRouter>)
    expect(screen.getByText('S')).toBeTruthy()
    expect(screen.getByText('L').className).toContain('agotada')
    expect(screen.getByText('M').className).not.toContain('agotada')
  })

  it('el botón lleva al detalle para elegir talla', () => {
    render(<MemoryRouter><ProductCard producto={blusa} /></MemoryRouter>)
    expect(screen.getByText('Elegir talla').getAttribute('href')).toBe('/producto/2')
  })

  it('sin stock muestra "Agotado"', () => {
    render(<MemoryRouter><ProductCard producto={{ ...blusa, stock: 0 }} /></MemoryRouter>)
    expect(screen.getByText('Agotado')).toBeTruthy()
  })
})

describe('Página IniciarSesion', () => {
  beforeEach(limpiarTodo)
  afterEach(limpiarTodo)

  it('con los campos vacíos muestra errores y no llama al backend', () => {
    const espia = spyOn(authApi, 'login')
    render(<Envoltorio><IniciarSesion /></Envoltorio>)
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(screen.getByText('El correo es obligatorio')).toBeTruthy()
    expect(screen.getByText('La contraseña es obligatoria')).toBeTruthy()
    expect(espia).not.toHaveBeenCalled()
  })

  it('con datos válidos llama a la API de login', async () => {
    const espia = spyOn(authApi, 'login').and.resolveTo({ accessToken: jwtFalso(), refreshToken: jwtFalso(86400), usuario: USUARIOS.CLIENTE })
    render(<Envoltorio><IniciarSesion /></Envoltorio>)
    fireEvent.change(screen.getByLabelText(/Correo/), { target: { value: 'cliente@tienda.cl' } })
    fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: 'cliente123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    await waitFor(() => expect(espia).toHaveBeenCalledWith('cliente@tienda.cl', 'cliente123'))
  })

  it('con credenciales malas muestra el mensaje de error del servidor', async () => {
    spyOn(authApi, 'login').and.rejectWith(Object.assign(new Error('x'), { estado: 401 }))
    render(<Envoltorio><IniciarSesion /></Envoltorio>)
    fireEvent.change(screen.getByLabelText(/Correo/), { target: { value: 'a@b.cl' } })
    fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: 'mala' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByText(/mal ingresados/)).toBeTruthy()
  })

  it('cada rol aterriza en su pantalla inicial', () => {
    expect(rutaInicial(USUARIOS.ADMIN)).toBe('/admin')
    expect(rutaInicial(USUARIOS.VENDEDOR)).toBe('/admin/ordenes')
    expect(rutaInicial(USUARIOS.CLIENTE)).toBe('/')
    expect(rutaInicial(USUARIOS.CLIENTE, '/comprar')).toBe('/comprar')
  })
})

describe('Validaciones de formularios', () => {
  it('el registro vacío tiene errores en todos los campos obligatorios', () => {
    const e = validarRegistro({ run: '', fechaNacimiento: '', nombre: '', apellidos: '', email: '', password: '', repetir: '', calle: '', region: '', comuna: '' })
    // todos con error, salvo "repetir contraseña" (vacía y vacía sí coinciden)
    expect(Object.values(e).filter(Boolean).length).toBe(9)
  })

  it('el registro correcto no tiene errores', () => {
    const e = validarRegistro({ run: '12345678-5', fechaNacimiento: '2000-05-05', nombre: 'Ana', apellidos: 'Soto', email: 'ana@mail.cl', password: 'abcd', repetir: 'abcd', calle: 'Los Olmos 123', region: 'X', comuna: 'Y' })
    expect(Object.values(e).some(Boolean)).toBeFalse()
  })

  it('contacto: exige nombre, correo y mensaje', () => {
    expect(validarContacto({ nombre: '', email: 'mal', mensaje: 'hi' }).nombre).not.toBe('')
    expect(validarContacto({ nombre: 'Ana', email: 'ana@mail.cl', mensaje: 'Hola, quiero consultar' })).toEqual({ nombre: '', email: '', mensaje: '' })
  })

  it('producto: exige al menos una talla', () => {
    expect(validarProducto({ nombre: 'X', precio: '1000', precioOferta: '', tallas: [], categoriaId: '1' }).tallas).toContain('al menos una')
  })

  it('producto: oferta mayor al precio es inválida', () => {
    const e = validarProducto({ nombre: 'X', precio: '1000', precioOferta: '2000', tallas: [{ talla: 'M', stock: '1' }], categoriaId: '1' })
    expect(e.precioOferta).toContain('no puede ser mayor')
  })
})

describe('Dashboard (resumen)', () => {
  it('suma ventas sin contar órdenes anuladas y detecta tallas con stock crítico', () => {
    const r = resumen(
      [{ total: 1000, estado: 'PAGADA' }, { total: 500, estado: 'ANULADA' }],
      [{ id: 1, nombre: 'A', tallas: [{ talla: 'S', stock: 2 }, { talla: 'M', stock: 50 }] }, { id: 2, nombre: 'B', tallas: [{ talla: 'L', stock: 40 }] }], [{}, {}], [{}]
    )
    expect(r.compras).toBe(2)
    expect(r.ventas).toBe(1000)
    expect(r.criticos.length).toBe(1)
    expect(r.criticos[0]).toEqual({ id: 1, nombre: 'A', talla: 'S', stock: 2 })
    expect(r.usuarios).toBe(2)
  })
})

describe('Página Carrito', () => {
  beforeEach(limpiarTodo)
  afterEach(limpiarTodo)

  it('con carrito vacío muestra el mensaje y el botón para seguir comprando', () => {
    render(<Envoltorio><Carrito /></Envoltorio>)
    expect(screen.getByText('Tu carrito está vacío.')).toBeTruthy()
  })

  it('muestra los productos guardados y pide confirmación antes de eliminar', () => {
    window.localStorage.setItem('tienda_carrito', JSON.stringify([{ id: 2, talla: 'M', nombre: 'Blusa', precio: 5990, imagen: 'blusa.png', stock: 4, cantidad: 2 }]))
    render(<Envoltorio><Carrito /></Envoltorio>)
    expect(screen.getAllByText('$11.980').length).toBeGreaterThan(0)
    expect(screen.getByText('M')).toBeTruthy()
    fireEvent.click(screen.getByText('Eliminar'))
    expect(screen.getByText('Confirmar eliminación')).toBeTruthy()
    fireEvent.click(screen.getAllByText('Eliminar')[1])
    expect(screen.getByText('Tu carrito está vacío.')).toBeTruthy()
  })
})

describe('Carrito guardado antes de las tallas', () => {
  beforeEach(limpiarTodo)
  afterEach(limpiarTodo)

  it('ignora items sin talla para no mandar compras inválidas al backend', () => {
    window.localStorage.setItem('tienda_carrito', JSON.stringify([{ id: 2, nombre: 'Blusa', precio: 5990, imagen: 'blusa.png', stock: 4, cantidad: 1 }]))
    render(<Envoltorio><Carrito /></Envoltorio>)
    expect(screen.getByText('Tu carrito está vacío.')).toBeTruthy()
  })
})
