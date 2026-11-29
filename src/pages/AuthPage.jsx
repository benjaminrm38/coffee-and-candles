import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const TITLES = { signup: 'Crea tu diario', login: 'Entra en tu diario', forgot: 'Recupera tu contraseña' }

export default function AuthPage() {
  const { user, isDemo, signIn, signUp, requestPasswordReset } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  usePageTitle('Entrar')
  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const target = location.state?.from ?? '/biblioteca'

  if (user) return <Navigate to={target} replace />

  function switchMode(next) {
    setMode(next)
    setError('')
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (mode !== 'forgot' && !isDemo && password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'forgot') {
        await requestPasswordReset(email)
        setNotice(
          'Si ese correo tiene una cuenta, te hemos enviado un enlace para elegir una contraseña nueva.',
        )
        return
      }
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

  const submitLabel = mode === 'signup' ? 'Crear cuenta' : mode === 'login' ? 'Entrar' : 'Enviar enlace'

  return (
    <section className="page page--narrow">
      <h1>{TITLES[mode]}</h1>
      {isDemo && (
        <p className="note">
          Estás en modo demo: escribe cualquier correo y no hace falta contraseña. Todo se guarda en este
          navegador.
        </p>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Correo electrónico</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {!isDemo && mode !== 'forgot' && (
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
          {busy ? 'Un momento…' : submitLabel}
        </button>
      </form>
      <p>
        {mode === 'signup'
          ? '¿Ya tienes cuenta? '
          : mode === 'login'
            ? '¿Todavía no tienes cuenta? '
            : '¿La recuerdas? '}
        <button
          type="button"
          className="link-button"
          onClick={() => switchMode(mode === 'signup' ? 'login' : mode === 'login' ? 'signup' : 'login')}
        >
          {mode === 'signup' ? 'Entrar' : mode === 'login' ? 'Crear cuenta' : 'Volver a entrar'}
        </button>
      </p>
      {mode === 'login' && !isDemo && (
        <p>
          <button type="button" className="link-button" onClick={() => switchMode('forgot')}>
            He olvidado mi contraseña
          </button>
        </p>
      )}
    </section>
  )
}
