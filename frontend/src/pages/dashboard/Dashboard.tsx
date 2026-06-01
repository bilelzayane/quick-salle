import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../contexts/AuthContext'
import { reservationsApi, sallesApi } from '../../services/api'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Link } from 'react-router-dom'
import './Dashboard.css'

export default function Dashboard() {
  const { user, token } = useAuth()

  const { data: reservations = [] } = useQuery({
    queryKey: ['reservations', user?.id_utilisateur],
    queryFn: async () => {
      const storedToken = localStorage.getItem('token')
      if (!storedToken) {
        throw new Error('Token non disponible')
      }
      return reservationsApi.getAll(user?.id_utilisateur)
    },
    enabled: !!token && !!user,
    retry: 2,
  })

  const { data: salles = [] } = useQuery({
    queryKey: ['salles'],
    queryFn: () => sallesApi.getAll(),
  })

  const upcomingReservations = reservations
    .filter((r) => new Date(r.date_debut) > new Date())
    .slice(0, 5)

  return (
    <div className="dashboard">
      <h1>Tableau de bord</h1>
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h2>Mes Réservations</h2>
          <div className="stat-number">{reservations.length}</div>
          <Link to="/reservations">Voir toutes</Link>
        </div>
        <div className="dashboard-card">
          <h2>Salles disponibles</h2>
          <div className="stat-number">{salles.filter((s) => s.disponible).length}</div>
          <Link to="/rooms">Voir les salles</Link>
        </div>
      </div>

      {upcomingReservations.length > 0 && (
        <div className="upcoming-reservations">
          <h2>Prochaines réservations</h2>
          <div className="reservations-list">
            {upcomingReservations.map((reservation) => (
              <div key={reservation.id_reservation} className="reservation-card">
                <h3>{reservation.salle.nom}</h3>
                <p>{reservation.salle.localisation}</p>
                <p>
                  {format(new Date(reservation.date_debut), 'PPpp', { locale: fr })} -{' '}
                  {format(new Date(reservation.date_fin), 'HH:mm', { locale: fr })}
                </p>
                <span className={`status status-${reservation.statut.toLowerCase().replace(' ', '-')}`}>
                  {reservation.statut}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="quick-actions">
        <Link to="/reservations/nouvelle" className="btn-primary">
          Nouvelle réservation
        </Link>
      </div>
    </div>
  )
}
