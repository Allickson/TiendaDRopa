// Formatea un número como pesos chilenos: 7990 -> "$7.990"
export function formatearPrecio(valor) {
  const n = Math.round(Number(valor) || 0)
  return '$' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

// Devuelve la URL de la imagen de un producto (archivo en /public/img o URL completa)
export function urlImagen(nombre) {
  if (!nombre) return '/img/logo.png'
  if (/^https?:\/\//.test(nombre)) return nombre
  return '/img/' + nombre
}

export function formatearFecha(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })
}

// "2026-03-12" -> "12-03-2026" (fecha corta chilena, sin hora)
export function formatearFechaCorta(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('es-CL')
}
