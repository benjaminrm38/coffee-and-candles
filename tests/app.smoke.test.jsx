// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../src/App.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'
afterEach(cleanup)
describe('configuración de Supabase', () => { it('explica cómo conectar Supabase cuando faltan credenciales', () => { render(<MemoryRouter><AuthProvider><App /></AuthProvider></MemoryRouter>); expect(screen.getByRole('heading', { name: /conecta tu proyecto de supabase/i })).toBeTruthy(); expect(screen.getByText(/VITE_SUPABASE_URL/)).toBeTruthy() }) })
