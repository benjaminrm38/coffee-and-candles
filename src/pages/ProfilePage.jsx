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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  usePageTitle(profile ? `${profile.displayName || profile.username} (@${profile.username})` : 'Perfil')

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([store.profiles.getByUsername(username), store.publicFeed.listByUsername(username)])
      .then(([p, feed]) => {
        if (!active) return
        setProfile(p)
        setEntries(feed)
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
    ;(acc[e.bookId ?? e.bookTitle] ??= { title: e.bookTitle, authors: e.bookAuthors, items: [] }).items.push(
      e,
    )
    return acc
  }, {})
  const isMine = me?.username === profile.username

  return (
    <section className="page">
      <header className="profile-head">
        <h1>{profile.displayName || profile.username}</h1>
        <p className="profile-head__user">@{profile.username}</p>
        {profile.bio && <p className="profile-head__bio">{profile.bio}</p>}
        <p className="profile-head__actions">
          {!isStaticDemo && (
            <button type="button" className="button button--ghost button--small" onClick={copyLink}>
              {copied ? 'Enlace copiado' : 'Copiar enlace del perfil'}
            </button>
          )}
          {isMine && <Link to="/ajustes">Editar perfil</Link>}
        </p>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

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
