from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models import Reservation, Salle, Utilisateur, RoleEnum, StatutEnum
from app.schemas import ReservationResponse, ReservationCreate, ReservationUpdate
from app.security import get_current_user

router = APIRouter(prefix="/reservations", tags=["Reservations"])

@router.get("", response_model=List[ReservationResponse])
def get_reservations(
    user_id: Optional[int] = None,
    salle_id: Optional[int] = None,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Reservation)
    

    if current_user.role == RoleEnum.client:
        query = query.filter(Reservation.id_utilisateur == current_user.id_utilisateur)
    elif user_id:
        query = query.filter(Reservation.id_utilisateur == user_id)
    
    if salle_id:
        query = query.filter(Reservation.id_salle == salle_id)
    
    return query.order_by(Reservation.date_debut.desc()).all()

@router.get("/{reservation_id}", response_model=ReservationResponse)
def get_reservation(
    reservation_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reservation = db.query(Reservation).filter(Reservation.id_reservation == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    

    if current_user.role == RoleEnum.client and reservation.id_utilisateur != current_user.id_utilisateur:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return reservation

@router.post("", response_model=ReservationResponse, status_code=status.HTTP_201_CREATED)
def create_reservation(
    reservation: ReservationCreate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    salle = db.query(Salle).filter(Salle.id_salle == reservation.id_salle).first()
    if not salle:
        raise HTTPException(status_code=404, detail="Salle not found")
    
    if not salle.disponible:
        raise HTTPException(status_code=400, detail="Salle not available")
    

    conflicting = db.query(Reservation).filter(
        Reservation.id_salle == reservation.id_salle,
        Reservation.statut != "Annulée",
        Reservation.date_debut < reservation.date_fin,
        Reservation.date_fin > reservation.date_debut
    ).first()
    
    if conflicting:
        raise HTTPException(status_code=400, detail="Salle already reserved for this time")
    
    duree_heures = (reservation.date_fin - reservation.date_debut).total_seconds() / 3600
    montant_total = float(salle.prix_heure) * duree_heures
    
 
    statut_initial = StatutEnum.confirmee if current_user.role == RoleEnum.admin else StatutEnum.en_attente
    

    db_reservation = Reservation(
        id_utilisateur=current_user.id_utilisateur,
        id_salle=reservation.id_salle,
        date_debut=reservation.date_debut,
        date_fin=reservation.date_fin,
        statut=statut_initial,
        montant_total=montant_total
    )
    db.add(db_reservation)
    db.commit()
    db.refresh(db_reservation)
    return db_reservation

@router.put("/{reservation_id}", response_model=ReservationResponse)
def update_reservation(
    reservation_id: int,
    reservation_update: ReservationUpdate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reservation = db.query(Reservation).filter(Reservation.id_reservation == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    
    if current_user.role == RoleEnum.client and reservation.id_utilisateur != current_user.id_utilisateur:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    statut = reservation_update.statut
    if statut:
        if current_user.role == RoleEnum.admin:
            reservation.statut = statut
        elif statut == "Annulée":
            reservation.statut = "Annulée"
        else:
            raise HTTPException(status_code=403, detail="Only admin can change status")
    
    db.commit()
    db.refresh(reservation)
    return reservation

@router.put("/{reservation_id}/confirm", response_model=ReservationResponse)
def confirm_reservation(
    reservation_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    reservation = db.query(Reservation).filter(Reservation.id_reservation == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    
    reservation.statut = "Confirmée"
    db.commit()
    db.refresh(reservation)
    return reservation

@router.delete("/{reservation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reservation(
    reservation_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reservation = db.query(Reservation).filter(Reservation.id_reservation == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    
    if current_user.role == RoleEnum.client and reservation.id_utilisateur != current_user.id_utilisateur:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    db.delete(reservation)
    db.commit()
    return None
