// Lee el contenido (payload) de un JWT en el navegador SIN validar la firma.
// La firma la valida el backend; acá solo se usa para saber cuándo expira y qué rol trae.
export function decodificarJwt(token) {
  try {
    const parte = token.split('.')[1]
    const base64 = parte.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

// true si el token no existe, está mal formado o ya venció (con margen de segundos)
export function tokenExpirado(token, margenSegundos = 10) {
  const datos = decodificarJwt(token)
  if (!datos || !datos.exp) return true
  return datos.exp * 1000 <= Date.now() + margenSegundos * 1000
}
