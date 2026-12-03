import { act, render, screen, waitFor } from '@testing-library/react'
import { authApi } from '../api/servicios'
import { leerSesion } from '../api/http'
import { SesionProvider, useSesion } from '../context/SesionContext'
import { USUARIOS, iniciarComo, jwtFalso, limpiarTodo } from './ayuda'

function Panel() {
  const { usuario, autenticado, login, logout, tieneRol } = useSesion()
  return (
    <div>
      <span data-testid="estado">{autenticado ? usuario.email : 'visitante'}</span>
      <span data-testid="admin">{String(tieneRol('ADMIN'))}</span>
      <button onClick={() => login('cliente@tienda.cl', 'cliente123').catch(() => {})}>entrar</button>
      <button onClick={logout}>salir</button>
    </div>
  )
}

describe('SesionContext (gestión de sesión)', () => {
  beforeEach(limpiarTodo)
  afterEach(limpiarTodo)

  it('sin sesión guardada el usuario es visitante', () => {
    render(<SesionProvider><Panel /></SesionProvider>)
    expect(screen.getByTestId('estado').textContent).toBe('visitante')
  })

  it('login guarda la sesión (espía de la API) y expone el usuario', async () => {
    const espia = spyOn(authApi, 'login').and.resolveTo({ accessToken: jwtFalso(), refreshToken: jwtFalso(86400), usuario: USUARIOS.CLIENTE })
    render(<SesionProvider><Panel /></SesionProvider>)
    await act(async () => { screen.getByText('entrar').click() })
    await waitFor(() => expect(screen.getByTestId('estado').textContent).toBe('cliente@tienda.cl'))
    expect(espia).toHaveBeenCalledWith('cliente@tienda.cl', 'cliente123')
    expect(leerSesion().usuario.email).toBe('cliente@tienda.cl')
    expect(screen.getByTestId('admin').textContent).toBe('false')
  })

  it('la sesión sigue activa después de recargar la página', () => {
    iniciarComo('ADMIN')
    const { unmount } = render(<SesionProvider><Panel /></SesionProvider>)
    unmount() // "recarga": se destruye todo y se vuelve a montar leyendo localStorage
    render(<SesionProvider><Panel /></SesionProvider>)
    expect(screen.getByTestId('estado').textContent).toBe('admin@tienda.cl')
    expect(screen.getByTestId('admin').textContent).toBe('true')
  })

  it('logout borra la sesión guardada', async () => {
    iniciarComo('CLIENTE')
    render(<SesionProvider><Panel /></SesionProvider>)
    await act(async () => { screen.getByText('salir').click() })
    expect(screen.getByTestId('estado').textContent).toBe('visitante')
    expect(leerSesion()).toBeNull()
  })

  it('descarta una sesión guardada cuyo refresh token ya venció', () => {
    iniciarComo('CLIENTE')
    window.localStorage.setItem('tienda_sesion', JSON.stringify({ accessToken: 'a', refreshToken: jwtFalso(-100), usuario: USUARIOS.CLIENTE }))
    render(<SesionProvider><Panel /></SesionProvider>)
    expect(screen.getByTestId('estado').textContent).toBe('visitante')
  })
})
