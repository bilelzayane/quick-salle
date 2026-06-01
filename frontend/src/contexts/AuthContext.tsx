import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react'
import { authApi, setLoggingIn } from '../services/api'
import { User, LoginCredentials, RegisterData } from '../types'

interface AuthContextType {
  user: User | null
  token: string | null
  login: (credentials: LoginCredentials) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  // Fournit l'état d'authentification à l'application entière.
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const isInitialized = useRef(false)
  const isLoggingIn = useRef(false)

  useEffect(() => {
    if (isInitialized.current) return

    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token')
      if (storedToken && !isLoggingIn.current) {
        try {
          const userData = await authApi.getCurrentUser(storedToken)
          setUser(userData)
          setToken(storedToken)
        } catch (error) {
          localStorage.removeItem('token')
          setToken(null)
          setUser(null)
        }
      } else if (!storedToken) {
        setToken(null)
        setUser(null)
      }
      setLoading(false)
      isInitialized.current = true
    }
    checkAuth()
  }, [])

  const login = async (credentials: LoginCredentials) => {
    isLoggingIn.current = true
    setLoggingIn(true)

    try {
      const response = await authApi.login(credentials)

      const newToken = response.access_token


      localStorage.setItem('token', newToken)

      await new Promise(resolve => setTimeout(resolve, 50))

      setToken(newToken)
      setUser(response.user)

      await new Promise(resolve => setTimeout(resolve, 100))

      isLoggingIn.current = false
      setLoggingIn(false)
    } catch (error: any) {
      isLoggingIn.current = false
      setLoggingIn(false)
      setToken(null)
      setUser(null)
      localStorage.removeItem('token')
      throw error
    }
  }

  const register = async (data: RegisterData) => {
    await authApi.register(data)
    await login({ email: data.email, mot_de_passe: data.mot_de_passe })
  }

  const logout = () => {
    isLoggingIn.current = false
    setLoggingIn(false)
    setToken(null)
    setUser(null)
    localStorage.removeItem('token')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook personnalisé pour accéder au contexte d'authentification.
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}



