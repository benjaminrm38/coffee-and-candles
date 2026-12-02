import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function RequireModerator() {
  const { isModerator } = useAuth()
  return isModerator ? <Outlet /> : <Navigate to="/biblioteca" replace />
}
