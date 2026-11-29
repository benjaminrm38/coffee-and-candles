// Almacén en el navegador (localStorage). Se usa en MODO DEMO, cuando no hay Supabase configurado.
// Expone exactamente la misma interfaz que supabaseStore.js para poder intercambiarlos.
import { normalizeGoal } from '../lib/readingStatus.js'
import { planImport } from '../lib/importBooks.js'
import { safeStorage } from '../lib/safeStorage.js'
import { newId, normalizePage, normalizeRating, slugifyUsername } from '../lib/utils.js'
import { DEMO_BOOKS } from './demoSeed.js'

const DB_KEY = 'coffee-and-candles:v1'
const SESSION_KEY = 'coffee-and-candles:session'
const LOCAL_ID = 'local-user'
const listeners = new Set()

const storage = () => safeStorage
const now = () => new Date().toISOString()

function readDb() {
  try {
    const parsed = JSON.parse(storage().getItem(DB_KEY) ?? '{}')
    return { profile: null, books: [], entries: [], ...parsed }
  } catch {
    return { profile: null, books: [], entries: [] }
  }
}
const writeDb = (db) => storage().setItem(DB_KEY, JSON.stringify(db))

function readSession() {
  try {
    return JSON.parse(storage().getItem(SESSION_KEY) ?? 'null')
  } catch {
    return null
  }
}
const emit = (session) => listeners.forEach((cb) => cb(session))

async function enter(email) {
  const clean = String(email ?? '').trim().toLowerCase()
  if (!clean || !clean.includes('@')) throw new Error('Escribe un correo con formato válido (por ejemplo, ana@correo.com).')
  const session = { user: { id: LOCAL_ID, email: clean } }
  storage().setItem(SESSION_KEY, JSON.stringify(session))
  const db = readDb()
  if (!db.profile) {
    const name = clean.split('@')[0]
    db.profile = { id: LOCAL_ID, username: slugifyUsername(name), displayName: name, bio: '', readingGoal: null }
    writeDb(db)
  }
  emit(session)
  return session
}

