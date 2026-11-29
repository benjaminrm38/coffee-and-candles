// Almacén en Supabase (Postgres + Auth). Misma interfaz que localStore.js.
// La seguridad real la imponen las políticas RLS de supabase/schema.sql, no este código.
import { supabase } from '../lib/supabase.js'
import { normalizeGoal } from '../lib/readingStatus.js'
import { normalizePage, normalizeRating } from '../lib/utils.js'

function check(error) {
  if (!error) return
  if (error.code === '23505') throw new Error('Ese nombre de usuario ya está en uso. Prueba con otro.')
  if (error.message?.toLowerCase().includes('invalid login')) throw new Error('Correo o contraseña incorrectos.')
  throw new Error(error.message)
}

const toSession = (session) => (session?.user ? { user: { id: session.user.id, email: session.user.email } } : null)

const toProfile = (r) => (r ? { id: r.id, username: r.username, displayName: r.display_name ?? '', bio: r.bio ?? '', readingGoal: r.reading_goal ?? null } : null)

const toBook = (r) => ({
  id: r.id,
  userId: r.user_id,
  olKey: r.ol_key,
  title: r.title,
  authors: r.authors ?? [],
  coverUrl: r.cover_url,
  year: r.year,
  pages: r.pages,
  currentPage: r.current_page,
  status: r.status,
  rating: r.rating,
  startedAt: r.started_at,
  finishedAt: r.finished_at,
  createdAt: r.created_at,
})

