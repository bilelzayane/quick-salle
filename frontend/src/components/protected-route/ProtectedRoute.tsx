import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, token, loading } = useAuth()

  if (loading) {
    return <div>Chargement...</div>
  }

  if (!user || !token) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
