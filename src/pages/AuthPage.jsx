import { useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Turnstile } from '@marsidev/react-turnstile'
import { useAuth } from '../context/AuthContext.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY

export default function AuthPage() {
  const { user, signIn, signUp, requestPasswordReset } = useAuth()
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
  const [captchaToken, setCaptchaToken] = useState('')
  const turnstileRef = useRef(null)
  const target = location.state?.from ?? '/biblioteca'

  if (user) return <Navigate to={target} replace />

  // Cada token sirve una sola vez: tras cada envío se reinicia el widget.
  function resetCaptcha() {
    setCaptchaToken('')
    turnstileRef.current?.reset()
  }

  function captchaMissing() {
    return Boolean(TURNSTILE_SITE_KEY) && !captchaToken
  }

  async function sendResetLink() {
    setError('')
    setNotice('')
    if (!email.trim()) { setError('Escribe tu correo electrónico para enviarte el enlace.'); return }
    if (captchaMissing()) { setError('Completa la verificación antes de continuar.'); return }
    setBusy(true)
    try {
      await requestPasswordReset(email.trim(), captchaToken)
      setResetSent(true)
      setNotice('Si existe una cuenta asociada, recibirás un enlace para crear una nueva contraseña.')
    } catch (e) {
      setError(e.message)
    } finally {
      resetCaptcha()
      setBusy(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (captchaMissing()) {
      setError('Completa la verificación antes de continuar.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { needsConfirmation } = await signUp(email, password, captchaToken)
        if (needsConfirmation) {
          setNotice('Te hemos enviado un correo. Confirma tu cuenta con el enlace y vuelve para entrar.')
          setMode('login')
          return
        }
      } else {
        await signIn(email, password, captchaToken)
      }
      navigate(target, { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      resetCaptcha()
      setBusy(false)
    }
  }

  return (
    <section className="page page--narrow">
      <h1>{mode === 'signup' ? 'Crea tu diario' : 'Entra en tu diario'}</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Correo electrónico</span>
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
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
        {TURNSTILE_SITE_KEY && (
          <Turnstile
            ref={turnstileRef}
            siteKey={TURNSTILE_SITE_KEY}
            onSuccess={setCaptchaToken}
            onExpire={() => setCaptchaToken('')}
            onError={() => setCaptchaToken('')}
          />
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
      {mode === 'login' && (
        <p>
          <button type="button" className="link-button" onClick={sendResetLink} disabled={busy || resetSent}>
            ¿Has olvidado tu contraseña?
          </button>
        </p>
      )}
      <p>
        {mode === 'signup' ? '¿Ya tienes cuenta? ' : '¿Todavía no tienes cuenta? '}
        <button type="button" className="link-button" onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
          {mode === 'signup' ? 'Entrar' : 'Crear cuenta'}
        </button>
      </p>
    </section>
  )
}
