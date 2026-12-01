import { useEffect, useRef, useState } from 'react'
import BookCover from '../components/BookCover.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { searchBooks } from '../lib/openLibrary.js'
import { GENRE_GROUPS } from '../lib/discoverGenres.js'
import '../styles/discover.css'

remove legacy genre listexport default function DiscoverPage() {
  const { user } = useAuth()
  usePageTitle('Descubrir lecturas')
  const [family, setFamily] = useState(GENRE_GROUPS[0])
  const [genre, setGenre] = useState(GENRE_GROUPS[0].genres[0])
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState({})
  const [saving, setSaving] = useState({})
  const request = useRef(null)

  useEffect(() => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    setError('')
    searchBooks(`subject:${genre.subject}`, { signal: controller.signal, limit: 12 })
      .then(setBooks)
      .catch((reason) => {
        if (reason.name !== 'AbortError') setError(reason.message || 'No se pudieron cargar las recomendaciones.')
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [genre])

  async function saveBook(book) {
    const key = book.olKey || book.title
    if (saved[key] || saving[key]) return
    setSaving((previous) => ({ ...previous, [key]: true }))
    setError('')
    try {
      const result = await store.books.add(user.id, { ...book, status: 'quiero_leer' })
      setSaved((previous) => ({ ...previous, [key]: result.id }))
    } catch (reason) {
      setError(reason.message || 'No se pudo guardar el libro.')
    } finally {
      setSaving((previous) => ({ ...previous, [key]: false }))
    }
  }

  return (
    <section className="page discover-page">
      <header className="discover-hero">
        <p className="eyebrow">EL CATÁLOGO DE LA SOCIEDAD</p>
        <h1>Una historia te está esperando.</h1>
        <p>Explora estanterías por género y guarda en tu biblioteca las historias que quieras encontrar después.</p>
      </header>

          <nav className="discover-families" aria-label="Familias literarias">
            {GENRE_GROUPS.map((item) => (
              <button key={item.label} type="button" className={family.label === item.label ? 'is-active' : ''} aria-pressed={family.label === item.label} onClick={() => { setFamily(item); setGenre(item.genres[0]) }}>
                {item.label}
              </button>
            ))}
          </nav>
          <p className="discover-family-note">{family.note}</p>
          <div className="discover-genres" role="group" aria-label={`Subgéneros de ${family.label}`}>
            {family.genres.map((item) => (
              <button key={item.label} type="button" className={genre.label === item.label ? 'is-active' : ''} aria-pressed={genre.label === item.label} onClick={() => setGenre(item)}>
                <span>{item.label}</span><small>{item.note}</small>
              </button>
            ))}
          </div>
          <div className="discover-shelf">
            <div className="discover-shelf__heading"><div><p className="eyebrow">ESTANTERÍA SELECCIONADA</p><h2>{genre.label}</h2></div><span>{loading ? 'Consultando el catálogo…' : `${books.length} títulos`}</span></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            {!loading && !error && books.length === 0 && <p className="status-line">No encontramos títulos en esta estantería. Prueba otro género.</p>}
            {loading && <p className="status-line" role="status">Buscando entre las páginas…</p>}
            <ul className="discover-grid">
              {books.map((book) => {
                const key = book.olKey || book.title
                return <li className="discover-card" key={key}><BookCover book={book} /><div className="discover-card__details"><h3>{book.title}</h3><p>{book.authors.join(', ') || 'Autoría no disponible'}{book.year ? ` · ${book.year}` : ''}</p>{saved[key] ? <p role="status">Guardado en tu lista de lectura.</p> : <button type="button" className="button button--small" disabled={saving[key]} onClick={() => saveBook(book)}>{saving[key] ? 'Guardando…' : '＋ Quiero leerlo'}</button>}</div></li>
              })}
            </ul>
          </div>
      <p className="discover-credit">Catálogo y portadas: Open Library. Las recomendaciones cambian según los registros disponibles.</p>
    </section>
  )
}
