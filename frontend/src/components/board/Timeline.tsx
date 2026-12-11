import { useBookingDetail } from '../../api/queries';
import { STATUS_LABEL } from '../../lib/status';
import { clockTime } from '../../lib/time';

export function Timeline({ bookingId }: { bookingId: number }) {
  const { data, isLoading, error } = useBookingDetail(bookingId, true);

  if (isLoading) return <p className="timeline__muted">Loading history…</p>;
  if (error) return <p className="field__error">{error.message}</p>;

  return (
    <ol className="timeline">
      {data?.history.map((h) => (
        <li key={`${h.to}-${h.at}`}>
          <span className={`timeline__dot status-bg--${h.to}`} />
          <span>{STATUS_LABEL[h.to]}</span>
          <time dateTime={h.at}>{clockTime(h.at)}</time>
        </li>
      ))}
    </ol>
  );
}
