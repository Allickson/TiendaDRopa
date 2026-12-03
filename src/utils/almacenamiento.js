// Lectura/escritura segura de localStorage (puede fallar en modo privado o estar bloqueado)
export function leer(clave, porDefecto = null) {
  try {
    const crudo = window.localStorage.getItem(clave)
    return crudo === null ? porDefecto : JSON.parse(crudo)
  } catch {
    return porDefecto
  }
}

export function guardar(clave, valor) {
  try {
    window.localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    /* sin almacenamiento: la app sigue funcionando sin persistencia */
  }
}

export function borrar(clave) {
  try {
    window.localStorage.removeItem(clave)
  } catch {
    /* nada que hacer */
  }
}
