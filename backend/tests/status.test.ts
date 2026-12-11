import { describe, expect, it } from 'vitest';
import { canTransition, isTerminal, nextStatus } from '../src/domain/status.js';
import { BOOKING_STATUSES, type BookingStatus } from '../src/domain/types.js';

const FLOW: BookingStatus[] = ['requested', 'assigned', 'en_route', 'at_pickup', 'to_hospital', 'completed'];

describe('nextStatus', () => {
  it('follows the fixed order', () => {
    for (let i = 0; i < FLOW.length - 1; i++) {
      expect(nextStatus(FLOW[i]!)).toBe(FLOW[i + 1]);
    }
  });

  it('has nothing after completed or cancelled', () => {
    expect(nextStatus('completed')).toBeNull();
    expect(nextStatus('cancelled')).toBeNull();
  });
});

describe('canTransition', () => {
  it('allows only the next step forward', () => {
    expect(canTransition('requested', 'assigned')).toBe(true);
    expect(canTransition('at_pickup', 'to_hospital')).toBe(true);
  });

  it('rejects skipping, going back and staying put', () => {
    expect(canTransition('requested', 'en_route')).toBe(false);
    expect(canTransition('assigned', 'completed')).toBe(false);
    expect(canTransition('en_route', 'assigned')).toBe(false);
    expect(canTransition('to_hospital', 'requested')).toBe(false);
    expect(canTransition('en_route', 'en_route')).toBe(false);
  });

  it.each<BookingStatus>(['requested', 'assigned', 'en_route', 'at_pickup'])('allows cancel from %s', (from) => {
    expect(canTransition(from, 'cancelled')).toBe(true);
  });

  it.each<BookingStatus>(['to_hospital', 'completed', 'cancelled'])('rejects cancel from %s', (from) => {
    expect(canTransition(from, 'cancelled')).toBe(false);
  });

  it('allows nothing out of a closed booking', () => {
    for (const to of BOOKING_STATUSES) {
      expect(canTransition('completed', to)).toBe(false);
      expect(canTransition('cancelled', to)).toBe(false);
    }
  });
});

describe('isTerminal', () => {
  it('is true only for completed and cancelled', () => {
    expect(BOOKING_STATUSES.filter(isTerminal)).toEqual(['completed', 'cancelled']);
  });
});
