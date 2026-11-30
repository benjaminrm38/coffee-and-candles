import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import EntryCard from '../components/EntryCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { isStaticDemo } from '../lib/env.js'

export default function ProfilePage() {
  const { username } = useParams()
  const { profile: me } = useAuth()
  const [profile, setProfile] = useState(null)
  const [entries, setEntries] = useState([])
  const [featuredBooks, setFeaturedBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  usePageTitle(profile ? `${profile.displayName || profile.username} (@${profile.username})` : 'Perfil')

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([store.profiles.getByUsername(username), store.publicFeed.listByUsername(username)])
      .then(async ([p, feed]) => {
        if (!active) return
        setProfile(p)
        setEntries(feed)
        const shelf = p?.featuredBookIds?.length ? await store.books.listFeatured(p.id, p.featuredBookIds) : []
        if (active) setFeaturedBooks(shelf)
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [username])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('No se pudo copiar el enlace. Cópialo desde la barra de direcciones.')
    }
  }

  if (loading) return <p className="status-line">Cargando perfil…</p>
  if (!profile) {
    return (
      <section className="page page--narrow">
        <h1>No encontramos a este lector</h1>
        <p>El nombre de usuario «{username}» no existe o ha cambiado.</p>
      </section>
    )
  }

  // Agrupamos las entradas públicas por libro para que el perfil se lea como una estantería comentada.
  const byBook = entries.reduce((acc, e) => {
    ;(acc[e.bookId ?? e.bookTitle] ??= { title: e.bookTitle, authors: e.bookAuthors, items: [] }).items.push(e)
    return acc
  }, {})
  const isMine = me?.username === profile.username

  return (
    <section className={`page profile-page profile-page--${profile.accent || 'brass'}`}>
      <header className="profile-head">
        <div className="profile-head__cover" style={profile.coverUrl ? { backgroundImage: `linear-gradient(90deg, #1d140ecc, #1d140e22), url(${profile.coverUrl})` } : undefined} />
        <div className="profile-head__identity">
          <div className="profile-avatar">{profile.avatarUrl ? <img src={profile.avatarUrl} alt={`Foto de ${profile.displayName || profile.username}`} /> : <span>{(profile.displayName || profile.username).slice(0, 1).toUpperCase()}</span>}</div>
          <div className="profile-head__titles">
            <h1>{profile.displayName || profile.username}</h1>
            <p className="profile-head__user">@{profile.username}</p>
          </div>
        </div>
        {profile.bio && <p className="profile-head__bio">{profile.bio}</p>}
        {profile.favoriteQuote && <blockquote className="profile-head__quote">“{profile.favoriteQuote}”</blockquote>}
        {profile.readerMood && <p className="profile-reader-mood"><span>Su ambiente lector</span>{profile.readerMood}</p>}
        {profile.favoriteGenres?.length > 0 && <div className="profile-public-genres" aria-label="Géneros favoritos">{profile.favoriteGenres.map((genre) => <span key={genre}>{genre}</span>)}</div>}
        <p className="profile-head__actions">
          {!isStaticDemo && (
            <button type="button" className="button button--ghost button--small" onClick={copyLink}>
              {copied ? 'Enlace copiado' : 'Copiar enlace del perfil'}
            </button>
          )}
          {isMine && <Link to="/ajustes">Personalizar perfil</Link>}
        </p>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {featuredBooks.length > 0 && <section className="profile-featured-shelf"><div className="profile-section-heading"><span>UNA SELECCIÓN PERSONAL</span><h2>Libros que me acompañan</h2></div><div className="profile-featured-shelf__grid">{featuredBooks.map((book) => <article className="profile-featured-book" key={book.id}>{book.coverUrl ? <img src={book.coverUrl} alt={`Portada de ${book.title}`} /> : <div className="profile-featured-book__placeholder">✦</div>}<div><h3>{book.title}</h3><p>{book.authors?.join(', ')}</p></div></article>)}</div></section>}
      {entries.length === 0 ? (
        <div className="empty">
          <h2>Todavía no hay nada público</h2>
          <p>
            {isMine
              ? 'Abre un libro y pulsa «Publicar» en una nota, cita o reseña para que aparezca aquí.'
              : 'Cuando este lector publique reseñas o citas, las verás en esta página.'}
          </p>
        </div>
      ) : (
        Object.values(byBook).map((group) => (
          <div className="profile-book" key={group.title}>
            <h2>{group.title}</h2>
            <p className="profile-book__author">{group.authors?.join(', ')}</p>
            {group.items.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        ))
      )}
    </section>
  )
}
