import { useBoard } from '../../api/queries';
import { useNow } from '../../hooks/useNow';

export function LiveIndicator() {
  const { dataUpdatedAt, isError, isFetching } = useBoard();
  const now = useNow();
  const secs = dataUpdatedAt ? Math.round((now - dataUpdatedAt) / 1000) : null;

  if (isError) return <span className="live live--down">Offline · retrying</span>;
  return (
    <span className="live" title="Board refreshes every 3 seconds">
      <span className={`live__dot${isFetching ? ' live__dot--pulse' : ''}`} />
      Live{secs !== null && ` · updated ${secs}s ago`}
    </span>
  );
}
