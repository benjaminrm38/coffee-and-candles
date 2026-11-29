import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

/** Destino del enlace del correo de «He olvidado mi contraseña». Supabase abre la sesión al llegar. */
export default function ResetPasswordPage() {
  const { user, loading, isDemo, updatePassword } = useAuth()
  const navigate = useNavigate()
  usePageTitle('Nueva contraseña')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
    if (password !== repeat) return setError('Las dos contraseñas no coinciden.')
    setBusy(true)
    try {
      await updatePassword(password)
      navigate('/biblioteca', { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="status-line">Cargando…</p>

  if (isDemo || !user) {
    return (
      <section className="page page--narrow">
        <h1>Nueva contraseña</h1>
        <p>
          {isDemo
            ? 'En el modo demo no hay contraseñas.'
            : 'Para cambiar tu contraseña abre el enlace que te enviamos por correo. Si ha caducado, pide uno nuevo.'}
        </p>
        <p>
          <Link to="/entrar">Ir a entrar</Link>
        </p>
      </section>
    )
  }

  return (
    <section className="page page--narrow">
      <h1>Elige tu nueva contraseña</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Nueva contraseña (8 caracteres como mínimo)</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Repite la contraseña</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={repeat}
            onChange={(e) => setRepeat(e.target.value)}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button" type="submit" disabled={busy}>
          {busy ? 'Guardando…' : 'Guardar contraseña'}
        </button>
      </form>
    </section>
  )
}
