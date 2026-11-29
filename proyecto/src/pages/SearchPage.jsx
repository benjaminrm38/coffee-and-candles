import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BookCover from '../components/BookCover.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { STATUSES } from '../lib/constants.js'
import { isStaticDemo } from '../lib/env.js'
import { searchBooks } from '../lib/openLibrary.js'

export default function SearchPage() {
  const { user } = useAuth()
  usePageTitle('Añadir un libro')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [numFound, setNumFound] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [added, setAdded] = useState({})
  const [manual, setManual] = useState({ title: '', author: '' })
  const controller = useRef(null)

  async function handleSearch(event) {
    event.preventDefault()
    controller.current?.abort()
    controller.current = new AbortController()
    setLoading(true)
    setLoadingMore(false)
    setError('')
    try {
      const data = await searchBooks(query, { signal: controller.current.signal, page: 1 })
      setResults(data.docs)
      setNumFound(data.numFound)
      setPage(1)
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'No se pudo buscar. Prueba a añadir el libro a mano.')
    } finally {
      setLoading(false)
    }
  }

  async function handleLoadMore() {
    const nextPage = page + 1
    controller.current?.abort()
    controller.current = new AbortController()
    setLoadingMore(true)
    setError('')
    try {
      const data = await searchBooks(query, { signal: controller.current.signal, page: nextPage })
      setResults((prev) => [...(prev ?? []), ...data.docs])
      setNumFound(data.numFound)
      setPage(nextPage)
    } catch (e) {
      // Se conservan los resultados ya cargados; solo se muestra el error.
      if (e.name !== 'AbortError') setError(e.message || 'No se pudieron cargar más resultados.')
    } finally {
      setLoadingMore(false)
    }
  }

  const hasMore = results !== null && results.length < numFound

  async function add(book, status, key) {
    try {
      const saved = await store.books.add(user.id, { ...book, status })
      setAdded((prev) => ({ ...prev, [key]: saved.id }))
    } catch (e) {
      setError(e.message)
    }
  }

  async function addManual(event) {
    event.preventDefault()
    if (!manual.title.trim()) return
    const key = 'manual'
    await add(
      { title: manual.title.trim(), authors: manual.author.trim() ? [manual.author.trim()] : [] },
      'quiero_leer',
      key,
    )
    setManual({ title: '', author: '' })
  }

  return (
    <section className="page">
      <header className="page__head">
        <h1>Añadir un libro</h1>
      </header>

      {isStaticDemo && (
        <p className="note">
          En esta demostración la búsqueda en Open Library está desactivada. En la versión instalada encontrarás
          millones de libros con portada; aquí puedes añadir uno a mano.
        </p>
      )}

      <form className="searchbar" onSubmit={handleSearch} role="search" hidden={isStaticDemo}>
        <label className="field field--grow">
          <span className="field__label">Título o autor</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Por ejemplo: Frankenstein"
          />
        </label>
        <button className="button" type="submit" disabled={loading || query.trim().length < 2}>
          {loading ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {results && results.length === 0 && !loading && (
        <p className="status-line">No hemos encontrado nada con esa búsqueda. Prueba con otro título o añade el libro a mano.</p>
      )}

      {results && results.length > 0 && (
        <ul className="results">
          {results.map((book) => {
            const key = book.olKey ?? book.title
            const savedId = added[key]
            return (
              <li key={key} className="result">
                <BookCover book={book} size="sm" />
                <div className="result__info">
                  <h2 className="result__title">{book.title}</h2>
                  <p className="result__meta">
                    {[book.authors.join(', '), book.year].filter(Boolean).join(' · ')}
                  </p>
                  {savedId ? (
                    <p>
                      Añadido a tu biblioteca. <Link to={`/libro/${savedId}`}>Abrir el libro</Link>
                    </p>
                  ) : (
                    <div className="result__actions" role="group" aria-label={`Añadir ${book.title}`}>
                      {STATUSES.map((s) => (
                        <button key={s.value} type="button" className="button button--small button--ghost" onClick={() => add(book, s.value, key)}>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {hasMore && (
        <div className="load-more">
          <button className="button button--ghost" type="button" onClick={handleLoadMore} disabled={loadingMore}>
            {loadingMore ? 'Cargando…' : 'Ver más resultados'}
          </button>
        </div>
      )}

      <form className="manual" onSubmit={addManual}>
        <h2>¿No lo encuentras? Añádelo a mano</h2>
        <div className="manual__row">
          <label className="field field--grow">
            <span className="field__label">Título</span>
            <input value={manual.title} onChange={(e) => setManual({ ...manual, title: e.target.value })} />
          </label>
          <label className="field field--grow">
            <span className="field__label">Autor (opcional)</span>
            <input value={manual.author} onChange={(e) => setManual({ ...manual, author: e.target.value })} />
          </label>
          <button className="button button--ghost" type="submit" disabled={!manual.title.trim()}>
            Añadir libro
          </button>
        </div>
        {added.manual && (
          <p role="status">
            Libro añadido. <Link to={`/libro/${added.manual}`}>Abrir el libro</Link>
          </p>
        )}
      </form>
    </section>
  )
}
