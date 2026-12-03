import { peticion, ApiError, guardarSesion, leerSesion, EVENTO_SESION_EXPIRADA } from '../api/http'
import { productosApi } from '../api/servicios'
import { jwtFalso, limpiarTodo } from './ayuda'

// Respuesta simulada de fetch
const respuesta = (estado, cuerpo) => Promise.resolve({
  ok: estado >= 200 && estado < 300,
  status: estado,
  text: () => Promise.resolve(cuerpo === undefined ? '' : JSON.stringify(cuerpo))
})

describe('api/http (con fetch simulado)', () => {
  beforeEach(() => {
    limpiarTodo()
  })
  afterEach(() => limpiarTodo())

  it('manda el token en el header Authorization', async () => {
    guardarSesion({ accessToken: 'TOKEN123', refreshToken: 'R', usuario: {} })
    const espia = spyOn(window, 'fetch').and.returnValue(respuesta(200, [{ id: 1 }]))
    const datos = await peticion('/boletas')
    expect(datos).toEqual([{ id: 1 }])
    const opciones = espia.calls.mostRecent().args[1]
    expect(opciones.headers.Authorization).toBe('Bearer TOKEN123')
  })

  it('no manda token en endpoints públicos (auth: false)', async () => {
    guardarSesion({ accessToken: 'TOKEN123', refreshToken: 'R', usuario: {} })
    const espia = spyOn(window, 'fetch').and.returnValue(respuesta(200, []))
    await productosApi.listar()
    expect(espia.calls.mostRecent().args[1].headers.Authorization).toBeUndefined()
  })

  it('arma la query de búsqueda de productos', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuesta(200, []))
    await productosApi.listar({ categoriaId: 2, q: 'pole' })
    expect(espia.calls.mostRecent().args[0]).toContain('/productos?categoriaId=2&q=pole')
  })

  it('con 401 renueva el token con el refresh token y repite la petición', async () => {
    guardarSesion({ accessToken: 'VENCIDO', refreshToken: 'REFRESH', usuario: { rol: 'ADMIN' } })
    const nueva = { accessToken: 'NUEVO', refreshToken: 'REFRESH2', usuario: { rol: 'ADMIN' } }
    const espia = spyOn(window, 'fetch').and.returnValues(
      respuesta(401, { mensaje: 'Token inválido' }),
      respuesta(200, nueva),
      respuesta(200, [{ id: 9 }])
    )
    const datos = await peticion('/boletas')
    expect(datos).toEqual([{ id: 9 }])
    expect(espia.calls.count()).toBe(3)
    expect(leerSesion().accessToken).toBe('NUEVO')
    expect(espia.calls.argsFor(2)[1].headers.Authorization).toBe('Bearer NUEVO')
  })

  it('si no se puede renovar, borra la sesión y avisa a la app', async () => {
    guardarSesion({ accessToken: 'VENCIDO', refreshToken: 'REFRESH', usuario: {} })
    spyOn(window, 'fetch').and.returnValues(respuesta(401, {}), respuesta(401, {}), respuesta(401, {}))
    const aviso = jasmine.createSpy('sesionExpirada')
    window.addEventListener(EVENTO_SESION_EXPIRADA, aviso)
    await expectAsync(peticion('/boletas')).toBeRejected()
    window.removeEventListener(EVENTO_SESION_EXPIRADA, aviso)
    expect(leerSesion()).toBeNull()
    expect(aviso).toHaveBeenCalled()
  })

  it('si tras renovar el token el backend sigue respondiendo 401, cierra la sesión', async () => {
    guardarSesion({ accessToken: 'VIEJO', refreshToken: 'R', usuario: {} })
    const alerta = jasmine.createSpy('alerta')
    window.addEventListener(EVENTO_SESION_EXPIRADA, alerta)
    spyOn(window, 'fetch').and.callFake((url) =>
      url.includes('/auth/refresh') ? respuesta(200, { accessToken: 'NUEVO', refreshToken: 'R2', usuario: {} }) : respuesta(401, undefined))
    await expectAsync(peticion('/productos', { metodo: 'POST', cuerpo: {} })).toBeRejected()
    window.removeEventListener(EVENTO_SESION_EXPIRADA, alerta)
    expect(leerSesion()).toBeNull()
    expect(alerta).toHaveBeenCalled()
  })

  it('si la sesión se perdió del navegador y el backend responde 401, avisa a la app', async () => {
    const alerta = jasmine.createSpy('alerta')
    window.addEventListener(EVENTO_SESION_EXPIRADA, alerta)
    spyOn(window, 'fetch').and.returnValue(respuesta(401, undefined))
    await expectAsync(peticion('/productos', { metodo: 'POST', cuerpo: {} })).toBeRejected()
    window.removeEventListener(EVENTO_SESION_EXPIRADA, alerta)
    expect(alerta).toHaveBeenCalled()
  })

  it('con 403 lanza ApiError con mensaje de permisos', async () => {
    guardarSesion({ accessToken: jwtFalso(), refreshToken: 'R', usuario: {} })
    spyOn(window, 'fetch').and.returnValue(respuesta(403))
    try {
      await peticion('/usuarios')
      fail('debió lanzar error')
    } catch (e) {
      expect(e instanceof ApiError).toBeTrue()
      expect(e.estado).toBe(403)
      expect(e.message).toContain('permisos')
    }
  })

  it('usa el mensaje y el detalle que manda el backend en un 400', async () => {
    spyOn(window, 'fetch').and.returnValue(respuesta(400, { mensaje: 'Datos inválidos', detalle: { nombre: 'obligatorio' } }))
    try {
      await peticion('/productos', { metodo: 'POST', cuerpo: {} })
      fail('debió lanzar error')
    } catch (e) {
      expect(e.message).toBe('Datos inválidos')
      expect(e.detalle.nombre).toBe('obligatorio')
    }
  })

  it('si el backend está apagado devuelve un error claro', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')))
    try {
      await peticion('/productos', { auth: false })
      fail('debió lanzar error')
    } catch (e) {
      expect(e.estado).toBe(0)
      expect(e.message).toContain('No se pudo conectar')
    }
  })
})
