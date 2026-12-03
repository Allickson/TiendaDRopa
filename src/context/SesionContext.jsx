import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/servicios'
import { EVENTO_SESION_EXPIRADA, borrarSesion, guardarSesion, leerSesion } from '../api/http'
import { tokenExpirado } from '../utils/jwt'

const SesionContext = createContext(null)

// Una sesión guardada sirve si todavía tiene refresh token vigente
function sesionInicial() {
  const s = leerSesion()
  if (!s || !s.usuario || !s.refreshToken || tokenExpirado(s.refreshToken, 0)) {
    if (s) borrarSesion()
    return null
  }
  return s
}

/**
 * Gestión de sesión:
 *  - Guarda tokens y usuario en localStorage -> al recargar la página la sesión sigue activa.
 *  - Si el access token venció, la primera petición lo renueva sola con el refresh token (api/http.js).
 *  - Si el backend rechaza la sesión, se cierra y se avisa por evento.
 */
export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(sesionInicial)

  const iniciar = useCallback((datos) => {
    guardarSesion(datos)
    setSesion(datos)
    return datos.usuario
  }, [])

  const login = useCallback(async (email, password) => iniciar(await authApi.login(email, password)), [iniciar])
  const registrar = useCallback(async (datos) => iniciar(await authApi.registrar(datos)), [iniciar])

  const logout = useCallback(() => {
    borrarSesion()
    setSesion(null)
  }, [])

  useEffect(() => {
    const alExpirar = () => setSesion(null)
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
    // sincroniza entre pestañas (si cierras sesión en una, se cierra en todas)
    const alCambiarStorage = () => setSesion(sesionInicial())
    window.addEventListener('storage', alCambiarStorage)
    return () => {
      window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
      window.removeEventListener('storage', alCambiarStorage)
    }
  }, [])

  const usuario = sesion ? sesion.usuario : null
  const tieneRol = useCallback((...roles) => !!usuario && roles.includes(usuario.rol), [usuario])

  const valor = useMemo(
    () => ({ usuario, autenticado: !!usuario, esPersonal: !!usuario && ['ADMIN', 'VENDEDOR'].includes(usuario.rol), login, registrar, logout, tieneRol }),
    [usuario, login, registrar, logout, tieneRol]
  )
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

export function useSesion() {
  const ctx = useContext(SesionContext)
  if (!ctx) throw new Error('useSesion debe usarse dentro de <SesionProvider>')
  return ctx
}
