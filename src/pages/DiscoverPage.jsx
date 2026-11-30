import { useEffect, useRef, useState } from 'react'
import BookCover from '../components/BookCover.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { searchBooks } from '../lib/openLibrary.js'
import { isStaticDemo } from '../lib/env.js'
import '../styles/discover.css'

const GENRES = [
  { label: 'Gótico', subject: 'gothic fiction', note: 'Mansiones, secretos y sombras' },
  { label: 'Fantasía', subject: 'fantasy fiction', note: 'Otros mundos y antiguas leyendas' },
  { label: 'Misterio', subject: 'detective and mystery stories', note: 'Pistas entre las páginas' },
  { label: 'Clásicos', subject: 'classical literature', note: 'Voces que atraviesan el tiempo' },
  { label: 'Romance', subject: 'love stories', note: 'Pasiones y encuentros' },
  { label: 'Terror', subject: 'horror tales', note: 'Historias para leer a la luz de una vela' },
  { label: 'Filosofía', subject: 'philosophy', note: 'Ideas para llevar a los márgenes' },
  { label: 'Poesía', subject: 'poetry', note: 'Palabras medidas y mundos enteros' },
]

export default function DiscoverPage() {
  const { user } = useAuth()
  usePageTitle('Descubrir lecturas')
  const [genre, setGenre] = useState(GENRES[0])
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState({})
  const request = useRef(null)

  useEffect(() => {
    if (isStaticDemo) return undefined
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
    try {
      const result = await store.books.add(user.id, { ...book, status: 'quiero_leer' })
      setSaved((previous) => ({ ...previous, [book.olKey || book.title]: result.id }))
    } catch (reason) {
      setError(reason.message || 'No se pudo guardar el libro.')
    }
  }

  return (
    <section className="page discover-page">
      <header className="discover-hero">
        <p className="eyebrow">EL CATÁLOGO DE LA SOCIEDAD</p>
        <h1>Una historia te está esperando.</h1>
        <p>Explora estanterías por género y guarda en tu biblioteca las historias que quieras encontrar después.</p>
      </header>

      {isStaticDemo ? (
        <p className="note" role="note">La demo estática funciona sin conexión; la exploración de Open Library está disponible en la aplicación normal.</p>
      ) : (
        <>
          <div className="discover-genres" role="group" aria-label="Explorar por género">
            {GENRES.map((item) => (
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
                return <li className="discover-card" key={key}><BookCover book={book} /><div className="discover-card__details"><h3>{book.title}</h3><p>{book.authors.join(', ') || 'Autoría no disponible'}{book.year ? ` · ${book.year}` : ''}</p>{saved[key] ? <p role="status">Guardado en tu lista de lectura.</p> : <button type="button" className="button button--small" onClick={() => saveBook(book)}>＋ Quiero leerlo</button>}</div></li>
              })}
            </ul>
          </div>
        </>
      )}
      <p className="discover-credit">Catálogo y portadas: Open Library. Las recomendaciones cambian según los registros disponibles.</p>
    </section>
  )
}
