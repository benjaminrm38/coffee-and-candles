import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { isDemo, store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { isStaticDemo } from '../lib/env.js'
import { buildMarkdown, downloadFile } from '../lib/exportMarkdown.js'

async function prepareProfileImage(file, kind) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Selecciona un archivo de imagen válido.')
  if (file.size > 8 * 1024 * 1024) throw new Error('La imagen debe pesar menos de 8 MB.')
  const image = await createImageBitmap(file)
  const max = kind === 'cover' ? 1600 : 640
  const scale = Math.min(1, max / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  const blob = await new Promise((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error('No se pudo procesar la imagen.')), 'image/webp', kind === 'cover' ? 0.82 : 0.86))
  if (blob.size > 2 * 1024 * 1024) throw new Error('La imagen optimizada sigue siendo demasiado grande. Prueba con otra fotografía.')
  return blob
}

export default function SettingsPage() {
  const { user, profile, setProfile } = useAuth()
  const navigate = useNavigate()
  usePageTitle('Ajustes')
  const [form, setForm] = useState({
    username: profile?.username ?? '',
    displayName: profile?.displayName ?? '',
    bio: profile?.bio ?? '',
    readingGoal: profile?.readingGoal ?? '',
    favoriteQuote: profile?.favoriteQuote ?? '',
    accent: profile?.accent ?? 'brass',
    favoriteGenres: profile?.favoriteGenres ?? [],
    readerMood: profile?.readerMood ?? '',
    featuredBookIds: profile?.featuredBookIds ?? [],
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [mediaBusy, setMediaBusy] = useState(false)
  const [mediaError, setMediaError] = useState('')
  const [myBooks, setMyBooks] = useState([])
  useEffect(() => { let alive = true; store.books.list(user.id).then((items) => alive && setMyBooks(items)).catch(() => {}); return () => { alive = false } }, [user.id])

  async function uploadProfileImage(event, kind) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setMediaError('')
    setMediaBusy(true)
    try {
      const blob = await prepareProfileImage(file, kind)
      const next = await store.profiles.uploadImage(user.id, blob, kind)
      setProfile(next)
      setMessage(kind === 'cover' ? 'Portada del perfil actualizada.' : 'Foto de perfil actualizada.')
    } catch (e) {
      setMediaError(e.message || 'No se pudo subir la imagen.')
    } finally {
      setMediaBusy(false)
    }
  }

  async function removeProfileImage(kind) {
    setMediaBusy(true)
    setMediaError('')
    try {
      const next = await store.profiles.removeImage(user.id, kind)
      setProfile(next)
      setMessage('Imagen eliminada del perfil.')
    } catch (e) { setMediaError(e.message) }
    finally { setMediaBusy(false) }
  }

  if (!profile) return <p className="status-line">Cargando ajustes…</p>

  async function save(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setBusy(true)
    try {
      if (!/^[a-z0-9_]{3,24}$/i.test(form.username.trim())) {
        throw new Error('El nombre de usuario debe tener de 3 a 24 caracteres: letras, números o guion bajo.')
      }
      if (form.readingGoal !== '' && !(Number(form.readingGoal) >= 1 && Number(form.readingGoal) <= 1000)) {
        throw new Error('La meta anual debe ser un número de libros entre 1 y 1000.')
      }
      setProfile(await store.profiles.update(user.id, form))
      setMessage('Cambios guardados.')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function exportDiary(format) {
    const [books, entries] = await Promise.all([store.books.list(user.id), store.entries.listAll(user.id)])
    if (format === 'json') {
      downloadFile('coffee-and-candles.json', JSON.stringify({ profile, books, entries }, null, 2), 'application/json')
    } else {
      downloadFile('coffee-and-candles.md', buildMarkdown({ profile, books, entries }), 'text/markdown')
    }
  }

  async function deleteAccount() {
    setDeleteError('')
    setBusy(true)
    try {
      await store.account.remove(user.id)
      navigate('/')
    } catch (e) {
      setDeleteError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const canDelete = confirmText.trim().toLowerCase() === profile.username.toLowerCase()

  return (
    <section className="page page--narrow">
      <h1>Ajustes</h1>

      <form className="form profile-editor" onSubmit={save}>
        <h2>Personaliza tu rincón</h2>
        <p className="note">Haz que tu perfil se parezca a ti: una imagen, una portada y pequeños detalles literarios.</p>
        <div className="profile-editor__media">
          <div className="profile-editor__cover" style={form.coverUrl || profile.coverUrl ? { backgroundImage: `linear-gradient(90deg, #21171088, #21171022), url(${form.coverUrl || profile.coverUrl})` } : undefined}>
            <span>Portada del perfil</span>
            <div className="profile-editor__buttons"><label className="button button--small button--light">Cambiar portada<input className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={(e) => uploadProfileImage(e, 'cover')} /></label>{profile.coverUrl && <button className="button button--small button--light" type="button" onClick={() => removeProfileImage('cover')}>Quitar</button>}</div>
          </div>
          <div className="profile-editor__avatar-row">
            <div className="profile-avatar profile-avatar--large">{profile.avatarUrl ? <img src={profile.avatarUrl} alt="Tu foto de perfil" /> : <span>{(profile.displayName || profile.username).slice(0, 1).toUpperCase()}</span>}</div>
            <div className="profile-editor__avatar-actions">
              <strong>Tu fotografía</strong>
              <span>JPG, PNG o WebP · máximo 8 MB</span>
              <div className="profile-editor__buttons">
                <label className="button button--ghost button--small">Subir foto<input className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={(e) => uploadProfileImage(e, 'avatar')} /></label>
                {profile.avatarUrl && <button className="button button--ghost button--small" type="button" onClick={() => removeProfileImage('avatar')}>Quitar</button>}
              </div>
            </div>
          </div>
        </div>
        {mediaBusy && <p className="status-line" role="status">Preparando imagen…</p>}
        {mediaError && <p className="form-error" role="alert">{mediaError}</p>}
        <h3>Tu identidad lectora</h3>
        <label className="field">
          <span className="field__label">Nombre de usuario (aparece en tu enlace público)</span>
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Nombre visible</span>
          <input value={form.displayName} maxLength={60} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Presentación breve (280 caracteres como máximo)</span>
          <textarea rows={3} maxLength={280} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Una cita que te representa (opcional)</span>
          <textarea rows={2} maxLength={180} placeholder="Una frase de un libro que siempre te acompaña…" value={form.favoriteQuote} onChange={(e) => setForm({ ...form, favoriteQuote: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Tu ambiente lector</span>
          <input maxLength={80} placeholder="Ej. Noches de lluvia, café y misterio…" value={form.readerMood} onChange={(e) => setForm({ ...form, readerMood: e.target.value })} />
        </label>
        <fieldset className="profile-genres">
          <legend className="field__label">Géneros que te definen</legend>
          <p className="note">Elige hasta 8. Aparecerán en tu perfil público.</p>
          <div className="profile-genres__options">
            {['Fantasía', 'Ficción', 'Romance', 'Misterio', 'Terror', 'Ciencia ficción', 'Clásicos', 'Poesía', 'Ensayo', 'Filosofía', 'Histórica', 'Thriller', 'Gótico', 'Fantasía oscura'].map((genre) => {
              const selected = form.favoriteGenres.includes(genre)
              return <label key={genre} className={`genre-chip${selected ? ' is-selected' : ''}`}><input type="checkbox" checked={selected} disabled={!selected && form.favoriteGenres.length >= 8} onChange={(e) => setForm({ ...form, favoriteGenres: e.target.checked ? [...form.favoriteGenres, genre] : form.favoriteGenres.filter((g) => g !== genre) })} />{genre}</label>
            })}
          </div>
        </fieldset>
        <fieldset className="profile-genres">
          <legend className="field__label">Mi pequeña estantería pública</legend>
          <p className="note">Selecciona hasta 6 libros de tu biblioteca para mostrarlos a quienes visiten tu perfil. El resto seguirá siendo privado.</p>
          {myBooks.length === 0 ? <p className="note">Añade libros a tu biblioteca para poder destacarlos aquí.</p> : <div className="featured-book-picker">{myBooks.map((book) => { const selected = form.featuredBookIds.includes(book.id); return <label key={book.id} className={`featured-book-option${selected ? ' is-selected' : ''}`}><input type="checkbox" checked={selected} disabled={!selected && form.featuredBookIds.length >= 6} onChange={(e) => setForm({ ...form, featuredBookIds: e.target.checked ? [...form.featuredBookIds, book.id] : form.featuredBookIds.filter((id) => id !== book.id) })} />{book.coverUrl ? <img src={book.coverUrl} alt="" /> : <span className="featured-book-option__placeholder">✦</span>}<span>{book.title}</span></label> })}</div>}
        </fieldset>
        <label className="field">
          <span className="field__label">Detalle de color</span>
          <select value={form.accent} onChange={(e) => setForm({ ...form, accent: e.target.value })}>
            <option value="brass">Latón clásico</option><option value="wine">Vino oscuro</option><option value="moss">Verde musgo</option><option value="blue">Azul tinta</option>
          </select>
        </label>
        <label className="field">
          <span className="field__label">Meta de libros leídos al año (opcional)</span>
          <input
            type="number"
            min="1"
            max="1000"
            inputMode="numeric"
            value={form.readingGoal}
            onChange={(e) => setForm({ ...form, readingGoal: e.target.value })}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <button className="button" type="submit" disabled={busy}>
          Guardar cambios
        </button>
      </form>

      <div className="form">
        <h2>Descarga tu diario</h2>
        {isStaticDemo ? (
          <p className="note">La descarga funciona en la versión instalada de Coffee & Candles, no en esta demostración.</p>
        ) : (
          <>
            <p>Incluye todos tus libros y entradas, también las privadas. El archivo se genera en tu dispositivo.</p>
            <p className="empty__actions">
              <button type="button" className="button button--ghost" onClick={() => exportDiary('md')}>
                Descargar en Markdown
              </button>
              <button type="button" className="button button--ghost" onClick={() => exportDiary('json')}>
                Descargar en JSON
              </button>
            </p>
          </>
        )}
      </div>

      <div className="form danger-zone">
        <h2>Borrar mi cuenta</h2>
        <p>
          {isDemo
            ? 'Se borran todos los datos guardados en este navegador.'
            : 'Se eliminan tu perfil, tus libros y todas tus entradas, públicas y privadas.'}{' '}
          No se puede deshacer.
        </p>
        <label className="field">
          <span className="field__label">Para confirmar, escribe tu nombre de usuario ({profile.username})</span>
          <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
        </label>
        {deleteError && (
          <p className="form-error" role="alert">
            {deleteError}
          </p>
        )}
        <p>
          <button type="button" className="button button--danger" disabled={!canDelete || busy} onClick={deleteAccount}>
            Borrar mi cuenta y mis datos
          </button>
        </p>
      </div>
    </section>
  )
}
