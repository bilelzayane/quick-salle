from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Utilisateur, RoleEnum
from app.schemas import UtilisateurCreate, UtilisateurResponse, LoginRequest, TokenResponse
from app.security import get_password_hash, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Routes d'authentification pour l'inscription, la connexion et la récupération du profil.
@router.post("/register", response_model=UtilisateurResponse, status_code=status.HTTP_201_CREATED)
def register(user: UtilisateurCreate, db: Session = Depends(get_db)):

    existing_user = db.query(Utilisateur).filter(Utilisateur.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    

    hashed_password = get_password_hash(user.mot_de_passe)
    db_user = Utilisateur(
        nom=user.nom,
        prenom=user.prenom,
        email=user.email,
        telephone=user.telephone,
        mot_de_passe=hashed_password,
        role=RoleEnum.client
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.post("/login", response_model=TokenResponse)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Utilisateur).filter(Utilisateur.email == login_data.email).first()
    if not user or not verify_password(login_data.mot_de_passe, user.mot_de_passe):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    

    token_data = {"sub": str(user.id_utilisateur)}
    access_token = create_access_token(data=token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=UtilisateurResponse)
def get_current_user_info(current_user: Utilisateur = Depends(get_current_user)):
    return current_user
