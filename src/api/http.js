import { leer, guardar, borrar } from '../utils/almacenamiento'

// URL del backend. Se puede cambiar con la variable VITE_API_URL (archivo .env)
const env = import.meta.env || {}
export const API_URL = env.VITE_API_URL || 'http://localhost:8080/api/v1'

const CLAVE_SESION = 'tienda_sesion'
export const EVENTO_SESION_EXPIRADA = 'tienda-sesion-expirada'

export const leerSesion = () => leer(CLAVE_SESION)
export const guardarSesion = (sesion) => guardar(CLAVE_SESION, sesion)
export const borrarSesion = () => borrar(CLAVE_SESION)

export class ApiError extends Error {
  constructor(estado, mensaje, detalle = null) {
    super(mensaje)
    this.name = 'ApiError'
    this.estado = estado
    this.detalle = detalle
  }
}

async function leerRespuesta(res) {
  if (res.status === 204) return null
  const texto = await res.text()
  if (!texto) return null
  try {
    return JSON.parse(texto)
  } catch {
    return null
  }
}

// Pide tokens nuevos con el refresh token. Devuelve true si se pudo renovar.
async function renovarSesion() {
  const sesion = leerSesion()
  if (!sesion || !sesion.refreshToken) return false
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: sesion.refreshToken })
    })
    if (!res.ok) return false
    const datos = await leerRespuesta(res)
    guardarSesion(datos)
    return true
  } catch {
    return false
  }
}

/**
 * Hace una petición al backend.
 * - Agrega el header Authorization con el access token si hay sesión.
 * - Si el backend responde 401 intenta renovar el token UNA vez y repite la petición.
 * - Si no se puede renovar (o el 401 persiste), borra la sesión y avisa a la app (evento) para llevar al login.
 */
export async function peticion(ruta, { metodo = 'GET', cuerpo, auth = true } = {}, reintento = true) {
  const headers = { 'Content-Type': 'application/json' }
  const sesion = leerSesion()
  if (auth && sesion && sesion.accessToken) headers.Authorization = `Bearer ${sesion.accessToken}`

  let res
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo)
    })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. ¿Está encendido el backend?')
  }

  if (res.status === 401 && auth) {
    // primero intenta renovar el token (una sola vez)...
    if (sesion && reintento && (await renovarSesion())) return peticion(ruta, { metodo, cuerpo, auth }, false)
    // ...y si igual sigue en 401 (o no hay sesión guardada) la sesión ya no sirve: se cierra y se avisa a la app
    borrarSesion()
    window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA))
  }

  const datos = await leerRespuesta(res)
  if (!res.ok) {
    const mensajes = {
      401: 'Debes iniciar sesión para continuar',
      403: 'No tienes permisos para realizar esta acción'
    }
    throw new ApiError(res.status, (datos && datos.mensaje) || mensajes[res.status] || 'Ocurrió un error en el servidor', datos && datos.detalle)
  }
  return datos
}
