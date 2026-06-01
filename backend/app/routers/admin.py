from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import Utilisateur, RoleEnum
from app.schemas import UtilisateurResponse, UtilisateurBase, RoleUpdate
from app.security import get_current_user

router = APIRouter(prefix="/admin", tags=["Admin Users Management"])

@router.get("/users", response_model=List[UtilisateurResponse])
def get_all_users(
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    return db.query(Utilisateur).all()

@router.get("/users/{user_id}", response_model=UtilisateurResponse)
def get_user(
    user_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    user = db.query(Utilisateur).filter(Utilisateur.id_utilisateur == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.put("/users/{user_id}", response_model=UtilisateurResponse)
def update_user(
    user_id: int,
    user_update: UtilisateurBase,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    user = db.query(Utilisateur).filter(Utilisateur.id_utilisateur == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_update.email != user.email:
        existing_user = db.query(Utilisateur).filter(Utilisateur.email == user_update.email).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    user.nom = user_update.nom
    user.prenom = user_update.prenom
    user.email = user_update.email
    user.telephone = user_update.telephone
    
    db.commit()
    db.refresh(user)
    return user

@router.put("/users/{user_id}/role", response_model=UtilisateurResponse)
def update_user_role(
    user_id: int,
    role_update: RoleUpdate,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    user = db.query(Utilisateur).filter(Utilisateur.id_utilisateur == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.role = role_update.role
    db.commit()
    db.refresh(user)
    return user

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current_user: Utilisateur = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    if user_id == current_user.id_utilisateur:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    
    user = db.query(Utilisateur).filter(Utilisateur.id_utilisateur == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return None
