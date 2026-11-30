import { describe, expect, it } from 'vitest'
import { normalizeReadingSessionInput } from '../src/lib/readingSessions.js'

describe('normalizeReadingSessionInput', () => {
  it('normaliza números y acepta una sesión sin cambio de página', () => {
    expect(normalizeReadingSessionInput('75', '')).toEqual({ durationSeconds: 75, pagesRead: 0 })
  })
  it('rechaza duraciones fuera de rango o fraccionarias', () => {
    expect(() => normalizeReadingSessionInput(0, 0)).toThrow(/entre 1 segundo y 24 horas/)
    expect(() => normalizeReadingSessionInput(86401, 0)).toThrow(/entre 1 segundo y 24 horas/)
    expect(() => normalizeReadingSessionInput(1.5, 0)).toThrow(/entre 1 segundo y 24 horas/)
  })
  it('rechaza páginas negativas, fraccionarias o excesivas', () => {
    expect(() => normalizeReadingSessionInput(60, -1)).toThrow(/entero entre 0 y 10000/)
    expect(() => normalizeReadingSessionInput(60, 2.2)).toThrow(/entero entre 0 y 10000/)
    expect(() => normalizeReadingSessionInput(60, 10001)).toThrow(/entero entre 0 y 10000/)
  })
})
