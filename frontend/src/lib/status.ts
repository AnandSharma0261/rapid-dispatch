import type { BookingStatus, Priority } from '../api/types';

export const BOARD_COLUMNS: BookingStatus[] = ['requested', 'assigned', 'en_route', 'at_pickup', 'to_hospital'];

export const STATUS_LABEL: Record<BookingStatus, string> = {
  requested: 'Requested',
  assigned: 'Assigned',
  en_route: 'En route',
  at_pickup: 'At pickup',
  to_hospital: 'To hospital',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  critical: 'Critical',
  urgent: 'Urgent',
  normal: 'Normal',
};

// Forward action per status.
export const NEXT_ACTION: Partial<Record<BookingStatus, { to: BookingStatus; label: string }>> = {
  assigned: { to: 'en_route', label: 'Start trip' },
  en_route: { to: 'at_pickup', label: 'Reached pickup' },
  at_pickup: { to: 'to_hospital', label: 'Patient onboard' },
  to_hospital: { to: 'completed', label: 'Reached hospital' },
};

export const canCancel = (s: BookingStatus) => ['requested', 'assigned', 'en_route', 'at_pickup'].includes(s);
