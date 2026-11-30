import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import useTheme from '../hooks/useTheme.js'

export default function Layout() {
  const { user, profile, isDemo, signOut } = useAuth()
  const navigate = useNavigate()
  const { theme, next } = useTheme()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header>
        {isDemo && (
          <p className="demo-banner" role="note">
            Modo demo: tus datos se guardan solo en este navegador.
          </p>
        )}
        <div className="topbar">
          <Link to="/" className="brand" aria-label="Coffee & Candles, inicio">
            <span className="brand__seal" aria-hidden="true"><span>☕</span><i>✦</i></span>
            <span className="brand__name">Coffee <em>&</em> Candles</span>
          </Link>
          <nav className="topbar__nav" aria-label="Principal">
            {user ? (
              <>
                <NavLink to="/biblioteca">Biblioteca</NavLink>
                <NavLink to="/descubrir">Descubrir</NavLink>
                <NavLink to="/sociedad">The Society</NavLink>
                <NavLink to="/buscar">Añadir libro</NavLink>
                {profile && <NavLink to={`/u/${profile.username}`}>Mi perfil</NavLink>}
                <NavLink to="/ajustes">Ajustes</NavLink>
                <button type="button" className="link-button" onClick={handleSignOut}>
                  Salir
                </button>
              </>
            ) : (
              <NavLink to="/entrar">Entrar</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main id="contenido" className="content">
        <Outlet />
      </main>
      <footer className="footer">
        <p>Coffee & Candles · un refugio para lectores. Libros de Open Library.</p>
        <p>
          <button type="button" className="link-button" onClick={next} aria-label={`Tema ${theme}. Pulsa para cambiarlo`}>
            Tema: {theme}
          </button>
        </p>
      </footer>
    </div>
  )
}
