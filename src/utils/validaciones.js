// Cada función devuelve '' si el valor es válido, o el mensaje de error.

export const validarNombre = (v) =>
  !v || !v.trim() ? 'El nombre es obligatorio' : v.trim().length < 2 ? 'El nombre es muy corto' : ''

export const validarApellidos = (v) => (!v || !v.trim() ? 'Los apellidos son obligatorios' : '')

export const validarEmail = (v) => {
  if (!v || !v.trim()) return 'El correo es obligatorio'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Ingresa un correo válido'
}

export const validarPassword = (v) => {
  if (!v) return 'La contraseña es obligatoria'
  if (v.length < 4 || v.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres'
  return ''
}

export const validarRepetirPassword = (v, original) => (v !== original ? 'Las contraseñas no coinciden' : '')

export const validarSeleccion = (v, campo = 'una opción') => (!v ? `Debes seleccionar ${campo}` : '')

export const validarCalle = (v) => (!v || !v.trim() ? 'La calle es obligatoria' : '')

export const validarMensaje = (v) => (!v || v.trim().length < 5 ? 'El mensaje debe tener al menos 5 caracteres' : '')

// RUN chileno con dígito verificador (módulo 11). Acepta 19.011.022-2 o 190110222
export function normalizarRun(run) {
  return (run || '').replace(/[.\-\s]/g, '').toUpperCase()
}

export function validarRun(run) {
  const r = normalizarRun(run)
  if (!r) return 'El RUN es obligatorio'
  if (!/^\d{7,8}[0-9K]$/.test(r)) return 'El RUN debe tener 7 u 8 dígitos y su dígito verificador'
  const cuerpo = r.slice(0, -1)
  const dv = r.slice(-1)
  let suma = 0
  let factor = 2
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * factor
    factor = factor === 7 ? 2 : factor + 1
  }
  const resto = 11 - (suma % 11)
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto)
  return dv === esperado ? '' : 'El RUN no es válido'
}

// Debe ser mayor de 18 años
export function validarFechaNacimiento(v, hoy = new Date()) {
  if (!v) return 'La fecha de nacimiento es obligatoria'
  const nac = new Date(v)
  if (Number.isNaN(nac.getTime())) return 'Fecha inválida'
  let edad = hoy.getFullYear() - nac.getFullYear()
  const m = hoy.getMonth() - nac.getMonth()
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--
  return edad >= 18 ? '' : 'Debes ser mayor de 18 años'
}

export const validarPrecio = (v) => (v === '' || Number(v) < 0 || Number.isNaN(Number(v)) ? 'Ingresa un precio válido' : '')
export const validarStock = (v) =>
  v === '' || !Number.isInteger(Number(v)) || Number(v) < 0 ? 'El stock debe ser un entero mayor o igual a 0' : ''

// tallas: [{ talla, stock }] -> mensaje de error o ''
export function validarTallas(tallas) {
  if (!tallas || tallas.length === 0) return 'Agrega al menos una talla'
  const vistas = new Set()
  for (const t of tallas) {
    const nombre = String(t.talla).trim().toUpperCase()
    if (!nombre) return 'Cada talla necesita un nombre (ej: S, M, 40)'
    if (nombre.length > 10) return 'El nombre de la talla es muy largo'
    if (vistas.has(nombre)) return `La talla ${nombre} está repetida`
    vistas.add(nombre)
    if (validarStock(t.stock)) return `Stock inválido en la talla ${nombre} (entero mayor o igual a 0)`
  }
  return ''
}

// true si algún valor del objeto de errores tiene mensaje
export const hayErrores = (errores) => Object.values(errores).some(Boolean)
