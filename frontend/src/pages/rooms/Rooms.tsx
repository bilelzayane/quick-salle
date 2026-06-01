import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { sallesApi, typesSallesApi, reservationsApi, equipementsApi } from '../../services/api'
import { Salle, SalleCreate, TypeSalle, Equipement } from '../../types'
import { addDays } from 'date-fns'
import RoomList from './components/RoomList'
import RoomCalendarDialog from './components/RoomCalendarDialog'
import TypesSection from './components/TypesSection'
import EquipementsSection from './components/EquipementsSection'
import './Rooms.css'

type TabType = 'rooms' | 'types' | 'equipments'

export default function Rooms() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const location = useLocation()
  const navigate = useNavigate()

  const getActiveTabFromPath = (pathname: string): TabType => {
    if (pathname === '/rooms/types') return 'types'
    if (pathname === '/rooms/equipments') return 'equipments'
    return 'rooms'
  }

  const [activeTab, setActiveTab] = useState<TabType>(getActiveTabFromPath(location.pathname))
  const [selectedTypes, setSelectedTypes] = useState<number[]>([])
  const [selectedSalle, setSelectedSalle] = useState<number | null>(null)
  const [calendarDate, setCalendarDate] = useState<Date>(new Date())
  const [filterOpen, setFilterOpen] = useState(false)
  const [editingSalle, setEditingSalle] = useState<Salle | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const [editingType, setEditingType] = useState<TypeSalle | null>(null)
  const [showEditTypeModal, setShowEditTypeModal] = useState(false)
  const [showCreateTypeModal, setShowCreateTypeModal] = useState(false)

  const [editingEquipement, setEditingEquipement] = useState<Equipement | null>(null)
  const [showEditEquipementModal, setShowEditEquipementModal] = useState(false)
  const [showCreateEquipementModal, setShowCreateEquipementModal] = useState(false)

  useEffect(() => {
    const tab = getActiveTabFromPath(location.pathname)
    setActiveTab(tab)
  }, [location.pathname])

  const handleTabChange = (tab: TabType) => {
    if (tab === 'rooms') {
      navigate('/rooms')
    } else if (tab === 'types') {
      navigate('/rooms/types')
    } else if (tab === 'equipments') {
      navigate('/rooms/equipments')
    }
  }

  const { data: allSalles = [], isLoading } = useQuery({
    queryKey: ['salles'],
    queryFn: () => sallesApi.getAll(undefined, undefined),
  })

  const salles = selectedTypes.length === 0
    ? allSalles
    : allSalles.filter((salle) => selectedTypes.includes(salle.id_type))

  const { data: types = [] } = useQuery({
    queryKey: ['types-salles'],
    queryFn: () => typesSallesApi.getAll(),
  })

  const { data: equipements = [] } = useQuery({
    queryKey: ['equipements'],
    queryFn: () => equipementsApi.getAll(),
  })

  const { data: reservations = [] } = useQuery({
    queryKey: ['reservations', selectedSalle],
    queryFn: () => {
      if (!selectedSalle) return []
      return reservationsApi.getAll(undefined, selectedSalle)
    },
    enabled: !!selectedSalle,
  })

  const { data: allReservations = [] } = useQuery({
    queryKey: ['all-reservations-for-delete'],
    queryFn: () => reservationsApi.getAll(),
    enabled: user?.role === 'admin',
  })

  const createMutation = useMutation({
    mutationFn: (data: SalleCreate) => sallesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salles'] })
      setShowCreateModal(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<SalleCreate> }) =>
      sallesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salles'] })
      setShowEditModal(false)
      setEditingSalle(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => sallesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salles'] })
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Impossible de supprimer cette salle. Elle contient des réservations actives.')
    },
  })

  const createTypeMutation = useMutation({
    mutationFn: (data: { libelle: string; description?: string }) =>
      typesSallesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['types-salles'] })
      setShowCreateTypeModal(false)
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Erreur lors de la création')
    },
  })

  const updateTypeMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: { libelle: string; description?: string } }) =>
      typesSallesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['types-salles'] })
      queryClient.invalidateQueries({ queryKey: ['salles'] })
      setShowEditTypeModal(false)
      setEditingType(null)
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Erreur lors de la mise à jour')
    },
  })

  const deleteTypeMutation = useMutation({
    mutationFn: (id: number) => typesSallesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['types-salles'] })
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Impossible de supprimer ce type. Il est utilisé par des salles.')
    },
  })

  const createEquipementMutation = useMutation({
    mutationFn: (data: { nom: string; description?: string }) =>
      equipementsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipements'] })
      setShowCreateEquipementModal(false)
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Erreur lors de la création')
    },
  })

  const handleSaveCreateEquipement = (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const formData = new FormData(form)

    createEquipementMutation.mutate({
      nom: formData.get('nom') as string,
      description: (formData.get('description') as string) || undefined,
    })
  }

  const updateEquipementMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: { nom: string; description?: string } }) =>
      equipementsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipements'] })
      setShowEditEquipementModal(false)
      setEditingEquipement(null)
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Erreur lors de la mise à jour')
    },
  })

  const deleteEquipementMutation = useMutation({
    mutationFn: (id: number) => equipementsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipements'] })
    },
    onError: (error: any) => {
      alert(error?.response?.data?.detail || 'Impossible de supprimer cet équipement. Il est utilisé par des salles.')
    },
  })

  const canDeleteSalle = (salleId: number) => {
    return !allReservations.some(
      (res) => res.id_salle === salleId && res.statut !== 'Annulée'
    )
  }

  const handleSalleClick = (salleId: number) => {
    setSelectedSalle(salleId)
  }

  const handleEdit = (salle: Salle, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    setEditingSalle({ ...salle })
    setShowEditModal(true)
  }

  const handleDelete = (salleId: number, salleName: string, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (!canDeleteSalle(salleId)) {
      alert('Impossible de supprimer cette salle. Elle contient des réservations actives.')
      return
    }
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer la salle "${salleName}" ?`)) {
      deleteMutation.mutate(salleId)
    }
  }

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingSalle) return

    updateMutation.mutate({
      id: editingSalle.id_salle,
      data: {
        nom: editingSalle.nom,
        capacite: editingSalle.capacite,
        localisation: editingSalle.localisation,
        equipements: editingSalle.equipements?.map((eq: Equipement) => eq.id_equipement) || [],
        prix_heure: editingSalle.prix_heure,
        id_type: editingSalle.id_type,
        disponible: editingSalle.disponible,
      },
    })
  }

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const formData = new FormData(form)

    const equipementsValues = formData.getAll('equipements')
    const equipementsArr = equipementsValues.map((id) => Number(id))

    createMutation.mutate({
      nom: formData.get('nom') as string,
      capacite: Number(formData.get('capacite')),
      localisation: formData.get('localisation') as string,
      equipements: equipementsArr,
      prix_heure: Number(formData.get('prix_heure')),
      id_type: Number(formData.get('id_type')),
      disponible: formData.get('disponible') === 'on',
    } as SalleCreate)
  }

  const handleDateClick = (date: Date, salleId: number) => {
    const startDate = new Date(date)
    startDate.setHours(9, 0, 0, 0)
    const endDate = new Date(startDate)
    endDate.setHours(11, 0, 0, 0)

    navigate('/reservations/nouvelle', {
      state: {
        id_salle: salleId,
        date_debut: startDate.toISOString().slice(0, 16),
        date_fin: endDate.toISOString().slice(0, 16),
      },
    })
  }

  const handleCalendarDateChange = (dateStr: string) => {
    if (dateStr) {
      setCalendarDate(new Date(dateStr))
    }
  }

  const goToPreviousWeek = () => {
    setCalendarDate(addDays(calendarDate, -7))
  }

  const goToNextWeek = () => {
    setCalendarDate(addDays(calendarDate, 7))
  }

  const goToToday = () => {
    setCalendarDate(new Date())
  }

  const canDeleteType = (typeId: number) => {
    return !salles.some((salle) => salle.id_type === typeId)
  }

  const getSallesCount = (typeId: number) => {
    return salles.filter((salle) => salle.id_type === typeId).length
  }

  const handleEditType = (type: TypeSalle) => {
    setEditingType({ ...type })
    setShowEditTypeModal(true)
  }

  const handleDeleteType = (typeId: number, typeName: string) => {
    if (!canDeleteType(typeId)) {
      alert('Impossible de supprimer ce type. Il est utilisé par des salles.')
      return
    }
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le type "${typeName}" ?`)) {
      deleteTypeMutation.mutate(typeId)
    }
  }

  const handleSaveEditType = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingType) return

    updateTypeMutation.mutate({
      id: editingType.id_type,
      data: {
        libelle: editingType.libelle,
        description: editingType.description || undefined,
      },
    })
  }

  const handleSaveCreateType = (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const formData = new FormData(form)

    createTypeMutation.mutate({
      libelle: formData.get('libelle') as string,
      description: (formData.get('description') as string) || undefined,
    })
  }

  const canDeleteEquipement = (equipementId: number) => {
    return !salles.some((salle) => salle.equipements?.some((eq: Equipement) => eq.id_equipement === equipementId))
  }

  const getSallesCountForEquipement = (equipementId: number) => {
    return salles.filter((salle) => salle.equipements?.some((eq: Equipement) => eq.id_equipement === equipementId)).length
  }

  const handleEditEquipement = (equipement: Equipement) => {
    setEditingEquipement({ ...equipement })
    setShowEditEquipementModal(true)
  }

  const handleDeleteEquipement = (equipementId: number, equipementName: string) => {
    if (!canDeleteEquipement(equipementId)) {
      alert('Impossible de supprimer cet équipement. Il est utilisé par des salles.')
      return
    }
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'équipement "${equipementName}" ?`)) {
      deleteEquipementMutation.mutate(equipementId)
    }
  }

  const handleSaveEditEquipement = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingEquipement) return

    updateEquipementMutation.mutate({
      id: editingEquipement.id_equipement,
      data: {
        nom: editingEquipement.nom,
        description: editingEquipement.description || undefined,
      },
    })
  }

  const selectedSalleObj = selectedSalle ? salles.find((s) => s.id_salle === selectedSalle) : null
  const isRoomsSection = activeTab === 'rooms' || user?.role !== 'admin'

  if (isLoading) return <div className="salles-loading">Chargement...</div>

  return (
    <div className="salles">
      {user?.role === 'admin' && (
        <div className="salles-tabs">
          <button
            className={`salles-tab ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => handleTabChange('rooms')}
          >
            Salles disponibles
          </button>
          <button
            className={`salles-tab ${activeTab === 'types' ? 'active' : ''}`}
            onClick={() => handleTabChange('types')}
          >
            Types de Salles
          </button>
          <button
            className={`salles-tab ${activeTab === 'equipments' ? 'active' : ''}`}
            onClick={() => handleTabChange('equipments')}
          >
            Équipements
          </button>
        </div>
      )}

      {isRoomsSection && (
        <>
          <RoomList
            userRole={user?.role}
            salles={salles}
            types={types}
            equipements={equipements}
            selectedTypes={selectedTypes}
            filterOpen={filterOpen}
            onFilterToggle={() => setFilterOpen(!filterOpen)}
            onAllTypesSelect={() => setSelectedTypes([])}
            onTypeToggle={(typeId, checked) => {
              if (checked) {
                setSelectedTypes([...selectedTypes, typeId])
              } else {
                const selected = selectedTypes.filter((id) => id !== typeId)
                setSelectedTypes(selected.length === 0 ? [] : selected)
              }
            }}
            canDeleteSalle={canDeleteSalle}
            onEditSalle={handleEdit}
            onDeleteSalle={handleDelete}
            onSalleClick={handleSalleClick}
            onCreateSalle={() => setShowCreateModal(true)}
          />

          {selectedSalleObj && (
            <RoomCalendarDialog
              salle={selectedSalleObj}
              reservations={reservations}
              calendarDate={calendarDate}
              onClose={() => setSelectedSalle(null)}
              onDateChange={handleCalendarDateChange}
              onPreviousWeek={goToPreviousWeek}
              onNextWeek={goToNextWeek}
              onToday={goToToday}
              onSelectDate={(date) => {
                handleDateClick(date, selectedSalleObj.id_salle)
                setSelectedSalle(null)
              }}
            />
          )}

          {showEditModal && editingSalle && (
            <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Modifier la salle</h2>
                <form onSubmit={handleSaveEdit}>
                  <div className="form-group">
                    <label>Nom *</label>
                    <input
                      type="text"
                      value={editingSalle.nom}
                      onChange={(e) => setEditingSalle({ ...editingSalle, nom: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Type de salle *</label>
                    <select
                      value={editingSalle.id_type}
                      onChange={(e) => setEditingSalle({ ...editingSalle, id_type: Number(e.target.value) })}
                      required
                    >
                      {types.map((type) => (
                        <option key={type.id_type} value={type.id_type}>
                          {type.libelle}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Localisation *</label>
                    <input
                      type="text"
                      value={editingSalle.localisation}
                      onChange={(e) => setEditingSalle({ ...editingSalle, localisation: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Capacité *</label>
                    <input
                      type="number"
                      value={editingSalle.capacite}
                      onChange={(e) => setEditingSalle({ ...editingSalle, capacite: Number(e.target.value) })}
                      required
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Prix par heure (DT) *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editingSalle.prix_heure}
                      onChange={(e) => setEditingSalle({ ...editingSalle, prix_heure: Number(e.target.value) })}
                      required
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Équipements</label>
                    <div className="equipements-select">
                      {equipements.map((equipement: Equipement) => (
                        <label key={equipement.id_equipement} className="equipement-checkbox">
                          <input
                            type="checkbox"
                            checked={editingSalle.equipements?.some((eq: Equipement) => eq.id_equipement === equipement.id_equipement) || false}
                            onChange={(e) => {
                              const currentEquipements = editingSalle.equipements || []
                              if (e.target.checked) {
                                setEditingSalle({ ...editingSalle, equipements: [...currentEquipements, equipement] })
                              } else {
                                setEditingSalle({ ...editingSalle, equipements: currentEquipements.filter((eq: Equipement) => eq.id_equipement !== equipement.id_equipement) })
                              }
                            }}
                          />
                          <span>{equipement.nom}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={editingSalle.disponible}
                        onChange={(e) => setEditingSalle({ ...editingSalle, disponible: e.target.checked })}
                      />
                      Disponible
                    </label>
                  </div>
                  <div className="modal-actions">
                    <button type="submit" className="btn-primary" disabled={updateMutation.isPending}>
                      {updateMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditModal(false)
                        setEditingSalle(null)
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

          {showCreateModal && (
            <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Ajouter une salle</h2>
                <form onSubmit={handleSaveCreate}>
                  <div className="form-group">
                    <label>Nom *</label>
                    <input type="text" name="nom" required />
                  </div>
                  <div className="form-group">
                    <label>Type de salle *</label>
                    <select name="id_type" required>
                      {types.map((type) => (
                        <option key={type.id_type} value={type.id_type}>
                          {type.libelle}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Localisation *</label>
                    <input type="text" name="localisation" required />
                  </div>
                  <div className="form-group">
                    <label>Capacité *</label>
                    <input type="number" name="capacite" required min="1" />
                  </div>
                  <div className="form-group">
                    <label>Prix par heure (DT) *</label>
                    <input type="number" step="0.01" name="prix_heure" required min="0" />
                  </div>
                  <div className="form-group">
                    <label>Équipements</label>
                    <div className="equipements-select">
                      {equipements.map((equipement: Equipement) => (
                        <label key={equipement.id_equipement} className="equipement-checkbox">
                          <input type="checkbox" name="equipements" value={equipement.id_equipement} />
                          <span>{equipement.nom}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>
                      <input type="checkbox" name="disponible" defaultChecked />
                      Disponible
                    </label>
                  </div>
                  <div className="modal-actions">
                    <button type="submit" className="btn-primary" disabled={createMutation.isPending}>
                      {createMutation.isPending ? 'Création...' : 'Créer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="btn-secondary"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'types' && user?.role === 'admin' && (
        <TypesSection
          types={types}
          getSallesCount={getSallesCount}
          onCreateType={() => setShowCreateTypeModal(true)}
          onEditType={handleEditType}
          onDeleteType={handleDeleteType}
        />
      )}

      {activeTab === 'equipments' && user?.role === 'admin' && (
        <EquipementsSection
          equipements={equipements}
          getSallesCount={getSallesCountForEquipement}
          onCreateEquipement={() => setShowCreateEquipementModal(true)}
          onEditEquipement={handleEditEquipement}
          onDeleteEquipement={handleDeleteEquipement}
        />
      )}

      {showEditTypeModal && editingType && (
        <div className="modal-overlay" onClick={() => setShowEditTypeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Modifier le type de salle</h2>
            <form onSubmit={handleSaveEditType}>
              <div className="form-group">
                <label>Libellé *</label>
                <input
                  type="text"
                  value={editingType.libelle}
                  onChange={(e) => setEditingType({ ...editingType, libelle: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={editingType.description || ''}
                  onChange={(e) => setEditingType({ ...editingType, description: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={updateTypeMutation.isPending}>
                  {updateTypeMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditTypeModal(false)
                    setEditingType(null)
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

      {showCreateTypeModal && (
        <div className="modal-overlay" onClick={() => setShowCreateTypeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Ajouter un type de salle</h2>
            <form onSubmit={handleSaveCreateType}>
              <div className="form-group">
                <label>Libellé *</label>
                <input type="text" name="libelle" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" rows={4} />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={createTypeMutation.isPending}>
                  {createTypeMutation.isPending ? 'Création...' : 'Créer'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateTypeModal(false)}
                  className="btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditEquipementModal && editingEquipement && (
        <div className="modal-overlay" onClick={() => setShowEditEquipementModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Modifier l'équipement</h2>
            <form onSubmit={handleSaveEditEquipement}>
              <div className="form-group">
                <label>Nom *</label>
                <input
                  type="text"
                  value={editingEquipement.nom}
                  onChange={(e) => setEditingEquipement({ ...editingEquipement, nom: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={editingEquipement.description || ''}
                  onChange={(e) => setEditingEquipement({ ...editingEquipement, description: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={updateEquipementMutation.isPending}>
                  {updateEquipementMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditEquipementModal(false)
                    setEditingEquipement(null)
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

      {showCreateEquipementModal && (
        <div className="modal-overlay" onClick={() => setShowCreateEquipementModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Ajouter un équipement</h2>
            <form onSubmit={handleSaveCreateEquipement}>
              <div className="form-group">
                <label>Nom *</label>
                <input type="text" name="nom" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" rows={4} />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={createEquipementMutation.isPending}>
                  {createEquipementMutation.isPending ? 'Création...' : 'Créer'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateEquipementModal(false)}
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
