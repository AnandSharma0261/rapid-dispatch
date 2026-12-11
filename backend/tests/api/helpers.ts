import request from 'supertest';
import { afterAll, beforeAll, beforeEach, vi } from 'vitest';
import { createApp } from '../../src/app.js';
import { migrate } from '../../src/db/migrate.js';
import { pool } from '../../src/db/pool.js';

export const app = createApp();

type Fleet = Array<[string, 'BLS' | 'ALS', number, number]>;

export const DEFAULT_FLEET: Fleet = [
  ['AMB-1', 'BLS', 17.386, 78.487], // right next to Abids
  ['AMB-2', 'ALS', 17.44, 78.35], // Gachibowli, far
  ['AMB-3', 'BLS', 17.49, 78.4],
];

export async function resetDb(fleet: Fleet = DEFAULT_FLEET) {
  await pool.query('TRUNCATE booking_status_history, bookings, ambulances RESTART IDENTITY CASCADE');
  for (const [vn, type, lat, lng] of fleet) {
    await pool.query('INSERT INTO ambulances (vehicle_number, type, latitude, longitude) VALUES ($1, $2, $3, $4)', [
      vn,
      type,
      lat,
      lng,
    ]);
  }
}

// Registers DB hooks for a test file.
export function useTestDb() {
  beforeAll(() => migrate());
  beforeEach(async () => {
    await resetDb();
    vi.restoreAllMocks();
  });
  afterAll(() => pool.end());
}

export const validBooking = (overrides: Record<string, unknown> = {}) => ({
  patientName: 'Test Patient',
  phone: '9876543210',
  pickup: { lat: 17.385, lng: 78.4867 },
  destinationHospital: 'City General Hospital',
  priority: 'normal',
  ...overrides,
});

export async function createBooking(overrides: Record<string, unknown> = {}): Promise<number> {
  const res = await request(app).post('/bookings').send(validBooking(overrides)).expect(201);
  return res.body.id;
}

export const assign = (id: number) => request(app).post(`/bookings/${id}/assign`);
export const move = (id: number, status: string) => request(app).patch(`/bookings/${id}/status`).send({ status });
