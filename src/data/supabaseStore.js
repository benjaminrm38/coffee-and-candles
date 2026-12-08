// Almacén en Supabase (Postgres + Auth). Misma interfaz que localStore.js.
// La seguridad real la imponen las políticas RLS de supabase/schema.sql, no este código.
import { supabase } from '../lib/supabase.js'
import { normalizeGoal } from '../lib/readingStatus.js'
import { normalizePage, normalizeRating } from '../lib/utils.js'
import { normalizeReadingSessionInput } from '../lib/readingSessions.js'

function check(error) {
  if (!error) return
  if (error.code === '23505') throw new Error('Ese nombre de usuario ya está en uso. Prueba con otro.')
  if (error.message?.toLowerCase().includes('invalid login')) throw new Error('Correo o contraseña incorrectos.')
  if (error.message?.toLowerCase().includes('password should be different')) throw new Error('La nueva contraseña debe ser distinta de la anterior.')
  throw new Error(error.message)
}

const toSession = (session) => (session?.user ? { user: { id: session.user.id, email: session.user.email } } : null)

const toProfile = (r) => (r ? { id: r.id, username: r.username, displayName: r.display_name ?? '', bio: r.bio ?? '', readingGoal: r.reading_goal ?? null, avatarUrl: r.avatar_url ?? null, coverUrl: r.cover_url ?? null, favoriteQuote: r.favorite_quote ?? '', accent: r.accent ?? 'brass', favoriteGenres: r.favorite_genres ?? [], readerMood: r.reader_mood ?? '', featuredBookIds: r.featured_book_ids ?? [] } : null)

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

const toReadingSession = (r) => ({ id: r.id, userId: r.user_id, bookId: r.book_id, durationSeconds: r.duration_seconds, pagesRead: r.pages_read, createdAt: r.created_at })

const isMissingReadingSessions = (error) => ['42P01', 'PGRST205', 'PGRST202'].includes(error?.code) && /reading_sessions|record_reading_session/i.test(`${error.message ?? ''} ${error.details ?? ''}`)

