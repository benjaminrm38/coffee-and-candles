import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import { moderationStore } from '../data/moderationStore.js'
import usePageTitle from '../hooks/usePageTitle.js'

const TABS = [
  ['resumen', 'Resumen'],
  ['contenido', 'Contenido'],
  ['usuarios', 'Usuarios'],
  ['registro', 'Registro'],
]

const ACTION_LABELS = {
  delete_post: 'Publicación eliminada',
  delete_comment: 'Comentario eliminado',
  suspend_user: 'Usuario suspendido',
  unsuspend_user: 'Suspensión retirada',
}

const DONE_MESSAGES = {
  'delete-post': 'Publicación eliminada.',
  'delete-comment': 'Comentario eliminado.',
  suspend: 'Usuario suspendido.',
  unsuspend: 'Suspensión retirada.',
}

function formatDate(value) {
  return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export default function ModerationPage() {
  const { user } = useAuth()
  usePageTitle('Moderación · Coffee & Candles')
  const [tab, setTab] = useState('resumen')
  const [pending, setPending] = useState(null) // { kind, id, label }
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  function ask(kind, id, label) {
    setPending({ kind, id, label })
    setReason('')
    setError('')
    setNotice('')
  }

  async function runPending() {
    if (!pending) return
    const trimmed = reason.trim()
    if (pending.kind !== 'unsuspend' && trimmed.length < 3) {
      setError('Escribe un motivo de al menos 3 caracteres.')
      return
    }
    setBusy(true)
    setError('')
    try {
      if (pending.kind === 'delete-post') await moderationStore.deletePost(pending.id, trimmed)
      else if (pending.kind === 'delete-comment') await moderationStore.deleteComment(pending.id, trimmed)
      else if (pending.kind === 'suspend') await moderationStore.setSuspended(pending.id, true, trimmed)
      else await moderationStore.setSuspended(pending.id, false)
      setNotice(DONE_MESSAGES[pending.kind])
      setPending(null)
      setRefreshKey((k) => k + 1)
    } catch (e) {
      setError(e.message || 'La acción no se pudo completar.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="page moderation-page">
      <header className="page-heading">
        <p className="eyebrow">COFFEE & CANDLES · EQUIPO</p>
        <h1>Moderación</h1>
        <p>Gestiona el contenido de The Society y las cuentas de la comunidad.</p>
        <Link to="/sociedad">Volver a The Society ↗</Link>
      </header>

      <nav className="moderation-tabs" aria-label="Secciones de moderación">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={tab === id ? 'button' : 'button button--secondary'}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="society-notice" role="status">{notice}</p>}

      {pending && (
        <div className="moderation-confirm" role="alertdialog" aria-labelledby="moderation-confirm-title">
          <p id="moderation-confirm-title">{pending.label}</p>
          {pending.kind !== 'unsuspend' && (
            <label>
              Motivo (visible solo para moderadores)
              <input value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} />
            </label>
          )}
          <button className="button button--danger" type="button" onClick={runPending} disabled={busy}>
            {busy ? 'Procesando…' : 'Confirmar'}
          </button>
          <button className="button button--secondary" type="button" onClick={() => setPending(null)} disabled={busy}>
            Cancelar
          </button>
        </div>
      )}

      {tab === 'resumen' && <Summary refreshKey={refreshKey} />}
      {tab === 'contenido' && <Content userId={user.id} refreshKey={refreshKey} onAsk={ask} />}
      {tab === 'usuarios' && <Users currentUserId={user.id} refreshKey={refreshKey} onAsk={ask} />}
      {tab === 'registro' && <Log refreshKey={refreshKey} />}
    </section>
  )
}

function Summary({ refreshKey }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    moderationStore.stats().then(setStats).catch((e) => setError(e.message))
  }, [refreshKey])

  if (error) return <p className="form-error">{error}</p>
  if (!stats) return <p className="status-line">Cargando…</p>
  return (
    <div className="moderation-summary">
      <p><strong>{stats.users}</strong> usuarios</p>
      <p><strong>{stats.suspended}</strong> suspendidos</p>
      <p><strong>{stats.posts}</strong> publicaciones</p>
      <p><strong>{stats.comments}</strong> comentarios</p>
    </div>
  )
}

