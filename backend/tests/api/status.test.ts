import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { queue } from '../../src/queue/index.js';
import { app, assign, createBooking, move, useTestDb } from './helpers.js';

useTestDb();

async function assignedBooking() {
  const id = await createBooking();
  await assign(id).expect(200);
  return id;
}

describe('PATCH /bookings/:id/status', () => {
  it('walks the full flow, records history and frees the ambulance', async () => {
    const spy = vi.spyOn(queue, 'publish');
    const id = await assignedBooking();
    const steps = ['en_route', 'at_pickup', 'to_hospital', 'completed'];

    for (const status of steps) {
      expect((await move(id, status).expect(200)).body.status).toBe(status);
    }

    const detail = await request(app).get(`/bookings/${id}`).expect(200);
    expect(detail.body.history.map((h: { to: string }) => h.to)).toEqual(['requested', 'assigned', ...steps]);

    const available = await request(app).get('/ambulances?status=available').expect(200);
    expect(available.body.data).toHaveLength(3);
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ type: 'booking.completed', bookingId: id }));
  });

  it('rejects skipping a step with 409', async () => {
    const res = await move(await assignedBooking(), 'at_pickup').expect(409);
    expect(res.body.error.code).toBe('INVALID_TRANSITION');
    expect(res.body.error.message).toContain('Allowed: en_route, cancelled');
  });

  it('rejects the same move twice (double click) with 409', async () => {
    const id = await assignedBooking();
    await move(id, 'en_route').expect(200);
    await move(id, 'en_route').expect(409);
  });

  it('requires the assign endpoint to move to assigned', async () => {
    const res = await move(await createBooking(), 'assigned').expect(409);
    expect(res.body.error.code).toBe('USE_ASSIGN_ENDPOINT');
  });

  it('cancels mid-trip and frees the ambulance', async () => {
    const id = await assignedBooking();
    await move(id, 'en_route').expect(200);
    await move(id, 'cancelled').expect(200);

    const busy = await request(app).get('/ambulances?status=busy').expect(200);
    expect(busy.body.data).toHaveLength(0);
  });

  it('does not allow cancelling once the patient is on the way to hospital', async () => {
    const id = await assignedBooking();
    for (const s of ['en_route', 'at_pickup', 'to_hospital']) await move(id, s).expect(200);
    await move(id, 'cancelled').expect(409);
  });

  it('does not allow any move out of a closed booking', async () => {
    const id = await createBooking();
    await move(id, 'cancelled').expect(200);
    await move(id, 'cancelled').expect(409);
    await assign(id).expect(409);
  });

  it('returns 400 for an unknown status and 404 for unknown booking', async () => {
    await move(await createBooking(), 'teleported').expect(400);
    await move(9999, 'cancelled').expect(404);
  });
});
