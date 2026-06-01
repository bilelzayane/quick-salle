import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../contexts/AuthContext'
import { reservationsApi } from '../../services/api'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Link } from 'react-router-dom'
import { PlusIcon } from '../../components/common/Icons'
import './Reservations.css'

type SortOption = 'date-desc' | 'date-asc' | 'statut' | 'montant-desc' | 'montant-asc'

export default function Reservations() {
  const { user, token } = useAuth()
  const queryClient = useQueryClient()
  const [sortBy, setSortBy] = useState<SortOption>('date-desc')

  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ['reservations', user?.id_utilisateur],
    queryFn: () => reservationsApi.getAll(user?.id_utilisateur),
    enabled: !!token && !!user,
  })

  const sortedReservations = useMemo(() => {
    const sorted = [...reservations]

    switch (sortBy) {
      case 'date-desc':
        return sorted.sort((a, b) =>
          new Date(b.date_debut).getTime() - new Date(a.date_debut).getTime()
        )
      case 'date-asc':
        return sorted.sort((a, b) =>
          new Date(a.date_debut).getTime() - new Date(b.date_debut).getTime()
        )
      case 'statut':
        return sorted.sort((a, b) => {
          const order = { 'Confirmée': 1, 'En attente': 2, 'Annulée': 3 }
          return (order[a.statut as keyof typeof order] || 0) - (order[b.statut as keyof typeof order] || 0)
        })
      case 'montant-desc':
        return sorted.sort((a, b) => Number(b.montant_total) - Number(a.montant_total))
      case 'montant-asc':
        return sorted.sort((a, b) => Number(a.montant_total) - Number(b.montant_total))
      default:
        return sorted
    }
  }, [reservations, sortBy])

  const cancelMutation = useMutation({
    mutationFn: (id: number) => reservationsApi.update(id, 'Annulée'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] })
      queryClient.invalidateQueries({ queryKey: ['admin-reservations'] })
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Erreur lors de l\'annulation')
    },
  })

  if (isLoading) return <div>Chargement...</div>

  return (
    <div className="reservations">
      <div className="reservations-header">
        <h1>Mes Réservations</h1>
        <div className="header-actions">
          <div className="sort-controls">
            <label htmlFor="sort-select">Trier par:</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="sort-select"
            >
              <option value="date-desc">Date (plus récentes)</option>
              <option value="date-asc">Date (plus anciennes)</option>
              <option value="statut">Statut</option>
              <option value="montant-desc">Montant (décroissant)</option>
              <option value="montant-asc">Montant (croissant)</option>
            </select>
          </div>
          <Link to="/reservations/nouvelle" className="btn-primary btn-new-reservation">
            <PlusIcon size={18} />
            <span>Nouvelle réservation</span>
          </Link>
        </div>
      </div>

      {sortedReservations.length === 0 ? (
        <div className="empty-state">
          <p>Aucune réservation pour le moment.</p>
          <Link to="/reservations/nouvelle" className="btn-primary">
            Créer une réservation
          </Link>
        </div>
      ) : (
        <div className="reservations-list">
          {sortedReservations.map((reservation) => (
            <div key={reservation.id_reservation} className="reservation-item">
              <div className="reservation-info">
                <h3>{reservation.salle.nom}</h3>
                <p>{reservation.salle.localisation}</p>
                <p>
                  <strong>Début:</strong>{' '}
                  {format(new Date(reservation.date_debut), 'PPpp', { locale: fr })}
                </p>
                <p>
                  <strong>Fin:</strong>{' '}
                  {format(new Date(reservation.date_fin), 'PPpp', { locale: fr })}
                </p>
                <p>
                  <strong>Montant:</strong> {reservation.montant_total} DT
                </p>
              </div>
              <div className="reservation-actions">
                <span className={`status status-${reservation.statut.toLowerCase().replace(' ', '-')}`}>
                  {reservation.statut}
                </span>
                {reservation.statut !== 'Annulée' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (window.confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
                        cancelMutation.mutate(reservation.id_reservation)
                      }
                    }}
                    className="btn-cancel"
                    disabled={cancelMutation.isPending}
                  >
                    {cancelMutation.isPending ? 'Annulation...' : 'Annuler'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
