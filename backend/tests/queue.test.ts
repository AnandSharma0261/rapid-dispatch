import { describe, expect, it, vi } from 'vitest';
import { buildSms } from '../src/notifications/smsConsumer.js';
import { InMemoryQueue } from '../src/queue/inMemoryQueue.js';
import type { BookingEvent } from '../src/queue/types.js';

const event: BookingEvent = {
  type: 'booking.assigned',
  bookingId: 7,
  patientName: 'Ravi',
  phone: '9876543210',
  vehicleNumber: 'TS09EA1001',
  ambulanceType: 'ALS',
  occurredAt: new Date().toISOString(),
};

const flush = () => new Promise((r) => setTimeout(r, 10));

describe('InMemoryQueue', () => {
  it('delivers published events to the subscriber', async () => {
    const q = new InMemoryQueue();
    const handler = vi.fn().mockResolvedValue(undefined);
    q.subscribe(handler);
    await q.publish(event);
    await flush();
    expect(handler).toHaveBeenCalledWith(event);
  });

  it('keeps events until a consumer subscribes', async () => {
    const q = new InMemoryQueue();
    await q.publish(event);
    expect(q.size).toBe(1);
    const handler = vi.fn().mockResolvedValue(undefined);
    q.subscribe(handler);
    await flush();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('retries a failing handler, then dead-letters it', async () => {
    const q = new InMemoryQueue();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const handler = vi.fn().mockRejectedValue(new Error('sms gateway down'));
    q.subscribe(handler);
    await q.publish(event);
    await flush();
    expect(handler).toHaveBeenCalledTimes(3);
    expect(q.deadLetters).toEqual([event]);
  });
});

describe('buildSms', () => {
  it('mentions the vehicle on assignment', () => {
    expect(buildSms(event)).toContain('TS09EA1001');
  });
});
