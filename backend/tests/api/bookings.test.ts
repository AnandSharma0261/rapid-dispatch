import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app, createBooking, move, useTestDb, validBooking } from './helpers.js';

useTestDb();

describe('POST /bookings', () => {
  it('creates a requested booking with history', async () => {
    const res = await request(app).post('/bookings').send(validBooking()).expect(201);
    expect(res.body).toMatchObject({ status: 'requested', priority: 'normal', ambulance: null });

    const detail = await request(app).get(`/bookings/${res.body.id}`).expect(200);
    expect(detail.body.history).toEqual([{ from: null, to: 'requested', at: expect.any(String) }]);
  });

  it('returns 400 with field details for bad input', async () => {
    const res = await request(app)
      .post('/bookings')
      .send(validBooking({ phone: '123', priority: 'high', pickup: { lat: 200, lng: 78 } }))
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const fields = res.body.error.details.map((d: { field: string }) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['phone', 'priority', 'pickup.lat']));
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app).post('/bookings').set('Content-Type', 'application/json').send('{bad').expect(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });
});

describe('GET /bookings', () => {
  it('filters by status and priority, sorts critical first and paginates', async () => {
    await createBooking({ priority: 'normal' });
    await createBooking({ priority: 'critical' });
    await createBooking({ priority: 'urgent' });
    const done = await createBooking({ priority: 'critical' });
    await move(done, 'cancelled').expect(200);

    const all = await request(app).get('/bookings?status=requested').expect(200);
    expect(all.body.data.map((b: { priority: string }) => b.priority)).toEqual(['critical', 'urgent', 'normal']);

    const critical = await request(app).get('/bookings?priority=critical').expect(200);
    expect(critical.body.pagination.total).toBe(2);

    const page2 = await request(app).get('/bookings?status=requested&limit=2&page=2').expect(200);
    expect(page2.body.data).toHaveLength(1);
    expect(page2.body.pagination).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it('rejects unknown filter values', async () => {
    await request(app).get('/bookings?status=flying').expect(400);
    await request(app).get('/bookings?limit=500').expect(400);
  });

  it('returns 404 for a missing booking', async () => {
    await request(app).get('/bookings/9999').expect(404);
    await request(app).get('/bookings/abc').expect(400);
  });
});
