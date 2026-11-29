import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { isDemo, store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { isStaticDemo } from '../lib/env.js'
import { buildMarkdown, downloadFile } from '../lib/exportMarkdown.js'
import { parseDiaryJson, planImport } from '../lib/importBooks.js'

export default function SettingsPage() {
  const { user, profile, setProfile } = useAuth()
  const navigate = useNavigate()
  usePageTitle('Ajustes')
  const [form, setForm] = useState({
    username: profile?.username ?? '',
    displayName: profile?.displayName ?? '',
    bio: profile?.bio ?? '',
    readingGoal: profile?.readingGoal ?? '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const [importMsg, setImportMsg] = useState('')
  if (!profile) return <p className="status-line">Cargando ajustes…</p>

  async function save(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setBusy(true)
    try {
      if (!/^[a-z0-9_]{3,24}$/i.test(form.username.trim())) {
        throw new Error('El nombre de usuario debe tener de 3 a 24 caracteres: letras, números o guion bajo.')
      }
      if (form.readingGoal !== '' && !(Number(form.readingGoal) >= 1 && Number(form.readingGoal) <= 1000)) {
        throw new Error('La meta anual debe ser un número de libros entre 1 y 1000.')
      }
      setProfile(await store.profiles.update(user.id, form))
      setMessage('Cambios guardados.')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function exportDiary(format) {
    const [books, entries] = await Promise.all([store.books.list(user.id), store.entries.listAll(user.id)])
    if (format === 'json') {
      downloadFile('coffee-and-candles.json', JSON.stringify({ profile, books, entries }, null, 2), 'application/json')
    } else {
      downloadFile('coffee-and-candles.md', buildMarkdown({ profile, books, entries }), 'text/markdown')
    }
  }

  async function importDiary(file) {
    setImportMsg('')
    if (!file) return
    try {
      const parsed = parseDiaryJson(await file.text())
      if (parsed.libros.length === 0 && parsed.errores.length > 0) {
        setImportMsg(parsed.errores[0])
        return
      }
      const existentes = await store.books.list(user.id)
      const plan = planImport(parsed, existentes)
      const res = await store.importPlan(user.id, plan)
      const avisos = parsed.errores.length ? ` Se descartaron ${parsed.errores.length} entradas no válidas.` : ''
      setImportMsg(`Importados ${res.libros} libros y ${res.entradas} entradas. ${res.omitidos} ya estaban en tu biblioteca.${avisos}`)
    } catch (e) {
      setImportMsg(e.message || 'No se pudo importar el archivo.')
    }
  }

  async function deleteAccount() {
    setDeleteError('')
    setBusy(true)
    try {
      await store.account.remove(user.id)
      navigate('/')
    } catch (e) {
      setDeleteError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const canDelete = confirmText.trim().toLowerCase() === profile.username.toLowerCase()

  return (
    <section className="page page--narrow">
      <h1>Ajustes</h1>

      <form className="form" onSubmit={save}>
        <h2>Tu perfil público</h2>
        <label className="field">
          <span className="field__label">Nombre de usuario (aparece en tu enlace público)</span>
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Nombre visible</span>
          <input value={form.displayName} maxLength={60} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Presentación breve (280 caracteres como máximo)</span>
          <textarea rows={3} maxLength={280} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Meta de libros leídos al año (opcional)</span>
          <input
            type="number"
            min="1"
            max="1000"
            inputMode="numeric"
            value={form.readingGoal}
            onChange={(e) => setForm({ ...form, readingGoal: e.target.value })}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <button className="button" type="submit" disabled={busy}>
          Guardar cambios
        </button>
      </form>

      <div className="form">
        <h2>Descarga tu diario</h2>
        {isStaticDemo ? (
          <p className="note">La descarga funciona en la versión instalada de COFFEE & CANDLES, no en esta demostración.</p>
        ) : (
          <>
            <p>Incluye todos tus libros y entradas, también las privadas. El archivo se genera en tu dispositivo.</p>
            <p className="empty__actions">
              <button type="button" className="button button--ghost" onClick={() => exportDiary('md')}>
                Descargar en Markdown
              </button>
              <button type="button" className="button button--ghost" onClick={() => exportDiary('json')}>
                Descargar en JSON
              </button>
            </p>
            <h3>Importar un JSON exportado</h3>
            <p>Sube un archivo JSON de esta misma app. Se conservan las fechas originales; los libros que ya tengas se omiten.</p>
            <input type="file" accept="application/json,.json" aria-label="Archivo JSON a importar" onChange={(e) => importDiary(e.target.files?.[0])} />
            {importMsg && <p role="status">{importMsg}</p>}
          </>
        )}
      </div>

      <div className="form danger-zone">
        <h2>Borrar mi cuenta</h2>
        <p>
          {isDemo
            ? 'Se borran todos los datos guardados en este navegador.'
            : 'Se eliminan tu perfil, tus libros y todas tus entradas, públicas y privadas.'}{' '}
          No se puede deshacer.
        </p>
        <label className="field">
          <span className="field__label">Para confirmar, escribe tu nombre de usuario ({profile.username})</span>
          <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
        </label>
        {deleteError && (
          <p className="form-error" role="alert">
            {deleteError}
          </p>
        )}
        <p>
          <button type="button" className="button button--danger" disabled={!canDelete || busy} onClick={deleteAccount}>
            Borrar mi cuenta y mis datos
          </button>
        </p>
      </div>
    </section>
  )
}
