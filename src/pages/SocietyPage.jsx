import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'

function initials(name = '') { return name.trim().slice(0, 1).toUpperCase() || 'L' }
function when(date) { return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) }

export default function SocietyPage() {
  const { user, profile } = useAuth()
  usePageTitle('The Society · Comunidad')
  const [posts, setPosts] = useState([])
  const [body, setBody] = useState('')
  const [comments, setComments] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try { setPosts(await store.social.feed(user.id)); setError('') }
    catch (e) { setError(e.message || 'No se pudo cargar la comunidad.') }
  }, [user.id])
  useEffect(() => { load() }, [load])

  async function publish(event) {
    event.preventDefault(); if (!body.trim()) return
    setBusy(true)
    try { await store.social.createPost(user.id, body, profile); setBody(''); await load() }
    catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  async function like(post) {
    try { await store.social.toggleLike(user.id, post.id, post.liked); await load() }
    catch (e) { setError(e.message) }
  }
  async function comment(post) {
    const text = comments[post.id] ?? ''
    if (!text.trim()) return
    try { await store.social.addComment(user.id, post.id, text, profile); setComments((old) => ({ ...old, [post.id]: '' })); await load() }
    catch (e) { setError(e.message) }
  }
  async function follow(post) {
    try { await store.social.toggleFollow(user.id, post.userId, post.following); await load() }
    catch (e) { setError(e.message) }
  }

  return <section className="page society-page">
    <header className="society-hero">
      <p className="society-kicker">✦ UN CÍRCULO PARA LECTORES ✦</p>
      <h1>The Society</h1>
      <p>Un lugar donde las historias encuentran otras voces. Comparte tus lecturas, descubre nuevas miradas y conversa entre páginas.</p>
      <div className="society-stats"><span><strong>{posts.length}</strong> conversaciones</span><span><strong>✦</strong> comunidad literaria</span><span><strong>∞</strong> historias por descubrir</span></div>
    </header>

    <div className="society-layout">
      <div className="society-main">
        <form className="society-compose" onSubmit={publish}>
          <div className="society-compose__heading"><span className="society-avatar">{initials(profile?.displayName || profile?.username)}</span><div><strong>Deja unas palabras en el salón</strong><small>¿Qué estás leyendo, pensando o sintiendo?</small></div></div>
          <label className="visually-hidden" htmlFor="society-post">Tu publicación</label>
          <textarea id="society-post" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1200} placeholder="Hay libros que merecen ser conversados…" rows={4} />
          <div className="society-compose__footer"><small>{body.length}/1200 · Visible para la comunidad</small><button className="button" disabled={busy || !body.trim()}>{busy ? 'Publicando…' : 'Publicar en The Society'}</button></div>
        </form>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="society-feed-head"><h2>El salón literario</h2><span>Lo más reciente</span></div>
        {posts.length === 0 ? <div className="empty society-empty"><span>❦</span><h2>El salón está en silencio</h2><p>Sé la primera persona en abrir una conversación. Comparte una cita, una reflexión o simplemente qué libro te acompaña hoy.</p></div> : posts.map((post) => <article className="society-post" key={post.id}>
          <header className="society-post__head"><span className="society-avatar">{initials(post.author?.displayName || post.author?.username)}</span><div className="society-post__identity"><strong>{post.author?.displayName || post.author?.username || 'Lector'}</strong><Link to={`/u/${post.author?.username}`}>@{post.author?.username}</Link></div><time>{when(post.createdAt)}</time></header>
          <p className="society-post__body">{post.body}</p>
          <div className="society-post__actions"><button type="button" className={post.liked ? 'is-liked' : ''} onClick={() => like(post)} aria-label={post.liked ? 'Quitar me gusta' : 'Me gusta'}>♡ <span>{post.likeCount || 0}</span></button><span>◌ {post.comments?.length || 0} comentarios</span>{post.userId !== user.id && <button type="button" className="society-follow" onClick={() => follow(post)}>{post.following ? 'Siguiendo' : '+ Seguir'}</button>}</div>
          {post.comments?.length > 0 && <div className="society-comments">{post.comments.map((comment) => <p key={comment.id}><strong>{comment.displayName || comment.username}</strong> {comment.body}</p>)}</div>}
          <form className="society-comment-form" onSubmit={(e) => { e.preventDefault(); comment(post) }}><label className="visually-hidden" htmlFor={`comment-${post.id}`}>Escribe un comentario</label><input id={`comment-${post.id}`} value={comments[post.id] ?? ''} onChange={(e) => setComments((old) => ({ ...old, [post.id]: e.target.value }))} placeholder="Añade algo a la conversación…" maxLength={500}/><button type="submit" disabled={!(comments[post.id] ?? '').trim()}>Responder</button></form>
        </article>)}
      </div>
      <aside className="society-aside"><section className="society-note"><span>❧</span><h2>Las reglas del salón</h2><ul><li>Respeta las interpretaciones ajenas.</li><li>Evita spoilers sin avisar.</li><li>Comparte con generosidad.</li><li>Deja espacio para todas las voces.</li></ul></section><section className="society-note society-note--dark"><span>✦</span><h2>Tu rincón literario</h2><p>Tu perfil reúne tus lecturas y las publicaciones que decidas compartir.</p>{profile?.username && <Link to={`/u/${profile.username}`}>Visitar mi perfil ↗</Link>}<Link to="/ajustes">Editar mi identidad ↗</Link></section></aside>
    </div>
  </section>
}