const readingSessionsMigrationHint = 'Para activar el Modo vela en Supabase, ejecuta supabase/reading-sessions.sql.'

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
    async signUp(email, password, captchaToken) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { captchaToken } })
      check(error)
      return { needsConfirmation: !data.session }
    },
    async signIn(email, password, captchaToken) {
      const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } })
      check(error)
    },
    async signOut() {
      const { error } = await supabase.auth.signOut()
      check(error)
    },
    async requestPasswordReset(email, captchaToken) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/restablecer`, captchaToken })
      check(error)
    },
    async updatePassword(password) {
      const { error } = await supabase.auth.updateUser({ password })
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
      if (patch.avatarUrl !== undefined) row.avatar_url = patch.avatarUrl
      if (patch.coverUrl !== undefined) row.cover_url = patch.coverUrl
      if (patch.favoriteQuote !== undefined) row.favorite_quote = String(patch.favoriteQuote ?? '').trim().slice(0, 180)
      if (patch.accent !== undefined && ['brass', 'wine', 'moss', 'blue'].includes(patch.accent)) row.accent = patch.accent
      if (patch.favoriteGenres !== undefined) row.favorite_genres = patch.favoriteGenres.slice(0, 8)
      if (patch.readerMood !== undefined) row.reader_mood = String(patch.readerMood ?? '').slice(0, 80)
      if (patch.featuredBookIds !== undefined) row.featured_book_ids = patch.featuredBookIds.slice(0, 6)
      const { data, error } = await supabase.from('profiles').update(row).eq('id', userId).select().single()
      check(error)
      return toProfile(data)
    },
    async uploadImage(userId, blob, kind = 'avatar') {
      const path = `${userId}/${kind}.webp`
      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/webp', cacheControl: '3600' })
      check(uploadError)
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      const field = kind === 'cover' ? 'coverUrl' : 'avatarUrl'
      return this.update(userId, { [field]: `${data.publicUrl}?v=${Date.now()}` })
    },
    async removeImage(userId, kind = 'avatar') {
      const path = `${userId}/${kind}.webp`
      const { error: removeError } = await supabase.storage.from('avatars').remove([path])
      check(removeError)
      const field = kind === 'cover' ? 'coverUrl' : 'avatarUrl'
      return this.update(userId, { [field]: null })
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
    async listFeatured(userId, ids = []) {
      if (!ids.length) return []
      const { data, error } = await supabase.from('books').select('*').eq('user_id', userId).in('id', ids)
      check(error)
      const byId = new Map(data.map((row) => [row.id, toBook(row)]))
      return ids.map((id) => byId.get(id)).filter(Boolean)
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

  readingSessions: {
    async listByBook(userId, bookId) {
      const { data, error } = await supabase.from('reading_sessions').select('*').eq('user_id', userId).eq('book_id', bookId).order('created_at', { ascending: false }).limit(20)
      if (isMissingReadingSessions(error)) return null
      check(error)
      return (data ?? []).map(toReadingSession)
    },
    async listAll(userId) {
      const { data, error } = await supabase.from('reading_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false })
      if (isMissingReadingSessions(error)) return null
      check(error)
      return (data ?? []).map(toReadingSession)
    },
    async add(userId, bookId, input) {
      const { durationSeconds, pagesRead } = normalizeReadingSessionInput(input.durationSeconds, input.pagesRead)
      const { data, error } = await supabase.rpc('record_reading_session', { p_book_id: bookId, p_duration_seconds: durationSeconds, p_pages_read: pagesRead })
      if (isMissingReadingSessions(error)) throw new Error(readingSessionsMigrationHint)
      check(error)
      const row = Array.isArray(data) ? data[0] : data
      return toReadingSession(row)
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

  social: {
    async feed(userId) {
      const [{ data, error }, { data: followed, error: followError }] = await Promise.all([
        supabase.from('social_posts').select('id,user_id,body,created_at,profiles!social_posts_user_id_fkey(username,display_name),social_likes(user_id),social_comments(id,user_id,body,created_at,profiles(username,display_name))').order('created_at', { ascending: false }).limit(60),
        supabase.from('social_follows').select('following_id').eq('follower_id', userId),
      ])
      check(error); check(followError)
      const followingIds = new Set((followed ?? []).map((row) => row.following_id))
      return (data ?? []).map((post) => ({
        id: post.id, userId: post.user_id, body: post.body, createdAt: post.created_at,
        author: { username: post.profiles?.username ?? 'lector', displayName: post.profiles?.display_name ?? 'Lector' },
        likeCount: post.social_likes?.length ?? 0, liked: (post.social_likes ?? []).some((like) => like.user_id === userId), following: followingIds.has(post.user_id),
        comments: (post.social_comments ?? []).map((comment) => ({ id: comment.id, userId: comment.user_id, body: comment.body, createdAt: comment.created_at, displayName: comment.profiles?.display_name ?? 'Lector', username: comment.profiles?.username ?? 'lector' })),
      }))
    },
    async createPost(userId, body) {
      const text = String(body ?? '').trim()
      if (!text) throw new Error('Escribe algo antes de publicar.')
      const { data, error } = await supabase.from('social_posts').insert({ user_id: userId, body: text }).select('id,user_id,body,created_at').single()
      check(error); return { id: data.id, userId: data.user_id, body: data.body, createdAt: data.created_at }
    },
    async toggleLike(userId, postId, liked) {
      const result = liked
        ? await supabase.from('social_likes').delete().eq('post_id', postId).eq('user_id', userId)
        : await supabase.from('social_likes').insert({ post_id: postId, user_id: userId })
      check(result.error)
    },
    async addComment(userId, postId, body) {
      const text = String(body ?? '').trim()
      if (!text) throw new Error('Escribe un comentario.')
      const { error } = await supabase.from('social_comments').insert({ post_id: postId, user_id: userId, body: text })
      check(error)
    },
    async removePost(postId) {
      const { error } = await supabase.from('social_posts').delete().eq('id', postId)
      check(error)
    },
    async removeComment(commentId) {
      const { error } = await supabase.from('social_comments').delete().eq('id', commentId)
      check(error)
    },
    async toggleFollow(userId, targetId, following) {
      const result = following
        ? await supabase.from('social_follows').delete().eq('follower_id', userId).eq('following_id', targetId)
        : await supabase.from('social_follows').insert({ follower_id: userId, following_id: targetId })
      check(result.error)
    },
    async listClubs(userId) {
      const { data, error } = await supabase.from('reading_clubs').select('*,club_members(user_id)').order('created_at', { ascending: false }); check(error)
      return (data ?? []).map((c) => ({ id:c.id, name:c.name, description:c.description, ownerId:c.owner_id, ownerName:c.owner_name, memberCount:c.club_members?.length ?? 0, joined:(c.club_members ?? []).some((m) => m.user_id === userId) }))
    },
    async createClub(userId, profile, data) {
      const { data: row, error } = await supabase.from('reading_clubs').insert({ owner_id:userId, name:String(data.name).trim(), description:String(data.description ?? '').trim(), owner_name:profile?.displayName || profile?.username || 'Lector' }).select().single(); check(error)
      const joined = await supabase.from('club_members').insert({ club_id:row.id, user_id:userId })
      if (joined.error) {
        // No dejes un club huérfano si falla la membresía inicial.
        await supabase.from('reading_clubs').delete().eq('id', row.id).eq('owner_id', userId)
        check(joined.error)
      }
      return { id:row.id, name:row.name, description:row.description }
    },
    async toggleClub(userId, clubId, joined) {
      const result = joined ? await supabase.from('club_members').delete().eq('club_id',clubId).eq('user_id',userId) : await supabase.from('club_members').insert({ club_id:clubId, user_id:userId }); check(result.error)
    },
    async listEvents(userId) {
      const { data, error } = await supabase.from('literary_events').select('*,event_attendees(user_id)').order('starts_at'); check(error)
      return (data ?? []).map((e) => ({ id:e.id, title:e.title, description:e.description, startsAt:e.starts_at, creatorName:e.creator_name, attendeeCount:e.event_attendees?.length ?? 0, attending:(e.event_attendees ?? []).some((a) => a.user_id === userId) }))
    },
    async createEvent(userId, profile, data) {
      const { data: row, error } = await supabase.from('literary_events').insert({ creator_id:userId, title:String(data.title).trim(), description:String(data.description ?? '').trim(), starts_at:new Date(data.startsAt).toISOString(), creator_name:profile?.displayName || profile?.username || 'Lector' }).select().single(); check(error)
      const joined = await supabase.from('event_attendees').insert({ event_id:row.id, user_id:userId })
      if (joined.error) {
        // Elimina el evento recién creado si no se pudo registrar al creador.
        await supabase.from('literary_events').delete().eq('id', row.id).eq('creator_id', userId)
        check(joined.error)
      }
      return { id:row.id, title:row.title, startsAt:row.starts_at }
    },
    async toggleEvent(userId, eventId, attending) {
      const result = attending ? await supabase.from('event_attendees').delete().eq('event_id',eventId).eq('user_id',userId) : await supabase.from('event_attendees').insert({ event_id:eventId, user_id:userId }); check(result.error)
    },
    async inbox(userId) {
      const { data, error } = await supabase.from('direct_messages').select('*').or(`sender_id.eq.${userId},recipient_id.eq.${userId}`).order('created_at'); check(error)
      return (data ?? []).map((m) => ({ id:m.id, senderId:m.sender_id, recipientId:m.recipient_id, recipientUsername:m.recipient_username, senderName:m.sender_name, body:m.body, createdAt:m.created_at }))
    },
    async sendMessage(userId, profile, recipientUsername, body) {
      const { data: recipient, error: profileError } = await supabase.from('profiles').select('id').eq('username',recipientUsername.trim().toLowerCase()).maybeSingle(); check(profileError)
      if (!recipient || recipient.id === userId) throw new Error('No se encuentra ese lector.')
      const { data, error } = await supabase.from('direct_messages').insert({ sender_id:userId, recipient_id:recipient.id, recipient_username:recipientUsername.trim().toLowerCase(), sender_name:profile?.displayName || profile?.username || 'Lector', body:String(body).trim() }).select().single(); check(error); return data
    },
  },

  account: {
    /** Borra las imágenes públicas propias y después la cuenta autenticada y sus registros (función SQL delete_my_account). */
    async remove(userId) {
      if (!userId) throw new Error('No se pudo identificar la cuenta que se va a borrar.')

      const { error: imageError } = await supabase.storage
        .from('avatars')
        .remove([userId + '/avatar.webp', userId + '/cover.webp'])
      check(imageError)

      const { error } = await supabase.rpc('delete_my_account')
      check(error)
      await supabase.auth.signOut()
    },
  },
}
