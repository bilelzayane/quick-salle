from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models import Salle, TypeSalle, Equipement, Utilisateur, RoleEnum, Reservation
from app.schemas import (
    SalleResponse, SalleCreate, SalleBase,
    TypeSalleResponse, TypeSalleCreate, TypeSalleUpdate,
    EquipementResponse, EquipementCreate, EquipementUpdate
)
from app.security import get_current_user

router_salles = APIRouter(prefix="/salles", tags=["Rooms"])
router_types = APIRouter(prefix="/types-salles", tags=["Room Types"])
router_equipements = APIRouter(prefix="/equipements", tags=["Equipments"])


@router_salles.get("", response_model=List[SalleResponse])
def get_salles(
    type_id: Optional[int] = None,
    disponible: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Salle)
    if type_id:
        query = query.filter(Salle.id_type == type_id)
    if disponible is not None:
        query = query.filter(Salle.disponible == disponible)
    return query.all()

@router_salles.get("/{salle_id}", response_model=SalleResponse)
def get_salle(salle_id: int, db: Session = Depends(get_db)):
    salle = db.query(Salle).filter(Salle.id_salle == salle_id).first()
    if not salle:
        raise HTTPException(status_code=404, detail="Salle not found")
    return salle

@router_salles.post("", response_model=SalleResponse, status_code=status.HTTP_201_CREATED)
def create_salle(
    salle: SalleCreate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    salle_data = salle.dict()
    equipements_ids = salle_data.pop('equipements', [])
    
    db_salle = Salle(**salle_data)
    
    if equipements_ids:
        equipements = db.query(Equipement).filter(Equipement.id_equipement.in_(equipements_ids)).all()
        db_salle.equipements = equipements
    
    db.add(db_salle)
    db.commit()
    db.refresh(db_salle)
    return db_salle

@router_salles.put("/{salle_id}", response_model=SalleResponse)
def update_salle(
    salle_id: int,
    salle_update: SalleBase,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    salle = db.query(Salle).filter(Salle.id_salle == salle_id).first()
    if not salle:
        raise HTTPException(status_code=404, detail="Salle not found")
    
    salle.nom = salle_update.nom
    salle.capacite = salle_update.capacite
    salle.localisation = salle_update.localisation
    salle.prix_heure = salle_update.prix_heure
    salle.id_type = salle_update.id_type
    salle.disponible = salle_update.disponible
    
    if salle_update.equipements is not None:
        equipements = db.query(Equipement).filter(Equipement.id_equipement.in_(salle_update.equipements)).all()
        salle.equipements = equipements
    
    db.commit()
    db.refresh(salle)
    return salle

@router_salles.delete("/{salle_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_salle(
    salle_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    salle = db.query(Salle).filter(Salle.id_salle == salle_id).first()
    if not salle:
        raise HTTPException(status_code=404, detail="Salle not found")
    
    active_reservations = db.query(Reservation).filter(
        Reservation.id_salle == salle_id,
        Reservation.statut != "Annulée"
    ).first()
    
    if active_reservations:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete salle with active reservations. Please cancel all reservations first."
        )
    
    db.delete(salle)
    db.commit()
    return None



@router_types.get("", response_model=List[TypeSalleResponse])
def get_types_salles(db: Session = Depends(get_db)):
    return db.query(TypeSalle).all()

@router_types.post("", response_model=TypeSalleResponse, status_code=status.HTTP_201_CREATED)
def create_type_salle(
    type_salle: TypeSalleCreate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    existing = db.query(TypeSalle).filter(TypeSalle.libelle == type_salle.libelle).first()
    if existing:
        raise HTTPException(status_code=400, detail="Type de salle already exists")
    
    db_type = TypeSalle(**type_salle.dict())
    db.add(db_type)
    db.commit()
    db.refresh(db_type)
    return db_type

@router_types.put("/{type_id}", response_model=TypeSalleResponse)
def update_type_salle(
    type_id: int,
    type_update: TypeSalleUpdate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    type_salle = db.query(TypeSalle).filter(TypeSalle.id_type == type_id).first()
    if not type_salle:
        raise HTTPException(status_code=404, detail="Type de salle not found")
    
    if type_update.libelle != type_salle.libelle:
        existing = db.query(TypeSalle).filter(TypeSalle.libelle == type_update.libelle).first()
        if existing:
            raise HTTPException(status_code=400, detail="Type de salle with this name already exists")
    
    type_salle.libelle = type_update.libelle
    type_salle.description = type_update.description
    db.commit()
    db.refresh(type_salle)
    return type_salle

@router_types.delete("/{type_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_type_salle(
    type_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    type_salle = db.query(TypeSalle).filter(TypeSalle.id_type == type_id).first()
    if not type_salle:
        raise HTTPException(status_code=404, detail="Type de salle not found")
    
    salles_count = db.query(Salle).filter(Salle.id_type == type_id).count()
    if salles_count > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete type de salle. It is used by {salles_count} salle(s)."
        )
    
    db.delete(type_salle)
    db.commit()
    return None



@router_equipements.get("", response_model=List[EquipementResponse])
def get_equipements(db: Session = Depends(get_db)):
    return db.query(Equipement).all()

@router_equipements.post("", response_model=EquipementResponse, status_code=status.HTTP_201_CREATED)
def create_equipement(
    equipement: EquipementCreate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    existing = db.query(Equipement).filter(Equipement.nom == equipement.nom).first()
    if existing:
        raise HTTPException(status_code=400, detail="Equipement already exists")
    
    db_equipement = Equipement(**equipement.dict())
    db.add(db_equipement)
    db.commit()
    db.refresh(db_equipement)
    return db_equipement

@router_equipements.put("/{equipement_id}", response_model=EquipementResponse)
def update_equipement(
    equipement_id: int,
    equipement_update: EquipementUpdate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    equipement = db.query(Equipement).filter(Equipement.id_equipement == equipement_id).first()
    if not equipement:
        raise HTTPException(status_code=404, detail="Equipement not found")
    
    if equipement_update.nom != equipement.nom:
        existing = db.query(Equipement).filter(Equipement.nom == equipement_update.nom).first()
        if existing:
            raise HTTPException(status_code=400, detail="Equipement with this name already exists")
    
    equipement.nom = equipement_update.nom
    equipement.description = equipement_update.description
    db.commit()
    db.refresh(equipement)
    return equipement

@router_equipements.delete("/{equipement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_equipement(
    equipement_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    equipement = db.query(Equipement).filter(Equipement.id_equipement == equipement_id).first()
    if not equipement:
        raise HTTPException(status_code=404, detail="Equipement not found")
    
    salles_using = db.query(Salle).filter(Salle.equipements.any(Equipement.id_equipement == equipement_id)).count()
    if salles_using > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete equipement. It is used by {salles_using} salle(s)."
        )
    
    db.delete(equipement)
    db.commit()
    return None
