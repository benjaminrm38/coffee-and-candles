// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signInWithPassword: vi.fn(),
}))
vi.mock('../src/lib/supabase.js', () => ({ isSupabaseConfigured: true, supabase: { auth } }))

const { supabaseStore } = await import('../src/data/supabaseStore.js')

describe('supabaseStore.auth (con cliente simulado)', () => {
  it('pide el enlace de recuperación con la dirección de vuelta correcta', async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null })
    await supabaseStore.auth.requestPasswordReset('ana@correo.com')
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('ana@correo.com', {
      redirectTo: `${window.location.origin}/restablecer`,
    })
  })
  it('cambia la contraseña con updateUser', async () => {
    auth.updateUser.mockResolvedValue({ error: null })
    await supabaseStore.auth.updatePassword('nueva-clave-123')
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'nueva-clave-123' })
  })
  it('traduce los errores de Supabase al castellano', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { message: 'Invalid login credentials' } })
    await expect(supabaseStore.auth.signIn('a@b.com', 'mala')).rejects.toThrow(/incorrectos/)
    auth.updateUser.mockResolvedValue({
      error: { message: 'New password should be different from the old password.' },
    })
    await expect(supabaseStore.auth.updatePassword('igual')).rejects.toThrow(/distinta/)
  })
})