export const localStore = {
  mode: 'local',

  auth: {
    async getSession() {
      return readSession()
    },
    onAuthChange(cb) {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    async signUp(email) {
      await enter(email)
      return { needsConfirmation: false }
    },
    async signIn(email) {
      await enter(email)
    },
    async signOut() {
      storage().removeItem(SESSION_KEY)
      emit(null)
    },
  },

  profiles: {
    async get() {
      return readDb().profile
    },
    async getByUsername(username) {
      const p = readDb().profile
      return p && p.username === username ? p : null
    },
    async update(_userId, patch) {
      const db = readDb()
      const next = { ...db.profile }
      if (patch.username !== undefined) next.username = slugifyUsername(patch.username)
      if (patch.displayName !== undefined) next.displayName = patch.displayName.trim().slice(0, 60)
      if (patch.bio !== undefined) next.bio = patch.bio.trim().slice(0, 280)
      if (patch.readingGoal !== undefined) next.readingGoal = normalizeGoal(patch.readingGoal)
      db.profile = next
      writeDb(db)
      return next
    },
  },

  books: {
    async list() {
      return readDb().books.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async get(id) {
      return readDb().books.find((b) => b.id === id) ?? null
    },
    async add(userId, data) {
      const db = readDb()
      const existing = data.olKey ? db.books.find((b) => b.olKey === data.olKey) : null
      if (existing) return existing
      const book = {
        id: newId(),
        userId,
        olKey: data.olKey ?? null,
        title: data.title,
        authors: data.authors ?? [],
        coverUrl: data.coverUrl ?? null,
        year: data.year ?? null,
        pages: data.pages ?? null,
        currentPage: null,
        status: data.status ?? 'quiero_leer',
        rating: null,
        startedAt: null,
        finishedAt: null,
        createdAt: now(),
      }
      db.books.push(book)
      writeDb(db)
      return book
    },
    async update(id, patch) {
      const db = readDb()
      const i = db.books.findIndex((b) => b.id === id)
      if (i === -1) throw new Error('No se encontró el libro.')
      const next = { ...db.books[i], ...patch }
      if ('rating' in patch) next.rating = normalizeRating(patch.rating)
      if ('pages' in patch) next.pages = normalizePage(patch.pages)
      if ('currentPage' in patch) next.currentPage = normalizePage(patch.currentPage)
      db.books[i] = next
      writeDb(db)
      return next
    },
    async remove(id) {
      const db = readDb()
      db.books = db.books.filter((b) => b.id !== id)
      db.entries = db.entries.filter((e) => e.bookId !== id)
      writeDb(db)
    },
  },

  entries: {
    async listByBook(bookId) {
      return readDb()
        .entries.filter((e) => e.bookId === bookId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async listAll() {
      return readDb().entries
    },
    async add(userId, data) {
      const body = String(data.body ?? '').trim()
      if (!body) throw new Error('Escribe algo antes de guardar la entrada.')
      const db = readDb()
      const entry = {
        id: newId(),
        userId,
        bookId: data.bookId,
        kind: data.kind ?? 'nota',
        body,
        page: normalizePage(data.page),
        visibility: data.visibility ?? 'privada',
        createdAt: now(),
        updatedAt: now(),
      }
      db.entries.push(entry)
      writeDb(db)
      return entry
    },
    async update(id, patch) {
      const db = readDb()
      const i = db.entries.findIndex((e) => e.id === id)
      if (i === -1) throw new Error('No se encontró la entrada.')
      const next = { ...db.entries[i], ...patch, updatedAt: now() }
      if ('body' in patch) {
        next.body = String(patch.body ?? '').trim()
        if (!next.body) throw new Error('El texto de la entrada no puede quedar vacío.')
      }
      if ('page' in patch) next.page = normalizePage(patch.page)
      db.entries[i] = next
      writeDb(db)
      return next
    },
    async remove(id) {
      const db = readDb()
      db.entries = db.entries.filter((e) => e.id !== id)
      writeDb(db)
    },
  },

  publicFeed: {
    async listByUsername(username) {
      const db = readDb()
      if (!db.profile || db.profile.username !== username) return []
      return db.entries
        .filter((e) => e.visibility === 'publica')
        .map((e) => {
          const book = db.books.find((b) => b.id === e.bookId)
          return { ...e, bookTitle: book?.title ?? '', bookAuthors: book?.authors ?? [], bookCoverUrl: book?.coverUrl ?? null }
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
  },

  /** Importa un plan ya calculado por planImport(): libros y entradas con sus fechas originales. */
  async importPlan(userId, plan) {
    const db = readDb()
    db.books.push(...plan.nuevosLibros.map((b) => ({ ...b, userId, id: b.id })))
    db.entries.push(...plan.nuevasEntradas.map((e) => ({ ...e, userId })))
    writeDb(db)
    return { libros: plan.nuevosLibros.length, entradas: plan.nuevasEntradas.length, omitidos: plan.omitidos }
  },

  /** Solo existe en modo demo: carga libros y entradas de ejemplo para probar la app. */
  async seedDemo(userId = LOCAL_ID) {
    const db = readDb()
    if (db.books.length > 0) return
    DEMO_BOOKS.forEach((demo, index) => {
      const bookId = newId()
      const created = new Date(Date.now() - (DEMO_BOOKS.length - index) * 86_400_000).toISOString()
      db.books.push({
        id: bookId,
        userId,
        olKey: null,
        title: demo.title,
        authors: demo.authors,
        coverUrl: null,
        year: demo.year,
        pages: null,
        currentPage: null,
        status: demo.status,
        rating: demo.rating ?? null,
        startedAt: demo.status === 'quiero_leer' ? null : created.slice(0, 10),
        finishedAt: demo.status === 'leido' ? created.slice(0, 10) : null,
        createdAt: created,
      })
      demo.entries.forEach((e, j) => {
        db.entries.push({
          id: newId(),
          userId,
          bookId,
          kind: e.kind,
          body: e.body,
          page: e.page ?? null,
          visibility: e.visibility,
          createdAt: new Date(new Date(created).getTime() + j * 3_600_000).toISOString(),
          updatedAt: created,
        })
      })
    })
    writeDb(db)
  },

  /** Borra todos los datos locales (para el botón de reinicio en ajustes). */
  async resetAll() {
    storage().removeItem(DB_KEY)
  },

  account: {
    /** Borra la cuenta y todos sus datos. En modo demo equivale a vaciar el navegador. */
    async remove() {
      storage().removeItem(DB_KEY)
      storage().removeItem(SESSION_KEY)
      emit(null)
    },
  },
}
