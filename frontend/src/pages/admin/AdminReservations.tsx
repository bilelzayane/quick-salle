import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reservationsApi } from '../../services/api'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { CheckIcon, XIcon } from '../../components/common/Icons'
import './AdminReservations.css'

export default function AdminReservations() {
  const queryClient = useQueryClient()

  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ['admin-reservations'],
    queryFn: () => reservationsApi.getAll(),
  })

  const confirmMutation = useMutation({
    mutationFn: (id: number) => reservationsApi.confirm(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reservations'] })
      queryClient.invalidateQueries({ queryKey: ['reservations'] })
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Erreur lors de la confirmation')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, statut }: { id: number; statut: string }) =>
      reservationsApi.update(id, statut),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reservations'] })
      queryClient.invalidateQueries({ queryKey: ['reservations'] })
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Erreur lors de la mise à jour')
    },
  })

  if (isLoading) return <div className="admin-reservations-loading">Chargement...</div>

  const pendingReservations = reservations.filter((r) => r.statut === 'En attente')
  const confirmedReservations = reservations.filter((r) => r.statut === 'Confirmée')
  const cancelledReservations = reservations.filter((r) => r.statut === 'Annulée')

  return (
    <div className="admin-reservations">
      <div className="admin-reservations-header">
        <h1>Gestion des Réservations</h1>
        <div className="stats">
          <div className="stat-card pending">
            <span className="stat-number">{pendingReservations.length}</span>
            <span className="stat-label">En attente</span>
          </div>
          <div className="stat-card confirmed">
            <span className="stat-number">{confirmedReservations.length}</span>
            <span className="stat-label">Confirmées</span>
          </div>
          <div className="stat-card cancelled">
            <span className="stat-number">{cancelledReservations.length}</span>
            <span className="stat-label">Annulées</span>
          </div>
        </div>
      </div>

      <div className="reservations-tabs">
        <div className="tab-content">
          <h2>Réservations en attente ({pendingReservations.length})</h2>
          {pendingReservations.length === 0 ? (
            <p className="no-reservations">Aucune réservation en attente</p>
          ) : (
            <div className="reservations-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Utilisateur</th>
                    <th>Salle</th>
                    <th>Date début</th>
                    <th>Date fin</th>
                    <th>Montant</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingReservations.map((reservation) => (
                    <tr key={reservation.id_reservation}>
                      <td>{reservation.id_reservation}</td>
                      <td>
                        {reservation.utilisateur.prenom} {reservation.utilisateur.nom}
                        <br />
                        <small>{reservation.utilisateur.email}</small>
                      </td>
                      <td>
                        {reservation.salle.nom}
                        <br />
                        <small>{reservation.salle.localisation}</small>
                      </td>
                      <td>{format(new Date(reservation.date_debut), 'PPpp', { locale: fr })}</td>
                      <td>{format(new Date(reservation.date_fin), 'PPpp', { locale: fr })}</td>
                      <td>{reservation.montant_total} DT</td>
                      <td>
                        <span className={`status status-${reservation.statut.toLowerCase().replace(' ', '-')}`}>
                          {reservation.statut}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              if (window.confirm(`Confirmer la réservation #${reservation.id_reservation} ?`)) {
                                confirmMutation.mutate(reservation.id_reservation)
                              }
                            }}
                            className="btn-confirm"
                            disabled={confirmMutation.isPending || updateMutation.isPending}
                            title="Confirmer la réservation"
                          >
                            {confirmMutation.isPending ? (
                              <span>⏳</span>
                            ) : (
                              <>
                                <CheckIcon size={16} />
                                <span>Confirmer</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              if (window.confirm(`Refuser la réservation #${reservation.id_reservation} ?`)) {
                                updateMutation.mutate({
                                  id: reservation.id_reservation,
                                  statut: 'Annulée',
                                })
                              }
                            }}
                            className="btn-cancel"
                            disabled={updateMutation.isPending || confirmMutation.isPending}
                            title="Refuser la réservation"
                          >
                            {updateMutation.isPending ? (
                              <span>⏳</span>
                            ) : (
                              <>
                                <XIcon size={16} />
                                <span>Refuser</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
