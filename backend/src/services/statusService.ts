import { withTransaction } from '../db/pool.js';
import { canTransition, isTerminal, nextStatus } from '../domain/status.js';
import type { Booking, BookingStatus } from '../domain/types.js';
import { conflict } from '../errors.js';
import { fetchBooking, lockBooking, recordStatus } from './bookingStore.js';
import { publishCompleted } from './events.js';

function invalidMove(from: BookingStatus, to: BookingStatus) {
  const allowed = [nextStatus(from), canTransition(from, 'cancelled') ? 'cancelled' : null].filter(Boolean);
  const hint = allowed.length ? ` Allowed: ${allowed.join(', ')}.` : ' Booking is closed.';
  return conflict('INVALID_TRANSITION', `Cannot move booking from ${from} to ${to}.${hint}`);
}

export async function updateStatus(id: number, to: BookingStatus): Promise<Booking> {
  const booking = await withTransaction(async (client) => {
    const row = await lockBooking(client, id);

    if (!canTransition(row.status, to)) throw invalidMove(row.status, to);
    if (to === 'assigned') {
      throw conflict('USE_ASSIGN_ENDPOINT', 'Use POST /bookings/:id/assign to assign an ambulance');
    }

    await client.query('UPDATE bookings SET status = $2, updated_at = now() WHERE id = $1', [id, to]);
    if (isTerminal(to) && row.ambulance_id !== null) {
      await client.query(`UPDATE ambulances SET status = 'available', updated_at = now() WHERE id = $1`, [
        row.ambulance_id,
      ]);
    }
    await recordStatus(client, id, row.status, to);
    return fetchBooking(client, id);
  });

  if (booking.status === 'completed') await publishCompleted(booking);
  return booking;
}
