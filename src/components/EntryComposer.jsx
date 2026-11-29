import { useState } from 'react'
import { KINDS, VISIBILITIES } from '../lib/constants.js'

export default function EntryComposer({ onSubmit }) {
  const [kind, setKind] = useState('nota')
  const [body, setBody] = useState('')
  const [page, setPage] = useState('')
  const [visibility, setVisibility] = useState('privada')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const current = KINDS.find((k) => k.value === kind)
  const usesPage = kind === 'nota' || kind === 'cita'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!body.trim()) {
      setError('Escribe algo antes de guardar la entrada.')
      return
    }
    setSaving(true)
    try {
      await onSubmit({ kind, body, page: usesPage ? page : '', visibility })
      setBody('')
      setPage('')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit} aria-label="Nueva entrada">
      <fieldset className="segmented">
        <legend className="visually-hidden">Tipo de entrada</legend>
        {KINDS.map((k) => (
          <label key={k.value} className={kind === k.value ? 'is-selected' : ''}>
            <input
              type="radio"
              name="kind"
              value={k.value}
              checked={kind === k.value}
              onChange={() => setKind(k.value)}
            />
            {k.label}
          </label>
        ))}
      </fieldset>

      <label className="field">
        <span className="field__label">{current.hint}</span>
        <textarea
          rows={kind === 'resena' ? 6 : 4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={kind === 'cita' ? 'Copia aquí el fragmento…' : 'Escribe con tus palabras…'}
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
              value={page}
              onChange={(e) => setPage(e.target.value)}
            />
          </label>
        )}
        <label className="field field--inline">
          <span className="field__label">Quién puede verla</span>
          <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
            {VISIBILITIES.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="button" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar entrada'}
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
