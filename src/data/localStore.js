// Almacén en el navegador (localStorage). Se usa en MODO DEMO, cuando no hay Supabase configurado.
// Expone exactamente la misma interfaz que supabaseStore.js para poder intercambiarlos.
import { normalizeGoal } from '../lib/readingStatus.js'
import { normalizeReadingSessionInput } from '../lib/readingSessions.js'
import { safeStorage } from '../lib/safeStorage.js'
import { newId, normalizePage, normalizeRating, slugifyUsername } from '../lib/utils.js'
import { DEMO_BOOKS } from './demoSeed.js'

const DB_KEY = 'coffee-and-candles:v1'
const LEGACY_DB_KEY = 'marginalia:v1' // Se conserva para migrar datos de versiones anteriores.
const SESSION_KEY = 'coffee-and-candles:session'
const LEGACY_SESSION_KEY = 'marginalia:session'
const LOCAL_ID = 'local-user'
const listeners = new Set()

const storage = () => safeStorage
const now = () => new Date().toISOString()

function readDb() {
  try {
    const raw = storage().getItem(DB_KEY) ?? storage().getItem(LEGACY_DB_KEY) ?? '{}'
    const parsed = JSON.parse(raw)
    return { profile: null, books: [], entries: [], readingSessions: [], ...parsed }
  } catch {
    return { profile: null, books: [], entries: [] }
  }
}
const writeDb = (db) => storage().setItem(DB_KEY, JSON.stringify(db))

