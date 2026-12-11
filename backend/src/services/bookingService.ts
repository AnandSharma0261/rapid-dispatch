import { pool, withTransaction } from '../db/pool.js';
import { toBooking, toStatusChange, type BookingRow, type HistoryRow } from '../db/mappers.js';
import type { Booking, BookingStatus, LatLng, Priority, StatusChange } from '../domain/types.js';
import { BOOKING_SELECT, fetchBooking, recordStatus } from './bookingStore.js';

interface CreateBookingInput {
  patientName: string;
  phone: string;
  pickup: LatLng;
  destinationHospital: string;
  priority: Priority;
}

interface ListBookingsQuery {
  status?: BookingStatus[];
  priority?: Priority[];
  page: number;
  limit: number;
}

const PRIORITY_RANK = `CASE b.priority WHEN 'critical' THEN 0 WHEN 'urgent' THEN 1 ELSE 2 END`;

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  return withTransaction(async (client) => {
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO bookings (patient_name, phone, pickup_lat, pickup_lng, destination_hospital, priority)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [input.patientName, input.phone, input.pickup.lat, input.pickup.lng, input.destinationHospital, input.priority],
    );
    const id = rows[0]!.id;
    await recordStatus(client, id, null, 'requested');
    return fetchBooking(client, id);
  });
}

export async function listBookings(q: ListBookingsQuery) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (q.status?.length) {
    params.push(q.status);
    where.push(`b.status = ANY($${params.length})`);
  }
  if (q.priority?.length) {
    params.push(q.priority);
    where.push(`b.priority = ANY($${params.length})`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countRes = await pool.query<{ total: string }>(`SELECT count(*) AS total FROM bookings b ${whereSql}`, params);
  const total = Number(countRes.rows[0]?.total ?? 0);

  const { rows } = await pool.query<BookingRow>(
    `${BOOKING_SELECT} ${whereSql}
     ORDER BY ${PRIORITY_RANK}, b.created_at, b.id
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, q.limit, (q.page - 1) * q.limit],
  );

  return {
    data: rows.map(toBooking),
    pagination: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) },
  };
}

export async function getBooking(id: number): Promise<Booking & { history: StatusChange[] }> {
  const booking = await fetchBooking(pool, id);
  const { rows } = await pool.query<HistoryRow>(
    'SELECT from_status, to_status, changed_at FROM booking_status_history WHERE booking_id = $1 ORDER BY id',
    [id],
  );
  return { ...booking, history: rows.map(toStatusChange) };
}
