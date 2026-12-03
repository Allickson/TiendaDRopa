import {
  validarRun, validarEmail, validarPassword, validarRepetirPassword, validarFechaNacimiento,
  validarStock, validarTallas, validarSeleccion, hayErrores, normalizarRun
} from '../utils/validaciones'

describe('utils/validaciones', () => {
  it('acepta un RUN válido con puntos y guion', () => {
    expect(validarRun('12.345.678-5')).toBe('')
    expect(validarRun('123456785')).toBe('')
  })

  it('acepta RUN con dígito verificador K', () => {
    expect(validarRun('19011022-2')).toBe('')
    expect(validarRun('1-9')).not.toBe('') // muy corto
  })

  it('rechaza un RUN con dígito verificador incorrecto', () => {
    expect(validarRun('12345678-9')).toBe('El RUN no es válido')
  })

  it('rechaza un RUN vacío o con letras', () => {
    expect(validarRun('')).toContain('obligatorio')
    expect(validarRun('abcdefgh')).not.toBe('')
  })

  it('normaliza el RUN', () => {
    expect(normalizarRun('12.345.678-k')).toBe('12345678K')
  })

  it('valida el formato del correo', () => {
    expect(validarEmail('ana@mail.cl')).toBe('')
    expect(validarEmail('ana@mail')).not.toBe('')
    expect(validarEmail('')).not.toBe('')
  })

  it('la contraseña debe tener entre 4 y 10 caracteres', () => {
    expect(validarPassword('abc')).not.toBe('')
    expect(validarPassword('abcd')).toBe('')
    expect(validarPassword('12345678901')).not.toBe('')
  })

  it('las contraseñas deben coincidir', () => {
    expect(validarRepetirPassword('abcd', 'abcd')).toBe('')
    expect(validarRepetirPassword('abce', 'abcd')).toContain('no coinciden')
  })

  it('exige ser mayor de 18 años', () => {
    const hoy = new Date('2026-11-28')
    expect(validarFechaNacimiento('2000-01-01', hoy)).toBe('')
    expect(validarFechaNacimiento('2015-01-01', hoy)).toContain('mayor de 18')
    expect(validarFechaNacimiento('', hoy)).toContain('obligatoria')
  })

  it('valida stock entero no negativo y selecciones', () => {
    expect(validarStock('5')).toBe('')
    expect(validarStock('-1')).not.toBe('')
    expect(validarStock('2.5')).not.toBe('')
    expect(validarSeleccion('', 'la región')).toContain('la región')
  })

  it('valida las tallas de un producto', () => {
    expect(validarTallas([])).toContain('al menos una')
    expect(validarTallas([{ talla: 'M', stock: 3 }, { talla: 'L', stock: 0 }])).toBe('')
    expect(validarTallas([{ talla: '', stock: 1 }])).toContain('nombre')
    expect(validarTallas([{ talla: 'M', stock: 1 }, { talla: 'm', stock: 2 }])).toContain('repetida')
    expect(validarTallas([{ talla: 'M', stock: -1 }])).toContain('Stock inválido')
  })

  it('hayErrores detecta si algún campo tiene mensaje', () => {
    expect(hayErrores({ a: '', b: '' })).toBeFalse()
    expect(hayErrores({ a: '', b: 'mal' })).toBeTrue()
  })
})
