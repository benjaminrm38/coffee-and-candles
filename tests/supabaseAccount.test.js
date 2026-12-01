// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const supabaseMocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  signOut: vi.fn(),
  removeImages: vi.fn(),
  rpc: vi.fn(),
  storageFrom: vi.fn(),
}))
vi.mock('../src/lib/supabase.js', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: { getUser: supabaseMocks.getUser, signOut: supabaseMocks.signOut },
    storage: { from: supabaseMocks.storageFrom },
    rpc: supabaseMocks.rpc,
  },
}))

const { supabaseStore } = await import('../src/data/supabaseStore.js')

describe('supabaseStore.account.remove', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabaseMocks.getUser.mockResolvedValue({ data: { user: { id: 'reader-123' } }, error: null })
    supabaseMocks.removeImages.mockResolvedValue({ error: null })
    supabaseMocks.storageFrom.mockReturnValue({ remove: supabaseMocks.removeImages })
    supabaseMocks.rpc.mockResolvedValue({ error: null })
    supabaseMocks.signOut.mockResolvedValue({ error: null })
  })

  it('retira avatar y portada antes de borrar la cuenta y cerrar sesión', async () => {
    await supabaseStore.account.remove()
    expect(supabaseMocks.storageFrom).toHaveBeenCalledWith('avatars')
    expect(supabaseMocks.removeImages).toHaveBeenCalledWith([
      'reader-123/avatar.webp',
      'reader-123/cover.webp',
    ])
    expect(supabaseMocks.rpc).toHaveBeenCalledWith('delete_my_account')
    expect(supabaseMocks.removeImages.mock.invocationCallOrder[0]).toBeLessThan(
      supabaseMocks.rpc.mock.invocationCallOrder[0],
    )
    expect(supabaseMocks.signOut).toHaveBeenCalledTimes(1)
  })

  it('detiene el borrado de la cuenta si falla la retirada de imágenes', async () => {
    supabaseMocks.removeImages.mockResolvedValue({ error: { message: 'storage unavailable' } })
    await expect(supabaseStore.account.remove()).rejects.toThrow('storage unavailable')
    expect(supabaseMocks.rpc).not.toHaveBeenCalled()
  })
})
