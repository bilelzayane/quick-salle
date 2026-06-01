import { z } from 'zod'

export const reservationSchema = z.object({
  id_salle: z.string().min(1, 'Veuillez sélectionner une salle'),
  date_debut: z.string().min(1, 'Veuillez sélectionner une date de début'),
  date_fin: z.string().min(1, 'Veuillez sélectionner une date de fin'),
}).refine(
  (data) => {
    if (!data.date_debut || !data.date_fin) return true
    return new Date(data.date_debut) < new Date(data.date_fin)
  },
  {
    message: 'La date de fin doit être après la date de début',
    path: ['date_fin'],
  }
).refine(
  (data) => {
    if (!data.date_debut) return true
    return new Date(data.date_debut) >= new Date()
  },
  {
    message: 'La date de début ne peut pas être dans le passé',
    path: ['date_debut'],
  }
)

export type ReservationFormData = z.infer<typeof reservationSchema>

