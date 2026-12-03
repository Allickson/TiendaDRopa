import { peticion } from './http'

// Cada función corresponde a un endpoint del backend (ver Swagger: /swagger-ui.html)

export const authApi = {
  login: (email, password) => peticion('/auth/login', { metodo: 'POST', cuerpo: { email, password }, auth: false }),
  registrar: (datos) => peticion('/auth/register', { metodo: 'POST', cuerpo: datos, auth: false }),
  perfil: () => peticion('/auth/me')
}

export const productosApi = {
  listar: ({ categoriaId, q } = {}) => {
    const params = new URLSearchParams()
    if (categoriaId) params.set('categoriaId', categoriaId)
    if (q) params.set('q', q)
    const texto = params.toString()
    return peticion('/productos' + (texto ? `?${texto}` : ''), { auth: false })
  },
  obtener: (id) => peticion(`/productos/${id}`, { auth: false }),
  crear: (datos) => peticion('/productos', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion(`/productos/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion(`/productos/${id}`, { metodo: 'DELETE' })
}

export const categoriasApi = {
  listar: () => peticion('/categorias', { auth: false }),
  obtener: (id) => peticion(`/categorias/${id}`, { auth: false }),
  crear: (datos) => peticion('/categorias', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion(`/categorias/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion(`/categorias/${id}`, { metodo: 'DELETE' })
}

export const usuariosApi = {
  listar: () => peticion('/usuarios'),
  obtener: (id) => peticion(`/usuarios/${id}`),
  crear: (datos) => peticion('/usuarios', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion(`/usuarios/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion(`/usuarios/${id}`, { metodo: 'DELETE' })
}

export const boletasApi = {
  crear: (datos) => peticion('/boletas', { metodo: 'POST', cuerpo: datos }),
  listar: () => peticion('/boletas'),
  misCompras: () => peticion('/boletas/mis-compras'),
  obtener: (id) => peticion(`/boletas/${id}`),
  cambiarEstado: (id, estado) => peticion(`/boletas/${id}/estado`, { metodo: 'PUT', cuerpo: { estado } }),
  eliminar: (id) => peticion(`/boletas/${id}`, { metodo: 'DELETE' })
}
