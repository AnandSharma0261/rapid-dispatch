import { pool } from '../db/pool.js';
import { toAmbulance, type AmbulanceRow } from '../db/mappers.js';
import type { Ambulance, AmbulanceStatus, AmbulanceType } from '../domain/types.js';
import { ACTIVE_STATUSES } from '../domain/status.js';

export async function listAmbulances(filter: { status?: AmbulanceStatus; type?: AmbulanceType }) {
  const { rows } = await pool.query<AmbulanceRow & { booking_id: number | null }>(
    `SELECT a.*, b.id AS booking_id
     FROM ambulances a
     LEFT JOIN bookings b ON b.ambulance_id = a.id AND b.status = ANY($3)
     WHERE ($1::text IS NULL OR a.status = $1) AND ($2::text IS NULL OR a.type = $2)
     ORDER BY a.id`,
    [filter.status ?? null, filter.type ?? null, ACTIVE_STATUSES],
  );
  return rows.map((r): Ambulance & { currentBookingId: number | null } => ({
    ...toAmbulance(r),
    currentBookingId: r.booking_id,
  }));
}
