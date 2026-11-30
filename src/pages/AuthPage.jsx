import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

export default function AuthPage() {
  const { user, isDemo, signIn, signUp, requestPasswordReset } = useAuth()
  usePageTitle('Entrar')
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const target = location.state?.from ?? '/biblioteca'

  if (user) return <Navigate to={target} replace />

  async function sendResetLink() {
    setError('')
    setNotice('')
    if (!email.trim()) { setError('Escribe tu correo electrónico para enviarte el enlace.'); return }
    setBusy(true)
    try {
      await requestPasswordReset(email.trim())
      setResetSent(true)
      setNotice('Si existe una cuenta asociada, recibirás un enlace para crear una nueva contraseña.')
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!isDemo && password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { needsConfirmation } = await signUp(email, password)
        if (needsConfirmation) {
          setNotice('Te hemos enviado un correo. Confirma tu cuenta con el enlace y vuelve para entrar.')
          setMode('login')
          return
        }
      } else {
        await signIn(email, password)
      }
      navigate(target, { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="page page--narrow">
      <h1>{mode === 'signup' ? 'Crea tu diario' : 'Entra en tu diario'}</h1>
      {isDemo && (
        <p className="note">
          Estás en modo demo: escribe cualquier correo y no hace falta contraseña. Todo se guarda en este navegador.
        </p>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Correo electrónico</span>
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {!isDemo && (
          <label className="field">
            <span className="field__label">Contraseña (8 caracteres como mínimo)</span>
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="note" role="status">
            {notice}
          </p>
        )}
        <button className="button" type="submit" disabled={busy}>
          {busy ? 'Un momento…' : mode === 'signup' ? 'Crear cuenta' : 'Entrar'}
        </button>
      </form>
      {!isDemo && mode === 'login' && <p><button type="button" className="link-button" onClick={sendResetLink} disabled={busy || resetSent}>¿Has olvidado tu contraseña?</button></p>}
      <p>
        {mode === 'signup' ? '¿Ya tienes cuenta? ' : '¿Todavía no tienes cuenta? '}
        <button type="button" className="link-button" onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
          {mode === 'signup' ? 'Entrar' : 'Crear cuenta'}
        </button>
      </p>
    </section>
  )
}
