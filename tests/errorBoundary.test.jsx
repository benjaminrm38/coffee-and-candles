// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from '../src/components/ErrorBoundary.jsx'

function Boom() {
  throw new Error('fallo de prueba')
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })
  it('muestra un aviso en lugar de una pantalla en blanco', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert').textContent).toMatch(/algo ha salido mal/i)
    expect(screen.getByRole('button', { name: /recargar/i })).toBeTruthy()
  })
  it('no interfiere cuando todo va bien', () => {
    render(
      <ErrorBoundary>
        <p>contenido</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('contenido')).toBeTruthy()
  })
})
