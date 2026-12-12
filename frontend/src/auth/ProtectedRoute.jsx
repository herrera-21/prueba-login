import { Navigate, useLocation } from 'react-router-dom'
import { FullScreenLoader } from '../components/ui/FullScreenLoader.jsx'
import { useAuth } from './useAuth.js'

export function ProtectedRoute({ children }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <FullScreenLoader label="Verificando tu sesión..." />
  }

  if (status !== 'authenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return children
}
