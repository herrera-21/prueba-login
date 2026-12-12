import { Navigate } from 'react-router-dom'
import { FullScreenLoader } from '../components/ui/FullScreenLoader.jsx'
import { useAuth } from './useAuth.js'

export function PublicOnlyRoute({ children }) {
  const { status } = useAuth()

  if (status === 'loading') {
    return <FullScreenLoader label="Verificando tu sesión..." />
  }

  if (status === 'authenticated') {
    return <Navigate to="/productos" replace />
  }

  return children
}
