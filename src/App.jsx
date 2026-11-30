import { Navigate, Route, Routes } from 'react-router-dom'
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
import SocietyPage from './pages/SocietyPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

function Home() {
  const { user, loading } = useAuth()
  if (loading) return <p className="status-line">Cargando…</p>
  return user ? <Navigate to="/biblioteca" replace /> : <LandingPage />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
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
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
