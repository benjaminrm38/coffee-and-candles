import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'

function formatDate(value) {
  return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export default function ModerationPage() {
  const { user } = useAuth()
  usePageTitle('Moderación · Coffee & Candles')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(null)

  const load = useCallback(async () => {
    try {
      setPosts(await store.social.feed(user.id))
      setError('')
    } catch (e) {
      setError(e.message || 'No se pudo cargar el contenido de la comunidad.')
    } finally {
      setLoading(false)
    }
  }, [user.id])

  useEffect(() => { load() }, [load])

  async function removePending() {
    if (!pending) return
    const target = pending
    const key = `${target.type}:${target.id}`
    setBusy(key)
    setError('')
    setNotice('')
    try {
      if (target.type === 'post') await store.social.removePost(target.id)
      else await store.social.removeComment(target.id)
      setPending(null)
      setNotice(target.type === 'post' ? 'Publicación eliminada.' : 'Comentario eliminado.')
      await load()
    } catch (e) {
      setError(e.message || 'No se pudo eliminar el contenido.')
    } finally {
      setBusy('')
    }
  }

  return <section className="page moderation-page">
    <header className="page-heading">
      <p className="eyebrow">COFFEE & CANDLES · EQUIPO</p>
      <h1>Moderación</h1>
      <p>Revisa las publicaciones y comentarios compartidos en The Society.</p>
      <Link to="/sociedad">Volver a The Society ↗</Link>
    </header>
    <div className="moderation-summary"><strong>{posts.length}</strong><span>publicaciones en la comunidad</span></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="society-notice" role="status">{notice}</p>}
    {pending && <div className="moderation-confirm" role="alertdialog" aria-labelledby="moderation-confirm-title">
      <p id="moderation-confirm-title">¿Eliminar {pending.type === 'post' ? 'esta publicación y sus comentarios' : 'este comentario'}?</p>
      <button className="button button--danger" type="button" onClick={removePending} disabled={Boolean(busy)}>{busy ? 'Eliminando…' : 'Sí, eliminar'}</button>
      <button className="button button--secondary" type="button" onClick={() => setPending(null)} disabled={Boolean(busy)}>Cancelar</button>
    </div>}
    {loading ? <p className="status-line">Cargando publicaciones…</p> : posts.length === 0 ? <div className="empty"><h2>No hay publicaciones</h2><p>El salón está vacío por ahora.</p></div> : <div className="moderation-list">
      {posts.map((post) => <article className="moderation-item" key={post.id}>
        <header><div><strong>{post.author?.displayName || post.author?.username || 'Lector'}</strong><small>@{post.author?.username || 'lector'} · {formatDate(post.createdAt)}</small></div></header>
        <p className="moderation-item__body">{post.body}</p>
        <button className="button button--danger" type="button" onClick={() => setPending({ type: 'post', id: post.id })} disabled={Boolean(busy)}>Eliminar publicación</button>
        {post.comments?.length > 0 && <div className="moderation-comments"><h2>Comentarios ({post.comments.length})</h2>
          {post.comments.map((comment) => <div className="moderation-comment" key={comment.id}>
            <p><strong>{comment.displayName || comment.username || 'Lector'}</strong><small>{formatDate(comment.createdAt)}</small></p>
            <blockquote>{comment.body}</blockquote>
            <button className="link-button moderation-delete" type="button" onClick={() => setPending({ type: 'comment', id: comment.id })} disabled={Boolean(busy)}>Eliminar comentario</button>
          </div>)}
        </div>}
      </article>)}
    </div>}
  </section>
}
