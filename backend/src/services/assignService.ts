import { withTransaction } from '../db/pool.js';
import { toAmbulance, type AmbulanceRow } from '../db/mappers.js';
import { pickAmbulance } from '../domain/assignment.js';
import type { Booking } from '../domain/types.js';
import { conflict } from '../errors.js';
import { fetchBooking, lockBooking, recordStatus } from './bookingStore.js';
import { publishAssigned } from './events.js';

export async function assignAmbulance(id: number): Promise<Booking> {
  const booking = await withTransaction(async (client) => {
    // Lock order: booking -> ambulances (avoids deadlocks).
    const row = await lockBooking(client, id);
    if (row.status !== 'requested') {
      throw conflict('ALREADY_ASSIGNED', `Booking is already ${row.status}; only requested bookings can be assigned`);
    }

    // Parallel assign waits here, then re-checks status on committed rows.
    const { rows: fleet } = await client.query<AmbulanceRow>(
      `SELECT * FROM ambulances WHERE status = 'available' ORDER BY id FOR UPDATE`,
    );
    const chosen = pickAmbulance({ lat: row.pickup_lat, lng: row.pickup_lng }, row.priority, fleet.map(toAmbulance));
    if (!chosen) throw conflict('NO_AMBULANCE_AVAILABLE', 'No ambulance is free right now. Try again shortly.');

    await client.query(`UPDATE ambulances SET status = 'busy', updated_at = now() WHERE id = $1`, [chosen.id]);
    await client.query(
      `UPDATE bookings SET status = 'assigned', ambulance_id = $2, updated_at = now() WHERE id = $1`,
      [id, chosen.id],
    );
    await recordStatus(client, id, 'requested', 'assigned');
    return fetchBooking(client, id);
  });

  await publishAssigned(booking);
  return booking;
}
