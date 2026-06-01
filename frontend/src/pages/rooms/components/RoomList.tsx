import { MouseEvent } from "react";
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  MapPinIcon,
  UsersIcon,
  DollarIcon,
} from "../../../components/common/Icons";
import { Equipement, Salle, TypeSalle } from "../../../types";

interface RoomListProps {
  userRole?: string | null;
  salles: Salle[];
  types: TypeSalle[];
  equipements: Equipement[];
  selectedTypes: number[];
  filterOpen: boolean;
  onFilterToggle: () => void;
  onAllTypesSelect: () => void;
  onTypeToggle: (typeId: number, checked: boolean) => void;
  canDeleteSalle: (salleId: number) => boolean;
  onEditSalle: (salle: Salle, e: MouseEvent<HTMLButtonElement>) => void;
  onDeleteSalle: (
    salleId: number,
    salleName: string,
    e: MouseEvent<HTMLButtonElement>,
  ) => void;
  onSalleClick: (salleId: number) => void;
  onCreateSalle: () => void;
}

export default function RoomList({
  userRole,
  salles,
  types,
  selectedTypes,
  filterOpen,
  onFilterToggle,
  onAllTypesSelect,
  onTypeToggle,
  canDeleteSalle,
  onEditSalle,
  onDeleteSalle,
  onSalleClick,
  onCreateSalle,
}: RoomListProps) {
  return (
    <>
      <div className="salles-header">
        <div className="salles-title-section">
          <h1>Salles disponibles</h1>
          <p className="salles-subtitle">
            {userRole === "admin"
              ? "Gérez les salles disponibles"
              : "Cliquez sur une salle pour voir le calendrier, puis sur une date pour réserver"}
          </p>
        </div>
        {userRole === "admin" && (
          <div className="salles-actions">
            <button
              onClick={onCreateSalle}
              className="btn-primary btn-create-salle"
            >
              <PlusIcon size={18} />
              <span>Ajouter une salle</span>
            </button>
          </div>
        )}
      </div>

      <div className="filters">
        <button
          type="button"
          className={`filter-toggle-btn ${filterOpen ? "active" : ""}`}
          onClick={onFilterToggle}
        >
          Filtrer par type de salle
        </button>
        {filterOpen && (
          <div className="filter-options">
            <label className="filter-option">
              <input
                type="checkbox"
                checked={selectedTypes.length === 0}
                onChange={() => onAllTypesSelect()}
              />
              <span>Tous les types</span>
            </label>
            {types.map((type) => (
              <label key={type.id_type} className="filter-option">
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(type.id_type)}
                  onChange={(e) => onTypeToggle(type.id_type, e.target.checked)}
                />
                <span>{type.libelle}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="salles-grid">
        {salles.map((salle) => (
          <div
            key={salle.id_salle}
            className="salle-card"
            onClick={() => onSalleClick(salle.id_salle)}
          >
            {userRole === "admin" && (
              <div
                className="salle-admin-actions"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={(e) => onEditSalle(salle, e)}
                  className="btn-edit-salle"
                  title="Modifier"
                >
                  <EditIcon size={18} />
                </button>
                <button
                  onClick={(e) => onDeleteSalle(salle.id_salle, salle.nom, e)}
                  className={`btn-delete-salle ${!canDeleteSalle(salle.id_salle) ? "disabled" : ""}`}
                  title={
                    canDeleteSalle(salle.id_salle)
                      ? "Supprimer"
                      : "Impossible de supprimer (réservations actives)"
                  }
                  disabled={!canDeleteSalle(salle.id_salle)}
                >
                  <TrashIcon size={18} />
                </button>
              </div>
            )}
            <h3>{salle.nom}</h3>
            <p className="salle-type">{salle.type_salle.libelle}</p>
            <p className="salle-location">
              <MapPinIcon size={16} />
              <span>{salle.localisation}</span>
            </p>
            <p className="salle-capacity">
              <UsersIcon size={16} />
              <span>Capacité: {salle.capacite} personnes</span>
            </p>
            <p className="salle-price">
              <DollarIcon size={16} />
              <span>{salle.prix_heure} DT / heure</span>
            </p>
            {salle.equipements && salle.equipements.length > 0 && (
              <div className="salle-equipements">
                <strong>Équipements :</strong>{" "}
                {salle.equipements.map((eq: Equipement) => eq.nom).join(", ")}
              </div>
            )}
            <div
              className={`salle-status ${salle.disponible ? "available" : "unavailable"}`}
            >
              {salle.disponible ? (
                <>
                  <CheckCircleIcon size={16} />
                  <span>Disponible</span>
                </>
              ) : (
                <>
                  <XCircleIcon size={16} />
                  <span>Indisponible</span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
