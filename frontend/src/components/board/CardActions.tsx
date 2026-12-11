import { useState } from 'react';
import type { BookingStatus } from '../../api/types';
import { canCancel, NEXT_ACTION } from '../../lib/status';
import type { useBookingActions } from './useBookingActions';

interface Props {
  status: BookingStatus;
  actions: ReturnType<typeof useBookingActions>;
}

export function CardActions({ status, actions }: Props) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { assign, move, assigning, moving, busy } = actions;
  const next = NEXT_ACTION[status];

  return (
    // Stop clicks here from toggling card selection.
    <div className="card__actions" onClick={(e) => e.stopPropagation()}>
      {status === 'requested' && (
        <button className="btn btn--primary" onClick={assign} disabled={busy}>
          {assigning ? 'Assigning…' : 'Assign nearest'}
        </button>
      )}
      {next && (
        <button className="btn btn--primary" onClick={() => move(next.to)} disabled={busy}>
          {moving ? 'Saving…' : next.label}
        </button>
      )}
      {canCancel(status) && !confirmCancel && (
        <button className="btn btn--ghost" onClick={() => setConfirmCancel(true)} disabled={busy}>
          Cancel
        </button>
      )}
      {canCancel(status) && confirmCancel && (
        <>
          <button className="btn btn--danger" onClick={() => {
              setConfirmCancel(false);
              move('cancelled');
            }}
            disabled={busy}
          >
            Confirm cancel
          </button>
          <button className="btn btn--ghost" onClick={() => setConfirmCancel(false)}>
            Keep
          </button>
        </>
      )}
    </div>
  );
}
