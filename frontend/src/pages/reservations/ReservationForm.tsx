import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { sallesApi, reservationsApi } from '../../services/api'
import { reservationSchema, type ReservationFormData } from '../../schemas/reservationSchema'
import { ZodError } from 'zod'
import { format, startOfWeek, addDays, eachDayOfInterval, isSameDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import './ReservationForm.css'

export default function ReservationForm() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()

  const locationState = location.state as {
    id_salle?: number
    date_debut?: string
    date_fin?: string
  } | undefined

  const [selectedDate, setSelectedDate] = useState<string>('')
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('')

  const timeSlots = [
    { label: '9h - 10h', start: '09:00', end: '10:00' },
    { label: '10h - 11h', start: '10:00', end: '11:00' },
    { label: '11h - 12h', start: '11:00', end: '12:00' },
    { label: '14h - 15h', start: '14:00', end: '15:00' },
    { label: '15h - 16h', start: '15:00', end: '16:00' },
    { label: '16h - 17h', start: '16:00', end: '17:00' },
    { label: '17h - 18h', start: '17:00', end: '18:00' },
    { label: '18h - 19h', start: '18:00', end: '19:00' },
  ]

  const applyDateTime = (date: string, timeSlot: string) => {
    if (!date || !timeSlot) return

    const slot = timeSlots.find(s => s.label === timeSlot)
    if (!slot) return

    const [year, month, day] = date.split('-')
    const [startHours, startMinutes] = slot.start.split(':')
    const [endHours, endMinutes] = slot.end.split(':')

    const startDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), parseInt(startHours), parseInt(startMinutes))
    const endDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), parseInt(endHours), parseInt(endMinutes))

    setFormData({
      ...formData,
      date_debut: startDate.toISOString().slice(0, 16),
      date_fin: endDate.toISOString().slice(0, 16)
    })
    setErrors({})
  }

  const handleTimeSlotSelect = (timeSlot: string) => {
    setSelectedTimeSlot(timeSlot)
    if (selectedDate) {
      applyDateTime(selectedDate, timeSlot)
    }
  }

  const [formData, setFormData] = useState<ReservationFormData>({
    id_salle: locationState?.id_salle?.toString() || '',
    date_debut: locationState?.date_debut || '',
    date_fin: locationState?.date_fin || '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (locationState?.date_debut) {
      const date = new Date(locationState.date_debut)
      setSelectedDate(date.toISOString().split('T')[0])
    }
  }, [locationState])

  useEffect(() => {
    if (locationState) {
      window.history.replaceState({}, document.title)
    }
  }, [locationState])

  const { data: salles = [] } = useQuery({
    queryKey: ['salles'],
    queryFn: () => sallesApi.getAll(undefined, true),
  })

  const { data: salleReservations = [] } = useQuery({
    queryKey: ['reservations', formData.id_salle],
    queryFn: () => {
      if (!formData.id_salle) return []
      return reservationsApi.getAll(undefined, Number(formData.id_salle))
    },
    enabled: !!formData.id_salle,
  })

  const getWeekDays = () => {
    const today = new Date()
    const weekStart = startOfWeek(today, { weekStartsOn: 1 })
    return eachDayOfInterval({
      start: weekStart,
      end: addDays(weekStart, 6),
    })
  }

  const weekDays = getWeekDays()

  const isDayReserved = (date: Date) => {
    if (!formData.id_salle) return false
    return salleReservations.some(
      (res) =>
        res.id_salle === Number(formData.id_salle) &&
        res.statut !== 'Annulée' &&
        isSameDay(new Date(res.date_debut), date)
    )
  }

  const isDayPast = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const checkDate = new Date(date)
    checkDate.setHours(0, 0, 0, 0)
    return checkDate < today
  }

  const handleDayClick = (date: Date) => {
    if (isDayPast(date) || isDayReserved(date)) return

    const dateStr = format(date, 'yyyy-MM-dd')
    setSelectedDate(dateStr)
    if (selectedTimeSlot) {
      applyDateTime(dateStr, selectedTimeSlot)
    }
  }

  const createMutation = useMutation({
    mutationFn: (data: { id_salle: number; date_debut: string; date_fin: string }) =>
      reservationsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] })
      navigate('/reservations')
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!token) {
      alert('Vous devez être connecté pour créer une réservation')
      navigate('/login')
      return
    }

    try {
      const validatedData = reservationSchema.parse(formData)

      createMutation.mutate({
        id_salle: Number(validatedData.id_salle),
        date_debut: validatedData.date_debut,
        date_fin: validatedData.date_fin,
      })
    } catch (error) {
      if (error instanceof ZodError) {
        const fieldErrors: Record<string, string> = {}
        error.issues.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message
          }
        })
        setErrors(fieldErrors)
      }
    }
  }

  return (
    <div className="reservation-form">
      <h1>Nouvelle Réservation</h1>
      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label>Salle *</label>
          <select
            value={formData.id_salle}
            onChange={(e) => {
              setFormData({ ...formData, id_salle: e.target.value })
              setErrors({ ...errors, id_salle: '' })
            }}
            className={errors.id_salle ? 'error-input' : ''}
            required
          >
            <option value="">Sélectionner une salle</option>
            {salles.map((salle) => (
              <option key={salle.id_salle} value={salle.id_salle}>
                {salle.nom} - {salle.localisation} ({salle.prix_heure} DT/h)
              </option>
            ))}
          </select>
          {errors.id_salle && <span className="field-error">{errors.id_salle}</span>}
        </div>

        <div className="form-group">
          <div className="date-suggestions-section">
            <label className="suggestions-label">Choisir une date :</label>
            <div className="week-calendar">
              {weekDays.map((day, index) => {
                const dayStr = format(day, 'yyyy-MM-dd')
                const isReserved = isDayReserved(day)
                const isPast = isDayPast(day)
                const isSelected = selectedDate === dayStr
                const isDisabled = isPast || isReserved

                return (
                  <div
                    key={index}
                    className={`calendar-day-card ${isSelected ? 'selected' : ''} ${isReserved ? 'reserved' : ''} ${isPast ? 'past' : ''}`}
                    onClick={() => !isDisabled && handleDayClick(day)}
                  >
                    <div className="day-abbrev">{format(day, 'EEE', { locale: fr })}</div>
                    <div className="day-number">{format(day, 'd')}</div>
                    <button
                      type="button"
                      className={`day-status ${isReserved ? 'reserved' : 'available'}`}
                      disabled={isDisabled}
                    >
                      {isReserved ? 'Réservé' : isPast ? 'Passé' : 'Disponible'}
                    </button>
                  </div>
                )
              })}
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                if (selectedTimeSlot) {
                  applyDateTime(e.target.value, selectedTimeSlot)
                }
              }}
              min={new Date().toISOString().split('T')[0]}
              className="date-picker-input"
            />
          </div>

          {selectedDate && (
            <div className="time-suggestions-section">
              <label className="suggestions-label">Choisir un créneau horaire :</label>
              <div className="time-suggestions">
                {timeSlots.map((slot, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`time-suggestion-btn ${selectedTimeSlot === slot.label ? 'active' : ''}`}
                    onClick={() => handleTimeSlotSelect(slot.label)}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label>Date et heure de début *</label>
          <input
            type="datetime-local"
            value={formData.date_debut}
            onChange={(e) => {
              setFormData({ ...formData, date_debut: e.target.value })
              setErrors({ ...errors, date_debut: '' })
              if (e.target.value) {
                const date = new Date(e.target.value)
                setSelectedDate(date.toISOString().split('T')[0])
                const hours = date.getHours()
                const minutes = date.getMinutes()
                const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
                const matchingSlot = timeSlots.find(s => s.start === timeStr)
                if (matchingSlot) {
                  setSelectedTimeSlot(matchingSlot.label)
                }
              }
            }}
            className={errors.date_debut ? 'error-input' : ''}
            required
            min={new Date().toISOString().slice(0, 16)}
          />
          {errors.date_debut && <span className="field-error">{errors.date_debut}</span>}
        </div>

        <div className="form-group">
          <label>Date et heure de fin *</label>
          <input
            type="datetime-local"
            value={formData.date_fin}
            onChange={(e) => {
              setFormData({ ...formData, date_fin: e.target.value })
              setErrors({ ...errors, date_fin: '' })
            }}
            className={errors.date_fin ? 'error-input' : ''}
            required
            min={formData.date_debut || new Date().toISOString().slice(0, 16)}
          />
          {errors.date_fin && <span className="field-error">{errors.date_fin}</span>}
        </div>

        {createMutation.isError && (
          <div className="error">
            {(createMutation.error as any)?.response?.data?.detail || 'Erreur lors de la création'}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={createMutation.isPending} className="btn-primary">
            {createMutation.isPending ? 'Création...' : 'Créer la réservation'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/reservations')}
            className="btn-secondary"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}
