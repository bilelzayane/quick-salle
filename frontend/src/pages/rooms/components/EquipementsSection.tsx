import { EditIcon, TrashIcon, PlusIcon } from '../../../components/common/Icons'
import { Equipement } from '../../../types'

interface EquipementsSectionProps {
  equipements: Equipement[]
  getSallesCount: (equipementId: number) => number
  onCreateEquipement: () => void
  onEditEquipement: (equipement: Equipement) => void
  onDeleteEquipement: (equipementId: number, equipementName: string) => void
}

export default function EquipementsSection({
  equipements,
  getSallesCount,
  onCreateEquipement,
  onEditEquipement,
  onDeleteEquipement,
}: EquipementsSectionProps) {
  return (
    <div className="salles-equipements-content">
      <div className="salles-equipements-header">
        <div>
          <h1>Gestion des Équipements</h1>
          <p className="salles-equipements-subtitle">Gérer les équipements disponibles</p>
        </div>
        <div>
          <button onClick={onCreateEquipement} className="btn-primary btn-create-equipement">
            <PlusIcon size={18} />
            <span>Ajouter un équipement</span>
          </button>
        </div>
      </div>

      <div className="salles-equipements-table-container">
        <table className="salles-equipements-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Description</th>
              <th>Salles utilisant cet équipement</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {equipements.map((equipement) => {
              const sallesCount = getSallesCount(equipement.id_equipement)
              return (
                <tr key={equipement.id_equipement}>
                  <td>{equipement.id_equipement}</td>
                  <td>{equipement.nom}</td>
                  <td>{equipement.description || '-'}</td>
                  <td>
                    <span className={`usage-badge ${sallesCount > 0 ? 'used' : 'unused'}`}>
                      {sallesCount} salle{sallesCount !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => onEditEquipement(equipement)}
                        className="btn-edit"
                        title="Modifier"
                      >
                        <EditIcon size={18} />
                      </button>
                      <button
                        onClick={() => onDeleteEquipement(equipement.id_equipement, equipement.nom)}
                        className={`btn-delete ${sallesCount > 0 ? 'disabled' : ''}`}
                        title={sallesCount > 0 ? 'Impossible de supprimer (utilisé par des salles)' : 'Supprimer'}
                        disabled={sallesCount > 0}
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
