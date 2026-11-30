import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import BookCover from '../components/BookCover.jsx'
import RatingStars from '../components/RatingStars.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { isDemo, store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { STATUSES, statusLabel } from '../lib/constants.js'
import { booksReadInYear } from '../lib/readingStatus.js'
import { booksReadByMonth, readingStreak } from '../lib/readingInsights.js'
import '../styles/reading-stats.css'

export default function LibraryPage() {
  const { user, profile } = useAuth()
  usePageTitle('Tu biblioteca')
  const [books, setBooks] = useState([])
  const [entries, setEntries] = useState([])
  const [readingSessions, setReadingSessions] = useState([])
  const [sessionsAvailable, setSessionsAvailable] = useState(true)
  const [filter, setFilter] = useState('todos')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [nextBooks, nextEntries, nextSessions] = await Promise.all([store.books.list(user.id), store.entries.listAll(user.id), store.readingSessions.listAll(user.id)])
      setBooks(nextBooks)
      setEntries(nextEntries)
      setReadingSessions(Array.isArray(nextSessions) ? nextSessions : [])
      setSessionsAvailable(nextSessions !== null)
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [user.id])

  useEffect(() => {
    load()
  }, [load])

  const counts = useMemo(() => {
    const c = { todos: books.length }
    STATUSES.forEach((s) => {
      c[s.value] = books.filter((b) => b.status === s.value).length
    })
    return c
  }, [books])

  const year = new Date().getFullYear()
  const goal = profile?.readingGoal
  const readThisYear = booksReadInYear(books, year)
  const visible = filter === 'todos' ? books : books.filter((b) => b.status === filter)
  const ratedBooks = books.filter((book) => Number(book.rating) > 0)
  const averageRating = ratedBooks.length ? (ratedBooks.reduce((total, book) => total + Number(book.rating), 0) / ratedBooks.length).toFixed(1) : '—'
  const pagesRecorded = books.reduce((total, book) => total + (Number(book.currentPage) || 0), 0)
  const monthlyReads = booksReadByMonth(books, year)
  const busiestMonth = Math.max(1, ...monthlyReads.map((month) => month.count))
  const streak = readingStreak(entries, new Date(), readingSessions)

  async function loadDemo() {
    await store.seedDemo(user.id)
    await load()
  }

  if (loading) return <p className="status-line">Cargando tu biblioteca…</p>

  return (
    <section className="page">
      <header className="page__head">
        <h1>Tu biblioteca</h1>
        <Link className="button" to="/buscar">
          Añadir libro
        </Link>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {!sessionsAvailable && store.mode === 'supabase' && <p className="note" role="status">Para guardar sesiones de lectura en Supabase, ejecuta <code>supabase/reading-sessions.sql</code>.</p>}

      <section className="reading-stats" aria-label="Tus hábitos de lectura">
        <div className="reading-stat"><span>En tu biblioteca</span><strong>{books.length}</strong></div>
        <div className="reading-stat"><span>Leídos en {year}</span><strong>{readThisYear}</strong></div>
        <div className="reading-stat"><span>Páginas registradas</span><strong>{pagesRecorded.toLocaleString('es-ES')}</strong></div>
        <div className="reading-stat"><span>Valoración media</span><strong>{averageRating}</strong></div>
        <div className="reading-stat"><span>Días seguidos</span><strong>{streak}</strong></div>
      </section>

      <section className="reading-monthly" aria-labelledby="reading-monthly-title">
        <div className="reading-monthly__heading">
          <div><p className="reading-monthly__eyebrow">EL AÑO EN LECTURAS</p><h2 id="reading-monthly-title">Libros terminados por mes</h2></div>
          <span>{year}</span>
        </div>
        <ol className="reading-monthly__chart" aria-label={`Libros terminados por mes durante ${year}`}>
          {monthlyReads.map((month) => (
            <li className="reading-monthly__row" key={month.month} aria-label={`${month.label}: ${month.count} ${month.count === 1 ? 'libro' : 'libros'}`}>
              <span className="reading-monthly__month">{month.label}</span>
              <span className="reading-monthly__track" aria-hidden="true"><span style={{ width: `${(month.count / busiestMonth) * 100}%` }} /></span>
              <strong className="reading-monthly__count">{month.count}</strong>
            </li>
          ))}
        </ol>
        <p className="reading-monthly__note">La racha cuenta días con al menos una entrada de diario; las notas y citas no suman días.</p>
      </section>

      {goal ? (
        <p className="goal">
          <progress max={goal} value={Math.min(readThisYear, goal)} aria-label={`Meta de lectura de ${year}`} />
          <span>
            {readThisYear} de {goal} libros leídos en {year}
          </span>
        </p>
      ) : null}

      {books.length === 0 ? (
        <div className="empty">
          <h2>Aquí aparecerán tus libros</h2>
          <p>Busca un libro para empezar tu diario. Cada libro tiene su propio espacio de notas, citas y reseñas.</p>
          <p className="empty__actions">
            <Link className="button" to="/buscar">
              Buscar mi primer libro
            </Link>
            {isDemo && (
              <button type="button" className="button button--ghost" onClick={loadDemo}>
                Cargar libros de ejemplo
              </button>
            )}
          </p>
        </div>
      ) : (
        <>
          <div className="tabs" role="tablist" aria-label="Filtrar por estado">
            {[{ value: 'todos', label: 'Todos' }, ...STATUSES].map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={filter === tab.value}
                className={`tabs__tab${filter === tab.value ? ' is-active' : ''}`}
                onClick={() => setFilter(tab.value)}
              >
                {tab.label} <span className="tabs__count">{counts[tab.value]}</span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="status-line">No hay libros en «{statusLabel(filter)}» todavía.</p>
          ) : (
            <ul className="shelf">
              {visible.map((book) => (
                <li key={book.id}>
                  <Link to={`/libro/${book.id}`} className="shelf__item">
                    <BookCover book={book} />
                    <span className="shelf__title">{book.title}</span>
                    <span className="shelf__author">{book.authors.join(', ')}</span>
                    <span className="shelf__meta">
                      <span className="pill">{statusLabel(book.status)}</span>
                      {book.rating ? <RatingStars value={book.rating} label={`Valoración de ${book.title}`} /> : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
