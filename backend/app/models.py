from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Numeric,
    Enum,
    ForeignKey,
    Boolean,
    Text,
    Table,
)
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base
from enum import Enum as PyEnum


class RoleEnum(str, PyEnum):
    admin = "admin"
    client = "client"


class StatutEnum(str, PyEnum):
    en_attente = "En attente"
    confirmee = "Confirmée"
    annulee = "Annulée"


salle_equipement = Table(
    "salle_equipement",
    Base.metadata,
    Column("id_salle", Integer, ForeignKey("salle.id_salle"), primary_key=True),
    Column(
        "id_equipement",
        Integer,
        ForeignKey("equipement.id_equipement"),
        primary_key=True,
    ),
)


class Utilisateur(Base):
    __tablename__ = "utilisateur"

    id_utilisateur = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), nullable=False)
    prenom = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    telephone = Column(String(20))
    mot_de_passe = Column(String(255), nullable=False)
    role = Column(Enum(RoleEnum), default=RoleEnum.client)
    date_creation = Column(DateTime, default=datetime.utcnow)

    reservations = relationship("Reservation", back_populates="utilisateur")


class TypeSalle(Base):
    __tablename__ = "type_salle"

    id_type = Column(Integer, primary_key=True, index=True)
    libelle = Column(String(100), unique=True, nullable=False)
    description = Column(Text)

    salles = relationship("Salle", back_populates="type_salle")


class Equipement(Base):
    __tablename__ = "equipement"

    id_equipement = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), unique=True, nullable=False)
    description = Column(Text)

    salles = relationship(
        "Salle", secondary=salle_equipement, back_populates="equipements"
    )


class Salle(Base):
    __tablename__ = "salle"

    id_salle = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), nullable=False)
    capacite = Column(Integer, nullable=False)
    localisation = Column(String(255), nullable=False)
    prix_heure = Column(Numeric(10, 2), nullable=False)
    id_type = Column(Integer, ForeignKey("type_salle.id_type"), nullable=False)
    disponible = Column(Boolean, default=True)

    type_salle = relationship("TypeSalle", back_populates="salles")
    reservations = relationship("Reservation", back_populates="salle")
    equipements = relationship(
        "Equipement", secondary=salle_equipement, back_populates="salles"
    )


class Reservation(Base):
    __tablename__ = "reservation"

    id_reservation = Column(Integer, primary_key=True, index=True)
    id_utilisateur = Column(
        Integer, ForeignKey("utilisateur.id_utilisateur"), nullable=False
    )
    id_salle = Column(Integer, ForeignKey("salle.id_salle"), nullable=False)
    date_debut = Column(DateTime, nullable=False)
    date_fin = Column(DateTime, nullable=False)
    statut = Column(String(50), default="En attente")
    date_creation = Column(DateTime, default=datetime.utcnow)
    montant_total = Column(Numeric(10, 2), nullable=False)

    utilisateur = relationship("Utilisateur", back_populates="reservations")
    salle = relationship("Salle", back_populates="reservations")