function readSession() {
  try {
    return JSON.parse(storage().getItem(SESSION_KEY) ?? storage().getItem(LEGACY_SESSION_KEY) ?? 'null')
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
    db.profile = { id: LOCAL_ID, username: slugifyUsername(name), displayName: name, bio: '', readingGoal: null, avatarUrl: null, coverUrl: null, favoriteQuote: '', accent: 'brass', favoriteGenres: [], readerMood: '', featuredBookIds: [] }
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
      for (const key of ['avatarUrl', 'coverUrl', 'favoriteQuote', 'accent', 'readerMood']) {
        if (patch[key] !== undefined) next[key] = key === 'favoriteQuote' ? String(patch[key] ?? '').trim().slice(0, 180) : patch[key]
      }
      if (patch.favoriteGenres !== undefined) next.favoriteGenres = Array.isArray(patch.favoriteGenres) ? patch.favoriteGenres.slice(0, 8) : []
      if (patch.featuredBookIds !== undefined) next.featuredBookIds = Array.isArray(patch.featuredBookIds) ? patch.featuredBookIds.slice(0, 6) : []
      db.profile = next
      writeDb(db)
      return next
    },
    async uploadImage(_userId, blob, kind = 'avatar') {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
        reader.readAsDataURL(blob)
      })
      const db = readDb()
      db.profile = { ...db.profile, [kind === 'cover' ? 'coverUrl' : 'avatarUrl']: dataUrl }
      writeDb(db)
      return db.profile
    },
    async removeImage(_userId, kind = 'avatar') {
      return this.update(_userId, { [kind === 'cover' ? 'coverUrl' : 'avatarUrl']: null })
    },
  },

  books: {
    async list() {
      return readDb().books.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async listFeatured(userId, ids = []) {
      const wanted = new Set(ids)
      return readDb().books.filter((book) => book.userId === userId && wanted.has(book.id))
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
      db.readingSessions = (db.readingSessions ?? []).filter((session) => session.bookId !== id)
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

  readingSessions: {
    async listByBook(userId, bookId) {
      return (readDb().readingSessions ?? []).filter((session) => session.userId === userId && session.bookId === bookId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    },
    async listAll(userId) {
      return (readDb().readingSessions ?? []).filter((session) => session.userId === userId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    },
    async add(userId, bookId, input) {
      const { durationSeconds, pagesRead } = normalizeReadingSessionInput(input.durationSeconds, input.pagesRead)
      const db = readDb()
      const book = db.books.find((item) => item.id === bookId && item.userId === userId)
      if (!book) throw new Error('No se encontró el libro en tu biblioteca.')
      const currentPage = Number(book.currentPage) || 0
      if (book.pages && pagesRead > Math.max(0, book.pages - currentPage)) throw new Error('Las páginas indicadas superan las páginas restantes del libro.')
      if (pagesRead > 0) book.currentPage = currentPage + pagesRead
      db.readingSessions ??= []
      const session = { id: newId(), userId, bookId, durationSeconds, pagesRead, createdAt: now() }
      db.readingSessions.push(session)
      writeDb(db)
      return session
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

  social: {
    async feed(userId) {
      const db = readDb()
      const posts = db.socialPosts ?? []
      const likes = db.socialLikes ?? []
      const comments = db.socialComments ?? []
      const follows = db.socialFollows ?? []
      return posts.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((post) => ({
        ...post,
        author: post.userId === db.profile?.id ? db.profile : { username: post.username, displayName: post.displayName, bio: '' },
        liked: likes.some((like) => like.postId === post.id && like.userId === userId),
        likeCount: likes.filter((like) => like.postId === post.id).length,
        comments: comments.filter((comment) => comment.postId === post.id).sort((a,b) => a.createdAt.localeCompare(b.createdAt)),
        following: follows.some((follow) => follow.followingId === post.userId && follow.followerId === userId),
      }))
    },
    async createPost(userId, body, profile) {
      const text = String(body ?? '').trim()
      if (!text) throw new Error('Escribe algo antes de publicar.')
      if (text.length > 1200) throw new Error('La publicación no puede superar los 1200 caracteres.')
      const db = readDb(); db.socialPosts ??= []
      const post = { id: newId(), userId, username: profile?.username ?? 'lector', displayName: profile?.displayName ?? 'Lector', body: text, createdAt: now() }
      db.socialPosts.unshift(post); writeDb(db); return post
    },
    async toggleLike(userId, postId) {
      const db = readDb(); db.socialLikes ??= []
      const index = db.socialLikes.findIndex((like) => like.postId === postId && like.userId === userId)
      if (index >= 0) db.socialLikes.splice(index, 1); else db.socialLikes.push({ id: newId(), postId, userId })
      writeDb(db)
    },
    async addComment(userId, postId, body, profile) {
      const text = String(body ?? '').trim()
      if (!text) throw new Error('Escribe un comentario.')
      const db = readDb(); db.socialComments ??= []
      const comment = { id: newId(), postId, userId, username: profile?.username ?? 'lector', displayName: profile?.displayName ?? 'Lector', body: text.slice(0, 500), createdAt: now() }
      db.socialComments.push(comment); writeDb(db); return comment
    },
    async toggleFollow(userId, targetId) {
      const db = readDb(); db.socialFollows ??= []
      const index = db.socialFollows.findIndex((f) => f.followerId === userId && f.followingId === targetId)
      if (index >= 0) db.socialFollows.splice(index, 1); else db.socialFollows.push({ followerId: userId, followingId: targetId })
      writeDb(db)
    },
    async listClubs(userId) {
      const db = readDb(); db.clubs ??= []; db.clubMembers ??= []
      return db.clubs.map((club) => ({ ...club, memberCount: db.clubMembers.filter((m) => m.clubId === club.id).length, joined: db.clubMembers.some((m) => m.clubId === club.id && m.userId === userId) }))
    },
    async createClub(userId, profile, data) {
      const name = String(data.name ?? '').trim(); if (!name) throw new Error('Pon un nombre al club.')
      const db = readDb(); db.clubs ??= []; db.clubMembers ??= []
      const club = { id: newId(), name: name.slice(0, 70), description: String(data.description ?? '').trim().slice(0, 360), createdAt: now(), ownerId: userId, ownerName: profile?.displayName || profile?.username || 'Lector' }
      db.clubs.unshift(club); db.clubMembers.push({ clubId: club.id, userId }); writeDb(db); return club
    },
    async toggleClub(userId, clubId) {
      const db = readDb(); db.clubMembers ??= []; const i = db.clubMembers.findIndex((m) => m.clubId === clubId && m.userId === userId)
      if (i >= 0) db.clubMembers.splice(i, 1); else db.clubMembers.push({ clubId, userId }); writeDb(db)
    },
    async listEvents(userId) {
      const db = readDb(); db.literaryEvents ??= []; db.eventAttendees ??= []
      return db.literaryEvents.slice().sort((a,b) => a.startsAt.localeCompare(b.startsAt)).map((event) => ({ ...event, attendeeCount: db.eventAttendees.filter((x) => x.eventId === event.id).length, attending: db.eventAttendees.some((x) => x.eventId === event.id && x.userId === userId) }))
    },
    async createEvent(userId, profile, data) {
      const title = String(data.title ?? '').trim(); if (!title || !data.startsAt) throw new Error('Indica un título y una fecha para el encuentro.')
      const db = readDb(); db.literaryEvents ??= []; db.eventAttendees ??= []
      const event = { id: newId(), title: title.slice(0, 90), description: String(data.description ?? '').trim().slice(0, 500), startsAt: new Date(data.startsAt).toISOString(), creatorId: userId, creatorName: profile?.displayName || profile?.username || 'Lector' }
      db.literaryEvents.push(event); db.eventAttendees.push({ eventId: event.id, userId }); writeDb(db); return event
    },
    async toggleEvent(userId, eventId) {
      const db = readDb(); db.eventAttendees ??= []; const i = db.eventAttendees.findIndex((x) => x.eventId === eventId && x.userId === userId)
      if (i >= 0) db.eventAttendees.splice(i, 1); else db.eventAttendees.push({ eventId, userId }); writeDb(db)
    },
    async inbox(userId) {
      const db = readDb(); return (db.directMessages ?? []).filter((m) => m.senderId === userId || m.recipientId === userId).sort((a,b) => a.createdAt.localeCompare(b.createdAt))
    },
    async sendMessage(userId, profile, recipientUsername, body) {
      const text = String(body ?? '').trim(); if (!text) throw new Error('Escribe un mensaje.')
      const db = readDb(); const recipient = db.profiles?.find((p) => p.username === recipientUsername) || (db.profile?.username === recipientUsername ? db.profile : null)
      if (!recipient || recipient.id === userId) throw new Error('No se encuentra ese lector. En modo demo solo puedes escribir a perfiles disponibles en este navegador.')
      db.directMessages ??= []; const message = { id: newId(), senderId: userId, senderName: profile?.displayName || profile?.username || 'Lector', recipientId: recipient.id, recipientUsername, body: text.slice(0, 1000), createdAt: now() }; db.directMessages.push(message); writeDb(db); return message
    },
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
