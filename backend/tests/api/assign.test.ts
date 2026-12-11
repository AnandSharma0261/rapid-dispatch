import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { queue } from '../../src/queue/index.js';
import { app, assign, createBooking, resetDb, useTestDb } from './helpers.js';

useTestDb();

describe('POST /bookings/:id/assign', () => {
  it('assigns the nearest ambulance and marks it busy', async () => {
    const id = await createBooking();
    const res = await assign(id).expect(200);
    expect(res.body.status).toBe('assigned');
    expect(res.body.ambulance.vehicleNumber).toBe('AMB-1');

    const busy = await request(app).get('/ambulances?status=busy').expect(200);
    expect(busy.body.data).toEqual([expect.objectContaining({ vehicleNumber: 'AMB-1', currentBookingId: id })]);
  });

  it('sends the free ALS to a critical booking', async () => {
    const res = await assign(await createBooking({ priority: 'critical' })).expect(200);
    expect(res.body.ambulance).toMatchObject({ vehicleNumber: 'AMB-2', type: 'ALS' });
  });

  it('returns 409 when no ambulance is free', async () => {
    await resetDb([['ONLY-1', 'BLS', 17.39, 78.49]]);
    await assign(await createBooking()).expect(200);
    const res = await assign(await createBooking()).expect(409);
    expect(res.body.error.code).toBe('NO_AMBULANCE_AVAILABLE');
  });

  it('publishes a booking.assigned event', async () => {
    const spy = vi.spyOn(queue, 'publish');
    const id = await createBooking();
    await assign(id).expect(200);
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ type: 'booking.assigned', bookingId: id }));
  });
});

describe('concurrent assignment', () => {
  it('assigns the same booking only once when clicked in parallel', async () => {
    const id = await createBooking();
    const results = await Promise.all(Array.from({ length: 5 }, () => assign(id)));
    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(4);

    const busy = await request(app).get('/ambulances?status=busy').expect(200);
    expect(busy.body.data).toHaveLength(1);
  });

  it('never gives one ambulance to two bookings', async () => {
    await resetDb([['ONLY-1', 'ALS', 17.39, 78.49]]);
    const a = await createBooking({ priority: 'critical' });
    const b = await createBooking({ priority: 'critical' });

    const [ra, rb] = await Promise.all([assign(a), assign(b)]);
    expect([ra.status, rb.status].sort()).toEqual([200, 409]);
  });

  it('spreads parallel bookings across distinct ambulances', async () => {
    const ids = await Promise.all(Array.from({ length: 6 }, () => createBooking()));
    const results = await Promise.all(ids.map(assign));

    const ok = results.filter((r) => r.status === 200);
    expect(ok).toHaveLength(3);
    expect(new Set(ok.map((r) => r.body.ambulance.vehicleNumber)).size).toBe(3);
    expect(results.filter((r) => r.status === 409)).toHaveLength(3);
  });
});
