import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import { statusPatch } from '../lib/readingStatus.js'
import { safeStorage } from '../lib/safeStorage.js'
import '../styles/reading-timer.css'

const clockTime = (seconds) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainder = seconds % 60
  return [hours, minutes, remainder].map((part) => String(part).padStart(2, '0')).join(':')
}
const durationLabel = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  if (minutes === 0) return `${remainingSeconds} s`
  if (remainingSeconds === 0) return `${minutes} min`
  return `${minutes} min ${remainingSeconds} s`
}
const dateLabel = (value) => new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
const loadTimerDraft = (key) => {
  try {
    const draft = JSON.parse(safeStorage.getItem(key) ?? '{}')
    return { elapsedSeconds: Math.max(0, Math.min(86400, Number(draft.elapsedSeconds) || 0)), pagesRead: Math.max(0, Number(draft.pagesRead) || 0) }
  } catch { return { elapsedSeconds: 0, pagesRead: 0 } }
}

export default function ReadingTimer({ book, onBookUpdated }) {
  const { user } = useAuth()
  const draftKey = `coffee-and-candles:reading-session:${user.id}:${book.id}`
  const [sessions, setSessions] = useState([])
  const [available, setAvailable] = useState(null)
  const [elapsedBeforeRun, setElapsedBeforeRun] = useState(() => loadTimerDraft(draftKey).elapsedSeconds)
  const [runningSince, setRunningSince] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [pagesRead, setPagesRead] = useState(() => String(loadTimerDraft(draftKey).pagesRead))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    store.readingSessions.listByBook(user.id, book.id)
      .then((data) => {
        if (!active) return
        setAvailable(Array.isArray(data))
        setSessions(Array.isArray(data) ? data : [])
      })
      .catch((reason) => {
        if (!active) return
        setAvailable(false)
        setError(reason.message || 'No se pudieron cargar las sesiones.')
      })
    return () => { active = false }
  }, [book.id, user.id])

  useEffect(() => {
    safeStorage.setItem(draftKey, JSON.stringify({ elapsedSeconds: elapsed, pagesRead: Number(pagesRead) || 0 }))
  }, [draftKey, elapsed, pagesRead])

  useEffect(() => {
    if (!runningSince) return undefined
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [runningSince])

  const elapsed = elapsedBeforeRun + (runningSince ? Math.floor((now - runningSince) / 1000) : 0)
  const currentPage = Number(book.currentPage) || 0
  const maxPages = Number(book.pages) > 0 ? Math.max(0, Number(book.pages) - currentPage) : undefined
  const supportsPages = maxPages === undefined || maxPages > 0

  async function start() {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      if (book.status === 'quiero_leer') {
        const updated = await store.books.update(book.id, statusPatch(book, 'leyendo'))
        onBookUpdated(updated)
      }
      const started = Date.now()
      setNow(started)
      setRunningSince(started)
    } catch (reason) {
      setError(reason.message || 'No se pudo iniciar la sesión.')
    } finally {
      setBusy(false)
    }
  }

  function pause() {
    const stopped = Date.now()
    setElapsedBeforeRun((elapsedBeforeRun) => elapsedBeforeRun + Math.floor((stopped - runningSince) / 1000))
    setNow(stopped)
    setRunningSince(null)
  }

  function updatePages(value) {
    const next = Math.max(0, Number(value) || 0)
    setPagesRead(String(maxPages === undefined ? next : Math.min(next, maxPages)))
  }

  async function saveSession() {
    const finishedAt = Date.now()
    const durationSeconds = elapsedBeforeRun + (runningSince ? Math.floor((finishedAt - runningSince) / 1000) : 0)
    if (durationSeconds < 1) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const session = await store.readingSessions.add(user.id, book.id, { durationSeconds, pagesRead: Number(pagesRead) || 0 })
      const [updatedBook, updatedSessions] = await Promise.all([
        store.books.get(book.id),
        store.readingSessions.listByBook(user.id, book.id),
      ])
      if (updatedBook) onBookUpdated(updatedBook)
      setSessions(Array.isArray(updatedSessions) ? updatedSessions : [session, ...sessions])
      setElapsedBeforeRun(0)
      setRunningSince(null)
      setNow(Date.now())
      setPagesRead('0')
      setNotice('Sesión guardada en tu diario.')
    } catch (reason) {
      setError(reason.message || 'No se pudo guardar la sesión.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={`reading-timer${runningSince ? ' is-burning' : ''}`} aria-labelledby="reading-timer-title">
      <div className="reading-timer__heading">
        <span className="reading-timer__flame" aria-hidden="true"><svg viewBox="0 0 24 32" focusable="false"><path d="M13.2 1.5c1 6.1-3.5 7.5-1.8 12.1 1.4-1.2 2.1-2.7 2.3-4.1 4.3 3.1 7.1 7.3 6.2 12.1-.8 5-4.6 8-9.1 8-5.2 0-8.8-3.4-8.8-8.6 0-4.7 3.2-8.5 7.1-12.4-.1 3.8.2 5.3 1.3 6.2C9.3 9.5 16 7.2 13.2 1.5Z"/><path className="reading-timer__flame-core" d="M12.6 17.7c.7 2.7 3.1 3.1 2.7 6.3-.3 2.1-1.8 3.5-3.7 3.5-2.1 0-3.6-1.5-3.6-3.7 0-1.7.9-3.3 2.3-5.1.1 1.2.4 1.8 1 2.1.9-1.2 1.4-2 1.3-3.1Z"/></svg></span>
        <div><p className="reading-timer__eyebrow">UN RITUAL PARA LEER</p><h2 id="reading-timer-title">Modo vela</h2></div>
      </div>
      <p className="reading-timer__intro">Enciende la vela mientras lees. Al terminar, guarda el tiempo y las páginas que avanzaste.</p>
      {available === false && store.mode === 'supabase' ? (
        <p className="note" role="status">Para activar sesiones en este proyecto, ejecuta <code>supabase/reading-sessions.sql</code> en Supabase.</p>
      ) : (
        <>
          <p className="reading-timer__clock" role="timer" aria-label={`Tiempo de lectura: ${clockTime(elapsed)}`}>{clockTime(elapsed)}</p>
          <div className="reading-timer__controls">
            {!runningSince && elapsed === 0 && <button type="button" className="button" disabled={available !== true || busy} onClick={start}>{busy ? 'Encendiendo…' : 'Encender la vela'}</button>}
            {runningSince && <button type="button" className="button button--secondary" disabled={busy} onClick={pause}>Pausar</button>}
            {!runningSince && elapsed > 0 && <button type="button" className="button button--secondary" disabled={busy} onClick={start}>Continuar</button>}
            <button type="button" className="button button--ghost" disabled={available !== true || busy || elapsed < 1} onClick={saveSession}>{busy ? 'Guardando…' : 'Guardar sesión'}</button>
          </div>
          <label className="reading-timer__pages" htmlFor={`pages-read-${book.id}`}>Páginas avanzadas en esta sesión
            <input id={`pages-read-${book.id}`} type="number" min="0" max={maxPages} inputMode="numeric" value={pagesRead} disabled={!supportsPages || busy} onChange={(event) => updatePages(event.target.value)} />
          </label>
        </>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="reading-timer__notice" role="status">{notice}</p>}
      <div className="reading-timer__history">
        <h3>Sesiones recientes</h3>
        {available === null ? <p className="status-line">Consultando tus sesiones…</p> : sessions.length === 0 ? <p className="status-line">Aún no has guardado sesiones para este libro.</p> : (
          <ul>{sessions.slice(0, 5).map((session) => <li key={session.id}><time dateTime={session.createdAt}>{dateLabel(session.createdAt)}</time><span>{durationLabel(session.durationSeconds)}</span><span>{session.pagesRead} págs.</span></li>)}</ul>
        )}
      </div>
    </section>
  )
}
