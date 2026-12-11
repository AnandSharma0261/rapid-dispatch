import type { Booking } from '../../api/types';
import { useNow } from '../../hooks/useNow';
import { BOARD_COLUMNS, STATUS_LABEL } from '../../lib/status';
import { BookingCard } from './BookingCard';
import './board.css';

interface Props {
  bookings: Booking[];
  loading: boolean;
  error: Error | null;
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

export function Board({ bookings, loading, error, selectedId, onSelect }: Props) {
  const now = useNow(5000);

  return (
    <section className="board" aria-label="Active bookings">
      {error && !bookings.length && <p className="alert">Could not load bookings: {error.message}</p>}

      <div className="board__cols">
        {BOARD_COLUMNS.map((status) => {
          // API already sorts critical first, then oldest first.
          const items = bookings.filter((b) => b.status === status);
          return (
            <div key={status} className="col">
              <h3 className={`col__head status-border--${status}`}>
                {STATUS_LABEL[status]}
                <span className="col__count">{items.length}</span>
              </h3>
              <div className="col__body">
                {loading && !bookings.length ? (
                  <div className="skeleton" />
                ) : items.length ? (
                  items.map((b) => (
                    <BookingCard key={b.id} booking={b} now={now} selected={b.id === selectedId} onSelect={onSelect} />
                  ))
                ) : (
                  <p className="col__empty">Nothing here</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
