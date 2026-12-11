import { pool, type DbClient } from '../db/pool.js';
import { toBooking, type BookingRow } from '../db/mappers.js';
import type { Booking, BookingStatus } from '../domain/types.js';
import { notFound } from '../errors.js';

export const BOOKING_SELECT = `
  SELECT b.*, a.vehicle_number, a.type AS ambulance_type
  FROM bookings b
  LEFT JOIN ambulances a ON a.id = b.ambulance_id`;

export async function fetchBooking(db: DbClient | typeof pool, id: number): Promise<Booking> {
  const { rows } = await db.query<BookingRow>(`${BOOKING_SELECT} WHERE b.id = $1`, [id]);
  if (!rows[0]) throw notFound('Booking');
  return toBooking(rows[0]);
}

export async function lockBooking(client: DbClient, id: number): Promise<BookingRow> {
  const { rows } = await client.query<BookingRow>('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [id]);
  if (!rows[0]) throw notFound('Booking');
  return rows[0];
}

export async function recordStatus(client: DbClient, bookingId: number, from: BookingStatus | null, to: BookingStatus) {
  await client.query(
    'INSERT INTO booking_status_history (booking_id, from_status, to_status) VALUES ($1, $2, $3)',
    [bookingId, from, to],
  );
}
