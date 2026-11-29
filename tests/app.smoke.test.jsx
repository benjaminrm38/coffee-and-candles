// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('flujo completo en modo demo', () => {
  beforeEach(() => {
    localStorage.clear()
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('landing → registro → biblioteca → libro → nota → publicar → perfil', async () => {
    renderApp('/')

    // Landing
    expect(await screen.findByRole('heading', { level: 1, name: /cada página deja huella/i })).toBeTruthy()
    fireEvent.click(screen.getByRole('link', { name: /empezar mi diario/i }))

    // Registro en modo demo
    fireEvent.change(await screen.findByLabelText(/correo electrónico/i), {
      target: { value: 'rehus@correo.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /crear cuenta/i }))

    // Biblioteca vacía → cargar ejemplos
    expect(await screen.findByRole('heading', { name: /tu biblioteca/i })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /cargar libros de ejemplo/i }))
    await screen.findByRole('link', { name: /don quijote de la mancha/i })

    // Filtro por estado
    fireEvent.click(screen.getByRole('tab', { name: /leído/i }))
    await waitFor(() => expect(screen.queryByRole('link', { name: /don quijote/i })).toBeNull())
    fireEvent.click(screen.getByRole('tab', { name: /todos/i }))

    // Libro
    fireEvent.click(await screen.findByRole('link', { name: /don quijote de la mancha/i }))
    expect(await screen.findByRole('heading', { name: /tus anotaciones/i })).toBeTruthy()

    // Nueva entrada: vacía → error
    fireEvent.click(screen.getByRole('button', { name: /guardar entrada/i }))
    expect((await screen.findByRole('alert')).textContent).toMatch(/escribe algo/i)

    // Nueva entrada válida
    fireEvent.change(screen.getByPlaceholderText(/escribe con tus palabras/i), {
      target: { value: 'Mi primera nota desde el test' },
    })
    fireEvent.click(screen.getByRole('button', { name: /guardar entrada/i }))
    const NOTE = { selector: 'p.entry__body' }
    const note = (await screen.findByText('Mi primera nota desde el test', NOTE)).closest('article')

    // Publicarla
    fireEvent.click(within(note).getByRole('button', { name: /publicar/i }))
    await waitFor(() =>
      expect(
        within(screen.getByText('Mi primera nota desde el test', NOTE).closest('article')).getByText(
          'Pública',
        ),
      ).toBeTruthy(),
    )

    // Perfil público
    fireEvent.click(screen.getByRole('link', { name: /mi perfil/i }))
    expect(await screen.findByText('@rehus')).toBeTruthy()
    expect(await screen.findByText('Mi primera nota desde el test', NOTE)).toBeTruthy()
    // La nota privada de ejemplo NO debe aparecer
    expect(screen.queryByText(/sancho funciona como ancla/i)).toBeNull()
  })

  it('redirige a /entrar si no hay sesión', async () => {
    renderApp('/biblioteca')
    expect(await screen.findByRole('heading', { name: /crea tu diario/i })).toBeTruthy()
  })

  it('muestra 404 en rutas desconocidas', async () => {
    renderApp('/no-existe')
    expect(await screen.findByRole('heading', { name: /esta página no existe/i })).toBeTruthy()
  })

  it('edita, borra con confirmación, registra progreso y fechas, y borra la cuenta', async () => {
    renderApp('/')
    fireEvent.click(await screen.findByRole('button', { name: /probar con libros de ejemplo/i }))
    expect(await screen.findByRole('heading', { name: /tu biblioteca/i })).toBeTruthy()
    expect(document.title).toMatch(/Tu biblioteca/)

    fireEvent.click(await screen.findByRole('link', { name: /don quijote de la mancha/i }))
    await screen.findByRole('heading', { name: /tus anotaciones/i })

    // Editar una entrada
    const sancho = (
      await screen.findByText(/sancho funciona como ancla/i, { selector: 'p.entry__body' })
    ).closest('article')
    fireEvent.click(within(sancho).getByRole('button', { name: /editar/i }))
    fireEvent.change(within(sancho).getByLabelText(/texto de la entrada/i), {
      target: { value: 'Texto corregido' },
    })
    fireEvent.click(within(sancho).getByRole('button', { name: /guardar cambios/i }))
    expect(await screen.findByText('Texto corregido', { selector: 'p.entry__body' })).toBeTruthy()

    // Borrar pide confirmación y Cancelar no borra
    const note = screen.getByText('Texto corregido', { selector: 'p.entry__body' }).closest('article')
    fireEvent.click(within(note).getByRole('button', { name: /^borrar$/i }))
    fireEvent.click(within(note).getByRole('button', { name: /cancelar/i }))
    expect(screen.getByText('Texto corregido', { selector: 'p.entry__body' })).toBeTruthy()
    fireEvent.click(within(note).getByRole('button', { name: /^borrar$/i }))
    fireEvent.click(within(note).getByRole('button', { name: /sí, borrar/i }))
    await waitFor(() =>
      expect(screen.queryByText('Texto corregido', { selector: 'p.entry__body' })).toBeNull(),
    )

    // Progreso: páginas totales y actual
    const total = screen.getByLabelText(/páginas del libro/i)
    fireEvent.change(total, { target: { value: '200' } })
    fireEvent.blur(total)
    const current = await screen.findByLabelText(/página actual/i)
    fireEvent.change(current, { target: { value: '50' } })
    fireEvent.blur(current)
    expect(await screen.findByText('25 %')).toBeTruthy()

    // Pasar a «Leído» fija fecha de fin y completa el progreso
    fireEvent.change(screen.getByLabelText(/^estado/i), { target: { value: 'leido' } })
    expect(await screen.findByText('100 %')).toBeTruthy()
    expect(screen.getByText(/terminado el/i)).toBeTruthy()

    // Borrar la cuenta exige escribir el usuario
    fireEvent.click(screen.getByRole('link', { name: /ajustes/i }))
    const del = await screen.findByRole('button', { name: /borrar mi cuenta y mis datos/i })
    expect(del.disabled).toBe(true)
    fireEvent.change(screen.getByLabelText(/escribe tu nombre de usuario/i), { target: { value: 'lector' } })
    expect(del.disabled).toBe(false)
    fireEvent.click(del)
    expect(await screen.findByRole('heading', { level: 1, name: /cada página deja huella/i })).toBeTruthy()
    expect(localStorage.getItem('marginalia:v1')).toBeNull()
  })

  it('muestra la meta anual en la biblioteca', async () => {
    renderApp('/')
    fireEvent.click(await screen.findByRole('button', { name: /probar con libros de ejemplo/i }))
    await screen.findByRole('heading', { name: /tu biblioteca/i })
    fireEvent.click(screen.getByRole('link', { name: /ajustes/i }))
    fireEvent.change(await screen.findByLabelText(/meta de libros leídos/i), { target: { value: '12' } })
    fireEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))
    await screen.findByText(/cambios guardados/i)
    fireEvent.click(screen.getByRole('link', { name: /biblioteca/i }))
    expect(await screen.findByText(/1 de 12 libros leídos en/i)).toBeTruthy()
  })

  it('la página de nueva contraseña explica qué hacer cuando no hay sesión de recuperación', async () => {
    renderApp('/restablecer')
    expect(await screen.findByRole('heading', { name: /nueva contraseña/i })).toBeTruthy()
    expect(screen.getByText(/no hay contraseñas/i)).toBeTruthy()
  })
})