function Content({ userId, refreshKey, onAsk }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    store.social.feed(userId)
      .then((data) => { setPosts(data); setError('') })
      .catch((e) => setError(e.message || 'No se pudo cargar el contenido de la comunidad.'))
      .finally(() => setLoading(false))
  }, [userId, refreshKey])

  if (loading) return <p className="status-line">Cargando publicaciones…</p>
  if (error) return <p className="form-error">{error}</p>
  if (posts.length === 0) {
    return <div className="empty"><h2>No hay publicaciones</h2><p>El salón está vacío por ahora.</p></div>
  }

  return (
    <div className="moderation-list">
      {posts.map((post) => (
        <article className="moderation-item" key={post.id}>
          <header>
            <div>
              <strong>{post.author?.displayName || post.author?.username || 'Lector'}</strong>
              <small>@{post.author?.username || 'lector'} · {formatDate(post.createdAt)}</small>
            </div>
          </header>
          <p className="moderation-item__body">{post.body}</p>
          <button
            className="button button--danger"
            type="button"
            onClick={() => onAsk('delete-post', post.id, '¿Eliminar esta publicación y sus comentarios?')}
          >
            Eliminar publicación
          </button>
          {post.comments?.length > 0 && (
            <div className="moderation-comments">
              <h2>Comentarios ({post.comments.length})</h2>
              {post.comments.map((comment) => (
                <div className="moderation-comment" key={comment.id}>
                  <p>
                    <strong>{comment.displayName || comment.username || 'Lector'}</strong>
                    <small>{formatDate(comment.createdAt)}</small>
                  </p>
                  <blockquote>{comment.body}</blockquote>
                  <button
                    className="link-button moderation-delete"
                    type="button"
                    onClick={() => onAsk('delete-comment', comment.id, '¿Eliminar este comentario?')}
                  >
                    Eliminar comentario
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
  )
}

function Users({ currentUserId, refreshKey, onAsk }) {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    moderationStore.listUsers()
      .then((data) => { setUsers(data); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [refreshKey])

  const shown = users.filter((u) => (u.username || '').toLowerCase().includes(search.trim().toLowerCase()))

  if (loading) return <p className="status-line">Cargando usuarios…</p>
  if (error) return <p className="form-error">{error}</p>

  return (
    <div>
      <input
        placeholder="Buscar por usuario"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 12, padding: 6 }}
      />
      <div className="moderation-list">
        {shown.map((u) => (
          <article className="moderation-item" key={u.id}>
            <header>
              <div>
                <strong>{u.display_name || u.username || 'Lector'}</strong>
                <small>@{u.username || 'lector'} · alta {formatDate(u.created_at)}</small>
              </div>
            </header>
            {u.is_suspended && <p className="form-error">Suspendido: {u.suspended_reason || 'sin motivo indicado'}</p>}
            {u.id === currentUserId ? (
              <small>Tu cuenta</small>
            ) : u.is_suspended ? (
              <button
                className="button button--secondary"
                type="button"
                onClick={() => onAsk('unsuspend', u.id, `¿Quitar la suspensión a @${u.username}?`)}
              >
                Quitar suspensión
              </button>
            ) : (
              <button
                className="button button--danger"
                type="button"
                onClick={() => onAsk('suspend', u.id, `¿Suspender a @${u.username}? No podrá publicar ni comentar.`)}
              >
                Suspender
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}

function Log({ refreshKey }) {
  const [entries, setEntries] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    moderationStore.log().then(setEntries).catch((e) => setError(e.message))
  }, [refreshKey])

  if (error) return <p className="form-error">{error}</p>
  if (entries.length === 0) return <p className="status-line">Todavía no hay acciones registradas.</p>

  return (
    <div className="moderation-list">
      {entries.map((e) => (
        <article className="moderation-item" key={e.id}>
          <strong>{ACTION_LABELS[e.action] || e.action}</strong>
          <small>{formatDate(e.created_at)}</small>
          <p>Motivo: {e.reason || '—'}</p>
        </article>
      ))}
    </div>
  )
}
