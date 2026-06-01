import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { MeetingTableIcon } from '../../components/common/Icons'
import './Auth.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [mot_de_passe, setMot_de_passe] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login({ email, mot_de_passe })
      await new Promise(resolve => setTimeout(resolve, 200))
      navigate('/dashboard')
    } catch (err: any) {
      const errorMessage = err?.response?.data?.detail || err?.message || 'Erreur de connexion'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <MeetingTableIcon size={48} color="#667eea" />
          <h1>QuickSalle</h1>
        </div>
        <h2>Connexion</h2>
        <form onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input
              type="password"
              value={mot_de_passe}
              onChange={(e) => setMot_de_passe(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p>
          Pas de compte ? <Link to="/register">S'inscrire</Link>
        </p>
        <p className="auth-home-link">
          <Link to="/">← Retour à l'accueil</Link>
        </p>
      </div>
    </div>
  )
}
