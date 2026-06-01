import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { User } from '../../types'
import { EditIcon, TrashIcon } from '../../components/common/Icons'
import './Admin.css'

export default function Admin() {
  const queryClient = useQueryClient()
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminApi.getAllUsers(),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<User> }) =>
      adminApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      setShowEditModal(false)
      setEditingUser(null)
    },
  })

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: number; role: 'admin' | 'client' }) =>
      adminApi.updateUserRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })

  const handleEdit = (user: User) => {
    setEditingUser({ ...user })
    setShowEditModal(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    updateMutation.mutate({
      id: editingUser.id_utilisateur,
      data: {
        nom: editingUser.nom,
        prenom: editingUser.prenom,
        email: editingUser.email,
        telephone: editingUser.telephone,
      },
    })
  }

  const handleRoleChange = (userId: number, newRole: 'admin' | 'client') => {
    if (window.confirm(`Changer le rôle de cet utilisateur en ${newRole}?`)) {
      updateRoleMutation.mutate({ id: userId, role: newRole })
    }
  }

  const handleDelete = (userId: number, userName: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${userName}?`)) {
      deleteMutation.mutate(userId)
    }
  }

  if (isLoading) return <div className="admin-loading">Chargement...</div>

  return (
    <div className="admin">
      <div className="admin-header">
        <h1>Gestion des Utilisateurs</h1>
        <p className="admin-subtitle">Gérer les utilisateurs du système</p>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Rôle</th>
              <th>Date création</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id_utilisateur}>
                <td>{user.id_utilisateur}</td>
                <td>{user.nom}</td>
                <td>{user.prenom}</td>
                <td>{user.email}</td>
                <td>{user.telephone || '-'}</td>
                <td>
                  <select
                    value={user.role}
                    onChange={(e) =>
                      handleRoleChange(user.id_utilisateur, e.target.value as 'admin' | 'client')
                    }
                    className="role-select"
                  >
                    <option value="client">Client</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>{new Date(user.date_creation).toLocaleDateString('fr-FR')}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      onClick={() => handleEdit(user)}
                      className="btn-edit"
                      title="Modifier"
                    >
                      <EditIcon size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(user.id_utilisateur, `${user.prenom} ${user.nom}`)}
                      className="btn-delete"
                      title="Supprimer"
                      disabled={deleteMutation.isPending}
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEditModal && editingUser && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Modifier l'utilisateur</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Nom *</label>
                <input
                  type="text"
                  value={editingUser.nom}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, nom: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Prénom *</label>
                <input
                  type="text"
                  value={editingUser.prenom}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, prenom: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={editingUser.email}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="tel"
                  value={editingUser.telephone || ''}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, telephone: e.target.value })
                  }
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingUser(null)
                  }}
                  className="btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
