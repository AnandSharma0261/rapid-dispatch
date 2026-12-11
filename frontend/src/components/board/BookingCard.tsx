import type { Booking } from '../../api/types';
import { PRIORITY_LABEL } from '../../lib/status';
import { timeAgo } from '../../lib/time';
import { CardActions } from './CardActions';
import './card.css';
import { Timeline } from './Timeline';
import { useBookingActions } from './useBookingActions';

interface Props {
  booking: Booking;
  now: number;
  selected: boolean;
  onSelect: (id: number | null) => void;
}

export function BookingCard({ booking: b, now, selected, onSelect }: Props) {
  const actions = useBookingActions(b.id);

  return (
    <article
      className={`card card--${b.priority}${selected ? ' is-selected' : ''}`}
      aria-busy={actions.busy}
      onClick={() => onSelect(selected ? null : b.id)}
    >
      <header className="card__head">
        <span className="card__id">#{b.id}</span>
        <span className={`badge badge--${b.priority}`}>{PRIORITY_LABEL[b.priority]}</span>
        <time className="card__age" dateTime={b.createdAt} title={new Date(b.createdAt).toLocaleString()}>
          {timeAgo(b.createdAt, now)}
        </time>
      </header>

      <p className="card__name">{b.patientName}</p>
      <p className="card__meta">
        <a href={`tel:${b.phone}`} onClick={(e) => e.stopPropagation()}>
          {b.phone}
        </a>
      </p>
      <p className="card__meta" title="Destination">
        🏥 {b.destinationHospital}
      </p>
      {b.ambulance && (
        <p className="card__amb">
          🚑 {b.ambulance.vehicleNumber} <span className="chip">{b.ambulance.type}</span>
        </p>
      )}

      {selected && <Timeline bookingId={b.id} />}
      {actions.error && (
        <p className="card__error" role="alert">
          {actions.error}
        </p>
      )}

      <CardActions status={b.status} actions={actions} />
    </article>
  );
}
