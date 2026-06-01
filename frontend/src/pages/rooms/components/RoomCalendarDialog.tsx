import { format, addDays, startOfWeek, isSameDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import { CloseIcon } from '../../../components/common/Icons'
import { Reservation, Salle } from '../../../types'

interface RoomCalendarDialogProps {
  salle: Salle
  reservations: Reservation[]
  calendarDate: Date
  onClose: () => void
  onDateChange: (value: string) => void
  onPreviousWeek: () => void
  onNextWeek: () => void
  onToday: () => void
  onSelectDate: (date: Date) => void
}

export default function RoomCalendarDialog({
  salle,
  reservations,
  calendarDate,
  onClose,
  onDateChange,
  onPreviousWeek,
  onNextWeek,
  onToday,
  onSelectDate,
}: RoomCalendarDialogProps) {
  const weekDays = eachDayOfInterval({
    start: startOfWeek(calendarDate, { weekStartsOn: 1 }),
    end: addDays(startOfWeek(calendarDate, { weekStartsOn: 1 }), 6),
  })

  const isSalleReserved = (date: Date) => {
    return reservations.some(
      (reservation) =>
        reservation.statut !== 'Annulée' &&
        isSameDay(new Date(reservation.date_debut), date)
    )
  }

  return (
    <div className="calendar-dialog-overlay" onClick={onClose}>
      <div className="calendar-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="calendar-dialog-header">
          <h2>Calendrier - {salle.nom}</h2>
          <button
            className="calendar-dialog-close"
            onClick={onClose}
            aria-label="Fermer"
          >
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="calendar-date-selector">
          <button type="button" className="calendar-nav-btn" onClick={onPreviousWeek}>
            ‹
          </button>
          <input
            type="date"
            value={format(calendarDate, 'yyyy-MM-dd')}
            onChange={(e) => onDateChange(e.target.value)}
            className="calendar-date-input"
          />
          <button type="button" className="calendar-nav-btn" onClick={onNextWeek}>
            ›
          </button>
          <button type="button" className="calendar-today-btn" onClick={onToday}>
            Aujourd'hui
          </button>
        </div>
        <div className="calendar-week">
          {weekDays.map((day) => {
            const isReserved = isSalleReserved(day)
            const isToday = isSameDay(day, new Date())
            const isPast = day < new Date() && !isToday

            return (
              <div
                key={day.toISOString()}
                className={`calendar-day ${isReserved ? 'reserved' : ''} ${isToday ? 'today' : ''} ${isPast ? 'past' : ''}`}
                onClick={() => {
                  if (!isReserved && !isPast) {
                    onSelectDate(day)
                  }
                }}
              >
                <div className="day-name">{format(day, 'EEE', { locale: fr })}</div>
                <div className="day-number">{format(day, 'd')}</div>
                <div className="day-month">{format(day, 'MMM', { locale: fr })}</div>
                {isReserved && <div className="reserved-badge">Réservé</div>}
                {!isReserved && !isPast && (
                  <div className="available-badge">Disponible</div>
                )}
              </div>
            )
          })}
        </div>
        <p className="calendar-help">
          💡 Cliquez sur une date disponible pour créer une réservation
        </p>
      </div>
    </div>
  )
}

function eachDayOfInterval({ start, end }: { start: Date; end: Date }) {
  const days: Date[] = []
  let current = new Date(start)
  while (current <= end) {
    days.push(new Date(current))
    current = addDays(current, 1)
  }
  return days
}
