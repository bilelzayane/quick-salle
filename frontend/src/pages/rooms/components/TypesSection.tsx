import { EditIcon, TrashIcon, PlusIcon } from '../../../components/common/Icons'
import { TypeSalle } from '../../../types'


interface TypesSectionProps {
  types: TypeSalle[]
  getSallesCount: (typeId: number) => number
  onCreateType: () => void
  onEditType: (type: TypeSalle) => void
  onDeleteType: (typeId: number, typeName: string) => void
}

export default function TypesSection({
  types,
  getSallesCount,
  onCreateType,
  onEditType,
  onDeleteType,
}: TypesSectionProps) {
  return (
    <div className="salles-types-content">
      <div className="salles-types-header">
        <div>
          <h1>Gestion des Types de Salles</h1>
          <p className="salles-types-subtitle">Gérer les types de salles disponibles</p>
        </div>
        <div>
          <button onClick={onCreateType} className="btn-primary btn-create-type">
            <PlusIcon size={18} />
            <span>Ajouter un type</span>
          </button>
        </div>
      </div>

      <div className="salles-types-table-container">
        <table className="salles-types-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Libellé</th>
              <th>Description</th>
              <th>Salles utilisant ce type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {types.map((type) => {
              const sallesCount = getSallesCount(type.id_type)
              return (
                <tr key={type.id_type}>
                  <td>{type.id_type}</td>
                  <td>{type.libelle}</td>
                  <td>{type.description || '-'}</td>
                  <td>
                    <span className={`usage-badge ${sallesCount > 0 ? 'used' : 'unused'}`}>
                      {sallesCount} salle{sallesCount !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => onEditType(type)} className="btn-edit" title="Modifier">
                        <EditIcon size={18} />
                      </button>
                      <button
                        onClick={() => onDeleteType(type.id_type, type.libelle)}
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
