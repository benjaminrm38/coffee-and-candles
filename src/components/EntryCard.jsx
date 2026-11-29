import { useState } from 'react'
import { kindLabel } from '../lib/constants.js'
import { formatDate } from '../lib/utils.js'
import ConfirmAction from './ConfirmAction.jsx'

/** Una entrada del diario. A la izquierda va el "margen" (tipo y página), como en un cuaderno anotado. */
export default function EntryCard({ entry, onDelete, onToggleVisibility, onEdit, showBook = false }) {
  const isPublic = entry.visibility === 'publica'
  const usesPage = entry.kind === 'nota' || entry.kind === 'cita'
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ body: entry.body, page: entry.page ?? '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function startEditing() {
    setDraft({ body: entry.body, page: entry.page ?? '' })
    setError('')
    setEditing(true)
  }

  async function save(event) {
    event.preventDefault()
    if (!draft.body.trim()) {
      setError('El texto no puede quedar vacío.')
      return
    }
    setSaving(true)
    try {
      await onEdit(entry, { body: draft.body, page: usesPage ? draft.page : null })
      setEditing(false)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="entry" data-kind={entry.kind}>
      <div className="entry__margin">
        <span className="entry__kind">{kindLabel(entry.kind)}</span>
        {entry.page ? <span className="entry__page">p. {entry.page}</span> : null}
      </div>
      <div className="entry__main">
        {showBook && <p className="entry__book">{entry.bookTitle}</p>}

        {editing ? (
          <form className="entry__edit" onSubmit={save}>
            <label className="field">
              <span className="field__label">Texto de la entrada</span>
              <textarea
                rows={4}
                autoFocus
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              />
            </label>
            <div className="composer__row">
              {usesPage && (
                <label className="field field--inline">
                  <span className="field__label">Página</span>
                  <input
                    type="number"
                    min="1"
                    inputMode="numeric"
                    value={draft.page}
                    onChange={(e) => setDraft({ ...draft, page: e.target.value })}
                  />
                </label>
              )}
              <button type="submit" className="button button--small" disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar cambios'}
              </button>
              <button
                type="button"
                className="button button--small button--ghost"
                onClick={() => setEditing(false)}
              >
                Cancelar
              </button>
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
          </form>
        ) : entry.kind === 'cita' ? (
          <blockquote className="entry__body entry__body--quote">
            <mark>{entry.body}</mark>
          </blockquote>
        ) : (
          <p className="entry__body">{entry.body}</p>
        )}

        <footer className="entry__footer">
          <time dateTime={entry.createdAt}>{formatDate(entry.createdAt)}</time>
          {entry.visibility && (
            <span className={`pill ${isPublic ? 'pill--public' : ''}`}>
              {isPublic ? 'Pública' : 'Solo yo'}
            </span>
          )}
          {onEdit && !editing && (
            <button type="button" className="link-button" onClick={startEditing}>
              Editar
            </button>
          )}
          {onToggleVisibility && (
            <button type="button" className="link-button" onClick={() => onToggleVisibility(entry)}>
              {isPublic ? 'Hacer privada' : 'Publicar'}
            </button>
          )}
          {onDelete && (
            <ConfirmAction
              label="Borrar"
              question="¿Borrar esta entrada?"
              onConfirm={() => onDelete(entry)}
            />
          )}
        </footer>
      </div>
    </article>
  )
}
