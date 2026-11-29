import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/BookCover.jsx'
import ConfirmAction from '../components/ConfirmAction.jsx'
import EntryCard from '../components/EntryCard.jsx'
import EntryComposer from '../components/EntryComposer.jsx'
import RatingStars from '../components/RatingStars.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { KINDS, STATUSES } from '../lib/constants.js'
import { progressPercent, statusPatch } from '../lib/readingStatus.js'
import { formatDate } from '../lib/utils.js'

export default function BookPage() {
  const { bookId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [book, setBook] = useState(null)
  const [entries, setEntries] = useState([])
  const [kindFilter, setKindFilter] = useState('todas')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  usePageTitle(book?.title)

  const load = useCallback(async () => {
    try {
      const found = await store.books.get(bookId)
      const b = found && found.userId === user.id ? found : null
      setBook(b)
      setEntries(b ? await store.entries.listByBook(bookId) : [])
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [bookId, user.id])

  useEffect(() => {
    load()
  }, [load])

  async function updateBook(patch) {
    try {
      setBook(await store.books.update(book.id, patch))
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }

  const refreshEntries = async () => setEntries(await store.entries.listByBook(book.id))

  async function addEntry(data) {
    await store.entries.add(user.id, { ...data, bookId: book.id })
    await refreshEntries()
  }

  async function editEntry(entry, patch) {
    await store.entries.update(entry.id, patch)
    await refreshEntries()
  }

  async function toggleVisibility(entry) {
    await store.entries.update(entry.id, {
      visibility: entry.visibility === 'publica' ? 'privada' : 'publica',
    })
    await refreshEntries()
  }

  async function removeEntry(entry) {
    await store.entries.remove(entry.id)
    await refreshEntries()
  }

  async function removeBook() {
    await store.books.remove(book.id)
    navigate('/biblioteca')
  }

  if (loading) return <p className="status-line">Cargando libro…</p>
  if (!book) {
    return (
      <section className="page page--narrow">
        <h1>No encontramos este libro</h1>
        <p>
          <Link to="/biblioteca">Volver a tu biblioteca</Link>
        </p>
      </section>
    )
  }

  const visible = kindFilter === 'todas' ? entries : entries.filter((e) => e.kind === kindFilter)
  const percent = progressPercent(book.currentPage, book.pages)

  return (
    <section className="page">
      <p className="breadcrumb">
        <Link to="/biblioteca">Biblioteca</Link>
      </p>

      <header className="book-head">
        <BookCover book={book} size="lg" />
        <div className="book-head__info">
          <h1>{book.title}</h1>
          <p className="book-head__meta">
            {[book.authors.join(', '), book.year].filter(Boolean).join(' · ')}
          </p>

          <div className="book-head__controls">
            <label className="field field--inline">
              <span className="field__label">Estado</span>
              <select value={book.status} onChange={(e) => updateBook(statusPatch(book, e.target.value))}>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="field field--inline">
              <span className="field__label">Tu valoración</span>
              <RatingStars
                value={book.rating}
                onChange={(rating) => updateBook({ rating })}
                label="Tu valoración"
              />
            </div>
          </div>

          {(book.startedAt || book.finishedAt) && (
            <p className="book-head__dates">
              {book.startedAt && <span>Empezado el {formatDate(book.startedAt)}</span>}
              {book.finishedAt && <span>Terminado el {formatDate(book.finishedAt)}</span>}
            </p>
          )}

          <div className="progress">
            <div className="progress__fields">
              <label className="field field--inline">
                <span className="field__label">Página actual</span>
                <input
                  key={`cp-${book.currentPage ?? ''}`}
                  type="number"
                  min="1"
                  inputMode="numeric"
                  defaultValue={book.currentPage ?? ''}
                  onBlur={(e) =>
                    e.target.value !== String(book.currentPage ?? '') &&
                    updateBook({ currentPage: e.target.value })
                  }
                />
              </label>
              <label className="field field--inline">
                <span className="field__label">Páginas del libro</span>
                <input
                  key={`pg-${book.pages ?? ''}`}
                  type="number"
                  min="1"
                  inputMode="numeric"
                  defaultValue={book.pages ?? ''}
                  onBlur={(e) =>
                    e.target.value !== String(book.pages ?? '') && updateBook({ pages: e.target.value })
                  }
                />
              </label>
            </div>
            {percent !== null && (
              <p className="progress__bar">
                <progress max="100" value={percent} aria-label="Progreso de lectura" />
                <span>{percent} %</span>
              </p>
            )}
          </div>

          <ConfirmAction
            label="Quitar de mi biblioteca"
            question="Se borrarán también sus entradas. ¿Seguro?"
            confirmLabel="Sí, quitar"
            onConfirm={removeBook}
          />
        </div>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <EntryComposer onSubmit={addEntry} />

      <div className="entries">
        <div className="entries__head">
          <h2>Tus anotaciones</h2>
          <label className="field field--inline">
            <span className="field__label">Mostrar</span>
            <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)}>
              <option value="todas">Todas</option>
              {KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {visible.length === 0 ? (
          <p className="status-line">
            {entries.length === 0
              ? 'Todavía no has escrito nada de este libro. Empieza con una nota o una cita.'
              : 'No hay entradas de este tipo.'}
          </p>
        ) : (
          visible.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onEdit={editEntry}
              onDelete={removeEntry}
              onToggleVisibility={toggleVisibility}
            />
          ))
        )}
      </div>
    </section>
  )
}
