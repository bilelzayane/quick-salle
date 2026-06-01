export interface User {
  id_utilisateur: number
  nom: string
  prenom: string
  email: string
  telephone?: string
  role: 'admin' | 'client'
  date_creation: string
}

export interface LoginCredentials {
  email: string
  mot_de_passe: string
}

export interface RegisterData {
  nom: string
  prenom: string
  email: string
  telephone?: string
  mot_de_passe: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: User
}

export interface TypeSalle {
  id_type: number
  libelle: string
  description?: string
}

export interface Equipement {
  id_equipement: number
  nom: string
  description?: string
}

export interface Salle {
  id_salle: number
  nom: string
  capacite: number
  localisation: string
  equipements: Equipement[]
  prix_heure: number
  id_type: number
  disponible: boolean
  type_salle: TypeSalle
}

export interface SalleCreate {
  nom: string
  capacite: number
  localisation: string
  equipements?: number[]
  prix_heure: number
  id_type: number
  disponible: boolean
}

export interface Reservation {
  id_reservation: number
  id_utilisateur: number
  id_salle: number
  date_debut: string
  date_fin: string
  statut: string
  date_creation: string
  montant_total: number
  salle: Salle
  utilisateur: User
}

export interface ReservationCreate {
  id_salle: number
  date_debut: string
  date_fin: string
}



