import { beforeEach, describe, expect, it } from 'vitest'
import { localStore as store } from '../src/data/localStore.js'

function installMemoryStorage() {
  const map = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k),
    },
  })
}

describe('localStore', () => {
  let user
  beforeEach(async () => {
    installMemoryStorage()
    await store.auth.signIn('Ana.Lopez@correo.com')
    user = (await store.auth.getSession()).user
  })

  it('crea sesión y perfil a partir del correo', async () => {
    const profile = await store.profiles.get(user.id)
    expect(profile.username).toBe('ana_lopez')
  })

  it('rechaza correos inválidos', async () => {
    await expect(store.auth.signIn('no-es-un-correo')).rejects.toThrow(/correo/i)
  })

  it('no duplica libros con la misma clave de Open Library', async () => {
    const a = await store.books.add(user.id, { olKey: '/works/OL1W', title: 'Uno' })
    const b = await store.books.add(user.id, { olKey: '/works/OL1W', title: 'Uno' })
    expect(b.id).toBe(a.id)
    expect(await store.books.list(user.id)).toHaveLength(1)
  })

  it('las entradas nacen privadas y no aparecen en el perfil público hasta publicarlas', async () => {
    const book = await store.books.add(user.id, { title: 'Libro' })
    const entry = await store.entries.add(user.id, { bookId: book.id, kind: 'nota', body: 'Hola', page: '12' })
    expect(entry.visibility).toBe('privada')
    expect(entry.page).toBe(12)
    expect(await store.publicFeed.listByUsername('ana_lopez')).toHaveLength(0)

    await store.entries.update(entry.id, { visibility: 'publica' })
    const feed = await store.publicFeed.listByUsername('ana_lopez')
    expect(feed).toHaveLength(1)
    expect(feed[0].bookTitle).toBe('Libro')
  })

  it('rechaza entradas vacías', async () => {
    const book = await store.books.add(user.id, { title: 'Libro' })
    await expect(store.entries.add(user.id, { bookId: book.id, body: '   ' })).rejects.toThrow()
  })

  it('guarda una sesión, suma páginas al libro y la borra en cascada', async () => {
    const book = await store.books.add(user.id, { title: 'Libro', pages: 100 })
    await store.books.update(book.id, { currentPage: 20 })
    const session = await store.readingSessions.add(user.id, book.id, { durationSeconds: 900, pagesRead: 12 })
    expect(session).toMatchObject({ durationSeconds: 900, pagesRead: 12, bookId: book.id })
    expect((await store.books.get(book.id)).currentPage).toBe(32)
    expect(await store.readingSessions.listAll(user.id)).toHaveLength(1)
    await store.books.remove(book.id)
    expect(await store.readingSessions.listAll(user.id)).toHaveLength(0)
  })

  it('al borrar un libro se borran sus entradas', async () => {
    const book = await store.books.add(user.id, { title: 'Libro' })
    await store.entries.add(user.id, { bookId: book.id, body: 'x' })
    await store.books.remove(book.id)
    expect(await store.entries.listAll()).toHaveLength(0)
  })

  it('la valoración se limita a 1-5 y se puede quitar', async () => {
    const book = await store.books.add(user.id, { title: 'Libro' })
    expect((await store.books.update(book.id, { rating: 4 })).rating).toBe(4)
    expect((await store.books.update(book.id, { rating: null })).rating).toBeNull()
  })

  it('seedDemo carga ejemplos una sola vez', async () => {
    await store.seedDemo(user.id)
    const first = (await store.books.list(user.id)).length
    await store.seedDemo(user.id)
    expect((await store.books.list(user.id)).length).toBe(first)
    expect(first).toBeGreaterThan(0)
  })

  it('edita el texto de una entrada y rechaza dejarlo vacío', async () => {
    const book = await store.books.add(user.id, { title: 'Libro' })
    const entry = await store.entries.add(user.id, { bookId: book.id, body: 'original' })
    const edited = await store.entries.update(entry.id, { body: '  corregido  ', page: '9' })
    expect(edited.body).toBe('corregido')
    expect(edited.page).toBe(9)
    await expect(store.entries.update(entry.id, { body: '   ' })).rejects.toThrow(/vacío/)
  })

  it('guarda progreso de lectura y meta anual', async () => {
    const book = await store.books.add(user.id, { title: 'Libro' })
    const updated = await store.books.update(book.id, { pages: '300', currentPage: '120' })
    expect(updated.pages).toBe(300)
    expect(updated.currentPage).toBe(120)
    const profile = await store.profiles.update(user.id, { readingGoal: '24' })
    expect(profile.readingGoal).toBe(24)
    expect((await store.profiles.update(user.id, { readingGoal: '0' })).readingGoal).toBeNull()
  })

  it('borrar la cuenta elimina datos y sesión', async () => {
    const book = await store.books.add(user.id, { title: 'Libro' })
    await store.entries.add(user.id, { bookId: book.id, body: 'x' })
    await store.account.remove(user.id)
    expect(await store.auth.getSession()).toBeNull()
    expect(await store.books.list(user.id)).toHaveLength(0)
  })

  it('funciona aunque localStorage esté bloqueado (memoria temporal)', async () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('bloqueado')
      },
    })
    await store.auth.signIn('privado@correo.com')
    const u = (await store.auth.getSession()).user
    const book = await store.books.add(u.id, { title: 'En memoria' })
    expect((await store.books.list(u.id)).some((b) => b.id === book.id)).toBe(true)
  })
})
