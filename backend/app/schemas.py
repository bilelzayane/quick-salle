from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional
from app.models import RoleEnum

class UtilisateurBase(BaseModel):
    nom: str
    prenom: str
    email: EmailStr
    telephone: Optional[str] = None

class UtilisateurCreate(UtilisateurBase):
    mot_de_passe: str

class UtilisateurResponse(UtilisateurBase):
    id_utilisateur: int
    role: str
    date_creation: datetime
    
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: EmailStr
    mot_de_passe: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UtilisateurResponse

class TypeSalleBase(BaseModel):
    libelle: str
    description: Optional[str] = None

class TypeSalleCreate(TypeSalleBase):
    pass

class TypeSalleUpdate(TypeSalleBase):
    pass

class TypeSalleResponse(BaseModel):
    id_type: int
    libelle: str
    description: Optional[str] = None
    
    class Config:
        from_attributes = True

class EquipementBase(BaseModel):
    nom: str
    description: Optional[str] = None

class EquipementCreate(EquipementBase):
    pass

class EquipementUpdate(EquipementBase):
    pass

class EquipementResponse(BaseModel):
    id_equipement: int
    nom: str
    description: Optional[str] = None
    
    class Config:
        from_attributes = True

class SalleBase(BaseModel):
    nom: str
    capacite: int
    localisation: str
    equipements: Optional[List[int]] = []
    prix_heure: float
    id_type: int
    disponible: bool = True

class SalleCreate(SalleBase):
    pass

class SalleResponse(BaseModel):
    id_salle: int
    nom: str
    capacite: int
    localisation: str
    prix_heure: float
    id_type: int
    disponible: bool
    type_salle: TypeSalleResponse
    equipements: List[EquipementResponse] = []
    
    class Config:
        from_attributes = True

class ReservationBase(BaseModel):
    id_salle: int
    date_debut: datetime
    date_fin: datetime

class ReservationCreate(ReservationBase):
    pass

class ReservationResponse(ReservationBase):
    id_reservation: int
    id_utilisateur: int
    statut: str
    date_creation: datetime
    montant_total: float
    salle: SalleResponse
    utilisateur: UtilisateurResponse
    
    class Config:
        from_attributes = True

class ReservationUpdate(BaseModel):
    statut: str

class RoleUpdate(BaseModel):
    role: RoleEnum
