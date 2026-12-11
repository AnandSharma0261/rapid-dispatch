import { useAmbulances, useBoard, useClosedCount } from '../../api/queries';
import './header.css';
import { LiveIndicator } from './LiveIndicator';

export function Header() {
  const board = useBoard();
  const fleet = useAmbulances();
  const completed = useClosedCount('completed');

  const active = board.data?.data ?? [];
  const waitingCritical = active.filter((b) => b.priority === 'critical' && b.status === 'requested').length;
  const free = fleet.data?.filter((a) => a.status === 'available').length;

  return (
    <header className="header">
      <div className="brand">
        <span className="brand__logo" aria-hidden>+</span>
        <div>
          <h1 className="brand__name">RapidDispatch</h1>
          <p className="brand__city">Hyderabad control room</p>
        </div>
      </div>

      <dl className="stats">
        <div className="stat">
          <dt>Open bookings</dt>
          <dd>{board.data ? active.length : '–'}</dd>
        </div>
        <div className={`stat${waitingCritical ? ' stat--alert' : ''}`}>
          <dt>Critical waiting</dt>
          <dd>{board.data ? waitingCritical : '–'}</dd>
        </div>
        <div className="stat">
          <dt>Ambulances free</dt>
          <dd>{fleet.data ? `${free}/${fleet.data.length}` : '–'}</dd>
        </div>
        <div className="stat">
          <dt>Completed</dt>
          <dd>{completed.data ?? '–'}</dd>
        </div>
      </dl>

      <LiveIndicator />
    </header>
  );
}
