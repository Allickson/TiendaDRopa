import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { SesionProvider } from '../context/SesionContext'
import { CarritoProvider } from '../context/CarritoContext'
import { guardarSesion, borrarSesion } from '../api/http'

// Crea un JWT falso (sin firma real) que vence en "segundos" segundos
export function jwtFalso(segundos = 3600, extra = {}) {
  const payload = { exp: Math.floor(Date.now() / 1000) + segundos, ...extra }
  return `cabecera.${btoa(JSON.stringify(payload))}.firma`
}

export const USUARIOS = {
  ADMIN: { id: 1, run: '111111111', nombre: 'Admin', apellidos: 'Tienda', email: 'admin@tienda.cl', rol: 'ADMIN' },
  VENDEDOR: { id: 2, run: '222222222', nombre: 'Vende', apellidos: 'Dor', email: 'vendedor@tienda.cl', rol: 'VENDEDOR' },
  CLIENTE: { id: 3, run: '123456785', nombre: 'Clienta', apellidos: 'Demo', email: 'cliente@tienda.cl', rol: 'CLIENTE' }
}

export function iniciarComo(rol) {
  guardarSesion({ accessToken: jwtFalso(1800), refreshToken: jwtFalso(86400), usuario: USUARIOS[rol] })
}

export function limpiarTodo() {
  borrarSesion()
  window.localStorage.clear()
}

// Dibuja un componente dentro de router + sesión + carrito
export function Envoltorio({ ruta = '/', children }) {
  return (
    <MemoryRouter initialEntries={[ruta]}>
      <SesionProvider>
        <CarritoProvider>{children}</CarritoProvider>
      </SesionProvider>
    </MemoryRouter>
  )
}

// Rutas mínimas para comprobar a dónde redirige
export function Rutas({ ruta, elementos }) {
  return (
    <Envoltorio ruta={ruta}>
      <Routes>
        {elementos.map(([path, el]) => <Route key={path} path={path} element={el} />)}
      </Routes>
    </Envoltorio>
  )
}
