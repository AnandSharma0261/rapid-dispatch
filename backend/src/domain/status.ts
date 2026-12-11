import type { BookingStatus } from './types.js';

const FLOW: BookingStatus[] = ['requested', 'assigned', 'en_route', 'at_pickup', 'to_hospital', 'completed'];
const CANCELLABLE = new Set<BookingStatus>(['requested', 'assigned', 'en_route', 'at_pickup']);

export const ACTIVE_STATUSES: BookingStatus[] = ['assigned', 'en_route', 'at_pickup', 'to_hospital'];

export function nextStatus(current: BookingStatus): BookingStatus | null {
  const i = FLOW.indexOf(current);
  return i === -1 ? null : (FLOW[i + 1] ?? null);
}

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  if (to === 'cancelled') return CANCELLABLE.has(from);
  return nextStatus(from) === to;
}

export function isTerminal(status: BookingStatus): boolean {
  return status === 'completed' || status === 'cancelled';
}
