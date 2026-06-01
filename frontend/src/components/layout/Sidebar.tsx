import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { DashboardIcon, BuildingIcon, CalendarIcon, SettingsIcon, ClipboardIcon, MeetingTableIcon, LogoutIcon, CloseIcon } from '../common/Icons'
import './Sidebar.css'

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path: string) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/login')
    onClose?.()
  }

  return (
    <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-header">
        <h2>
          <MeetingTableIcon size={24} color="white" className="sidebar-logo-icon" />
          <span>QuickSalle</span>
        </h2>
        <button 
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Fermer le menu"
        >
          <CloseIcon size={20} color="white" />
        </button>
      </div>
      <nav className="sidebar-nav">
        <Link 
          to="/dashboard" 
          className={`sidebar-link ${isActive('/dashboard') ? 'active' : ''}`}
          onClick={onClose}
        >
          <DashboardIcon size={20} className="icon" />
          <span>Tableau de bord</span>
        </Link>
        <Link 
          to="/rooms" 
          className={`sidebar-link ${isActive('/rooms') ? 'active' : ''}`}
          onClick={onClose}
        >
          <BuildingIcon size={20} className="icon" />
          <span>Salles</span>
        </Link>
        <Link 
          to="/reservations" 
          className={`sidebar-link ${isActive('/reservations') ? 'active' : ''}`}
          onClick={onClose}
        >
          <CalendarIcon size={20} className="icon" />
          <span>Mes Réservations</span>
        </Link>
        {user?.role === 'admin' && (
          <>
            <Link 
              to="/admin" 
              className={`sidebar-link ${isActive('/admin') && !isActive('/admin/reservations') ? 'active' : ''}`}
              onClick={onClose}
            >
              <SettingsIcon size={20} className="icon" />
              <span>Gestion des Utilisateurs</span>
            </Link>
            <Link 
              to="/admin/reservations" 
              className={`sidebar-link ${isActive('/admin/reservations') ? 'active' : ''}`}
              onClick={onClose}
            >
              <ClipboardIcon size={20} className="icon" />
              <span>Réservations</span>
            </Link>
          </>
        )}
      </nav>
      <div className="sidebar-footer">
        <div className="user-info">
          <span className="user-name">{user?.prenom} {user?.nom}</span>
          <span className="user-email">{user?.email}</span>
        </div>
        <button onClick={handleLogout} className="sidebar-logout-btn" title="Déconnexion">
          <LogoutIcon size={20} className="icon" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  )
}
