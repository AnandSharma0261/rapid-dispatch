import { useState } from 'react';
import { toast } from 'sonner';
import { useAssign, useUpdateStatus } from '../../api/queries';
import type { BookingStatus } from '../../api/types';
import { STATUS_LABEL } from '../../lib/status';

export function useBookingActions(id: number) {
  const assignMut = useAssign();
  const updateMut = useUpdateStatus();
  const [error, setError] = useState<string | null>(null);

  const fail = (err: Error) => {
    setError(err.message);
    toast.error(`#${id}: ${err.message}`);
  };

  const assign = () => {
    setError(null);
    assignMut.mutate(id, {
      onSuccess: (b) => toast.success(`#${id} → ${b.ambulance?.vehicleNumber} (${b.ambulance?.type})`),
      onError: fail,
    });
  };

  const move = (to: BookingStatus) => {
    setError(null);
    updateMut.mutate(
      { id, status: to },
      { onSuccess: () => toast.success(`#${id} is now ${STATUS_LABEL[to].toLowerCase()}`), onError: fail },
    );
  };

  return {
    assign,
    move,
    error,
    assigning: assignMut.isPending,
    moving: updateMut.isPending,
    busy: assignMut.isPending || updateMut.isPending,
  };
}
