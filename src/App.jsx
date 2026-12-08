import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { isSupabaseConfigured } from './lib/supabase.js'
import Layout from './components/Layout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import { useAuth } from './context/AuthContext.jsx'
import AuthPage from './pages/AuthPage.jsx'
import BookPage from './pages/BookPage.jsx'
import LandingPage from './pages/LandingPage.jsx'
import DiscoverPage from './pages/DiscoverPage.jsx'
import LibraryPage from './pages/LibraryPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import SecurityPage from './pages/SecurityPage.jsx'
import CommunityPage from './pages/CommunityPage.jsx'
import SocietyPage from './pages/SocietyPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import ModerationPage from './pages/ModerationPage.jsx'
import RequireModerator from './components/RequireModerator.jsx'

function Home() {
  const { user, loading } = useAuth()
  if (loading) return <p className="status-line">Cargando…</p>
  return user ? <Navigate to="/biblioteca" replace /> : <LandingPage />
}

function SetupRequired() {
  return (
    <section className="page page--narrow">
      <h1>Conecta tu proyecto de Supabase</h1>
      <p>Para usar Coffee &amp; Candles, configura <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> en <code>.env.local</code> y reinicia la aplicación.</p>
      <p>Si aún no has preparado la base de datos, sigue la guía de despliegue y ejecuta las migraciones SQL del directorio <code>supabase/</code>.</p>
      <p><Link to="/seguridad">Consulta la página de seguridad y confianza</Link>.</p>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="seguridad" element={<SecurityPage />} />
        <Route path="comunidad" element={<CommunityPage />} />
        {!isSupabaseConfigured ? (
          <Route path="*" element={<SetupRequired />} />
        ) : (
          <>
            <Route index element={<Home />} />
            <Route path="entrar" element={<AuthPage />} />
            <Route path="restablecer" element={<ResetPasswordPage />} />
            <Route path="u/:username" element={<ProfilePage />} />
            <Route element={<RequireAuth />}>
              <Route path="biblioteca" element={<LibraryPage />} />
              <Route path="descubrir" element={<DiscoverPage />} />
              <Route path="sociedad" element={<SocietyPage />} />
              <Route path="buscar" element={<SearchPage />} />
              <Route path="libro/:bookId" element={<BookPage />} />
              <Route path="ajustes" element={<SettingsPage />} />
              <Route element={<RequireModerator />}>
                <Route path="moderacion" element={<ModerationPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </>
        )}
      </Route>
    </Routes>
  )
}