const toEntry = (r) => ({
  id: r.id,
  userId: r.user_id,
  bookId: r.book_id,
  kind: r.kind,
  body: r.body,
  page: r.page,
  visibility: r.visibility,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const toPublicEntry = (r) => ({
  id: r.id,
  bookId: r.book_id,
  kind: r.kind,
  body: r.body,
  page: r.page,
  createdAt: r.created_at,
  bookTitle: r.book_title,
  bookAuthors: r.book_authors ?? [],
  bookCoverUrl: r.book_cover_url,
})

const BOOK_COLUMNS = {
  status: 'status',
  rating: 'rating',
  startedAt: 'started_at',
  finishedAt: 'finished_at',
  pages: 'pages',
  currentPage: 'current_page',
}

export const supabaseStore = {
  mode: 'supabase',

  auth: {
    async getSession() {
      const { data, error } = await supabase.auth.getSession()
      check(error)
      return toSession(data.session)
    },
    onAuthChange(cb) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => cb(toSession(session)))
      return () => data.subscription.unsubscribe()
    },
    async signUp(email, password) {
      const { data, error } = await supabase.auth.signUp({ email, password })
      check(error)
      return { needsConfirmation: !data.session }
    },
    async signIn(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      check(error)
    },
    async signOut() {
      const { error } = await supabase.auth.signOut()
      check(error)
    },
  },

  profiles: {
    async get(userId) {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
      check(error)
      return toProfile(data)
    },
    async getByUsername(username) {
      const { data, error } = await supabase.from('profiles').select('*').eq('username', username).maybeSingle()
      check(error)
      return toProfile(data)
    },
    async update(userId, patch) {
      const row = {}
      if (patch.username !== undefined) row.username = patch.username.trim().toLowerCase()
      if (patch.displayName !== undefined) row.display_name = patch.displayName.trim().slice(0, 60)
      if (patch.bio !== undefined) row.bio = patch.bio.trim().slice(0, 280)
      if (patch.readingGoal !== undefined) row.reading_goal = normalizeGoal(patch.readingGoal)
      const { data, error } = await supabase.from('profiles').update(row).eq('id', userId).select().single()
      check(error)
      return toProfile(data)
    },
  },

  books: {
    async list(userId) {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      check(error)
      return data.map(toBook)
    },
    async get(id) {
      const { data, error } = await supabase.from('books').select('*').eq('id', id).maybeSingle()
      check(error)
      return data ? toBook(data) : null
    },
    async add(userId, book) {
      if (book.olKey) {
        const { data: existing } = await supabase
          .from('books')
          .select('*')
          .eq('user_id', userId)
          .eq('ol_key', book.olKey)
          .maybeSingle()
        if (existing) return toBook(existing)
      }
      const { data, error } = await supabase
        .from('books')
        .insert({
          user_id: userId,
          ol_key: book.olKey ?? null,
          title: book.title,
          authors: book.authors ?? [],
          cover_url: book.coverUrl ?? null,
          year: book.year ?? null,
          pages: book.pages ?? null,
          status: book.status ?? 'quiero_leer',
        })
        .select()
        .single()
      check(error)
      return toBook(data)
    },
    async update(id, patch) {
      const row = {}
      for (const [key, column] of Object.entries(BOOK_COLUMNS)) {
        if (key in patch) row[column] = patch[key]
      }
      if ('rating' in patch) row.rating = normalizeRating(patch.rating)
      if ('pages' in patch) row.pages = normalizePage(patch.pages)
      if ('currentPage' in patch) row.current_page = normalizePage(patch.currentPage)
      const { data, error } = await supabase.from('books').update(row).eq('id', id).select().single()
      check(error)
      return toBook(data)
    },
    async remove(id) {
      const { error } = await supabase.from('books').delete().eq('id', id)
      check(error)
    },
  },

  entries: {
    async listByBook(bookId) {
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('book_id', bookId)
        .order('created_at', { ascending: false })
      check(error)
      return data.map(toEntry)
    },
    async listAll(userId) {
      const { data, error } = await supabase.from('entries').select('*').eq('user_id', userId)
      check(error)
      return data.map(toEntry)
    },
    async add(userId, entry) {
      const body = String(entry.body ?? '').trim()
      if (!body) throw new Error('Escribe algo antes de guardar la entrada.')
      const { data, error } = await supabase
        .from('entries')
        .insert({
          user_id: userId,
          book_id: entry.bookId,
          kind: entry.kind ?? 'nota',
          body,
          page: normalizePage(entry.page),
          visibility: entry.visibility ?? 'privada',
        })
        .select()
        .single()
      check(error)
      return toEntry(data)
    },
    async update(id, patch) {
      const row = {}
      if ('body' in patch) {
        row.body = String(patch.body ?? '').trim()
        if (!row.body) throw new Error('El texto de la entrada no puede quedar vacío.')
      }
      if ('kind' in patch) row.kind = patch.kind
      if ('visibility' in patch) row.visibility = patch.visibility
      if ('page' in patch) row.page = normalizePage(patch.page)
      const { data, error } = await supabase.from('entries').update(row).eq('id', id).select().single()
      check(error)
      return toEntry(data)
    },
    async remove(id) {
      const { error } = await supabase.from('entries').delete().eq('id', id)
      check(error)
    },
  },

  publicFeed: {
    async listByUsername(username) {
      const { data, error } = await supabase
        .from('public_entries')
        .select('*')
        .eq('username', username)
        .order('created_at', { ascending: false })
      check(error)
      return data.map(toPublicEntry)
    },
  },

  /** Importa un plan ya calculado por planImport(), conservando las fechas originales.
   *  Los libros se insertan primero para obtener sus ids reales; las entradas se reenlazan a esos ids. */
  async importPlan(userId, plan) {
    const idMap = new Map()
    for (const b of plan.nuevosLibros) {
      const { data, error } = await supabase
        .from('books')
        .insert({
          user_id: userId,
          ol_key: b.olKey ?? null,
          title: b.title,
          authors: b.authors ?? [],
          cover_url: b.coverUrl ?? null,
          year: b.year ?? null,
          pages: b.pages ?? null,
          current_page: b.currentPage ?? null,
          status: b.status ?? 'quiero_leer',
          rating: b.rating ?? null,
          started_at: b.startedAt ?? null,
          finished_at: b.finishedAt ?? null,
          created_at: b.createdAt ?? undefined,
        })
        .select()
        .single()
      check(error)
      idMap.set(b.id, data.id)
    }
    const entradas = plan.nuevasEntradas.map((e) => ({
      user_id: userId,
      book_id: idMap.get(e.bookId) ?? e.bookId,
      kind: e.kind ?? 'nota',
      body: e.body,
      page: normalizePage(e.page),
      visibility: e.visibility ?? 'privada',
      created_at: e.createdAt ?? undefined,
    }))
    if (entradas.length) {
      const { error } = await supabase.from('entries').insert(entradas)
      check(error)
    }
    return { libros: plan.nuevosLibros.length, entradas: entradas.length, omitidos: plan.omitidos }
  },

  account: {
    /** Borra la cuenta y todos sus datos (función SQL delete_my_account) y cierra la sesión. */
    async remove() {
      const { error } = await supabase.rpc('delete_my_account')
      check(error)
      await supabase.auth.signOut()
    },
  },
}
