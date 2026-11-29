import { describe, expect, it } from 'vitest'
import { translateAuthError } from '../src/lib/authErrors.js'

describe('translateAuthError', () => {
  it.each([
    ['Invalid login credentials', /incorrectos/],
    ['Email not confirmed', /confirmado tu correo/],
    ['User already registered', /Ya existe una cuenta/],
    ['Password should be at least 6 characters', /demasiado corta/],
    ['New password should be different from the old password.', /distinta/],
    ['email rate limit exceeded', /Demasiados intentos/],
    ['Failed to fetch', /conexión/],
  ])('traduce «%s»', (original, esperado) => {
    expect(translateAuthError(original)).toMatch(esperado)
  })
  it('deja pasar mensajes desconocidos y cubre el caso vacío', () => {
    expect(translateAuthError('Algo raro')).toBe('Algo raro')
    expect(translateAuthError('')).toMatch(/inesperado/)
  })
})
