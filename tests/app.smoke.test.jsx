// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../src/App.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'

afterEach(cleanup)

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>,
  )
}

describe('configuración y páginas públicas', () => {
  it('explica cómo conectar Supabase cuando faltan credenciales', () => {
    renderApp()
    expect(screen.getByRole('heading', { name: /conecta tu proyecto de supabase/i })).toBeTruthy()
    expect(screen.getByText(/VITE_SUPABASE_URL/)).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /seguridad y confianza/i }).length).toBeGreaterThan(0)
  })

  it('muestra la página de seguridad aunque Supabase no esté configurado', () => {
    renderApp('/seguridad')
    expect(screen.getByRole('heading', { name: /seguridad y confianza/i })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /¿quién puede acceder\?/i })).toBeTruthy()
    expect(screen.getByText(/no se documentan certificaciones/i)).toBeTruthy()
    expect(screen.getByRole('link', { name: /cabeceras de nginx/i })).toBeTruthy()
  })
})
