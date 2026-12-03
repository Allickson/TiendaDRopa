import { render, screen } from '@testing-library/react'
import RutaProtegida from '../componentes/RutaProtegida'
import { opcionesPara } from '../componentes/AdminLayout'
import { Rutas, iniciarComo, limpiarTodo } from './ayuda'

const dibujar = (rol) => {
  if (rol) iniciarComo(rol)
  render(
    <Rutas ruta="/admin/usuarios" elementos={[
      ['/admin/usuarios', <RutaProtegida roles={['ADMIN']}><p>Lista de usuarios</p></RutaProtegida>],
      ['/iniciar-sesion', <p>Pantalla de login</p>]
    ]} />
  )
}

describe('Restricción de acceso en el frontend', () => {
  beforeEach(limpiarTodo)
  afterEach(limpiarTodo)

  it('un visitante es enviado al login', () => {
    dibujar(null)
    expect(screen.getByText('Pantalla de login')).toBeTruthy()
  })

  it('un cliente ve "Acceso denegado" en una ruta de administrador', () => {
    dibujar('CLIENTE')
    expect(screen.getByText('Acceso denegado')).toBeTruthy()
    expect(screen.queryByText('Lista de usuarios')).toBeNull()
  })

  it('un vendedor tampoco puede entrar a usuarios', () => {
    dibujar('VENDEDOR')
    expect(screen.getByText('Acceso denegado')).toBeTruthy()
  })

  it('el administrador sí puede entrar', () => {
    dibujar('ADMIN')
    expect(screen.getByText('Lista de usuarios')).toBeTruthy()
  })

  it('el menú del vendedor solo muestra Órdenes y Productos', () => {
    expect(opcionesPara('VENDEDOR').map((o) => o.texto)).toEqual(['Órdenes', 'Productos'])
  })

  it('el menú del administrador muestra todas las opciones', () => {
    expect(opcionesPara('ADMIN').map((o) => o.texto)).toEqual(['Dashboard', 'Órdenes', 'Productos', 'Categorías', 'Usuarios'])
  })
})
