import { formatearPrecio, urlImagen } from '../utils/formato'
import { decodificarJwt, tokenExpirado } from '../utils/jwt'
import { jwtFalso } from './ayuda'

describe('utils/formato', () => {
  it('formatea pesos chilenos con punto de miles', () => {
    expect(formatearPrecio(7990)).toBe('$7.990')
    expect(formatearPrecio(1250000)).toBe('$1.250.000')
    expect(formatearPrecio(0)).toBe('$0')
  })

  it('arma la URL de la imagen', () => {
    expect(urlImagen('polera.png')).toBe('/img/polera.png')
    expect(urlImagen('https://x.cl/a.png')).toBe('https://x.cl/a.png')
    expect(urlImagen('')).toBe('/img/logo.png')
  })
})

describe('utils/jwt', () => {
  it('lee el contenido del token', () => {
    expect(decodificarJwt(jwtFalso(60, { rol: 'ADMIN' })).rol).toBe('ADMIN')
  })

  it('detecta tokens vencidos, vigentes y mal formados', () => {
    expect(tokenExpirado(jwtFalso(-5))).toBeTrue()
    expect(tokenExpirado(jwtFalso(3600))).toBeFalse()
    expect(tokenExpirado('esto-no-es-un-token')).toBeTrue()
    expect(tokenExpirado(null)).toBeTrue()
  })
})
