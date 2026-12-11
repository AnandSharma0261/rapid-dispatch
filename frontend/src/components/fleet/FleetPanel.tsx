import type { Ambulance } from '../../api/types';
import './fleet.css';

interface Props {
  ambulances: Ambulance[];
  loading: boolean;
  onSelectBooking: (id: number) => void;
}

export function FleetPanel({ ambulances, loading, onSelectBooking }: Props) {
  const free = ambulances.filter((a) => a.status === 'available').length;

  return (
    <aside className="panel fleet">
      <h2 className="panel__title">
        Fleet <span className="panel__sub">{free} free</span>
      </h2>
      {loading && <div className="skeleton" />}
      <ul className="fleet__list">
        {ambulances.map((a) => (
          <li key={a.id} className="fleet__row">
            <span className={`fleet__status fleet__status--${a.status}`} aria-label={a.status} />
            <span className="fleet__vn">{a.vehicleNumber}</span>
            <span className={`chip${a.type === 'ALS' ? ' chip--als' : ''}`}>{a.type}</span>
            {a.currentBookingId ? (
              <button className="link" onClick={() => onSelectBooking(a.currentBookingId!)}>
                #{a.currentBookingId}
              </button>
            ) : (
              <span className="fleet__idle">idle</span>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
