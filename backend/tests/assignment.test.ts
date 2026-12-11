import { describe, expect, it } from 'vitest';
import { distanceKm, pickAmbulance } from '../src/domain/assignment.js';
import type { Ambulance } from '../src/domain/types.js';

const amb = (id: number, type: Ambulance['type'], lat: number, lng: number, status: Ambulance['status'] = 'available'): Ambulance => ({
  id,
  vehicleNumber: `TS09EA${1000 + id}`,
  type,
  location: { lat, lng },
  status,
});

const pickup = { lat: 17.385, lng: 78.4867 }; // Abids

describe('distanceKm', () => {
  it('is zero for the same point', () => {
    expect(distanceKm(pickup, pickup)).toBe(0);
  });

  it('matches a known distance (Abids -> Gachibowli ~ 15 km)', () => {
    expect(distanceKm(pickup, { lat: 17.4401, lng: 78.3489 })).toBeCloseTo(15.7, 0);
  });
});

describe('pickAmbulance', () => {
  it('picks the nearest available ambulance', () => {
    const fleet = [amb(1, 'BLS', 17.44, 78.35), amb(2, 'BLS', 17.39, 78.49), amb(3, 'ALS', 17.5, 78.4)];
    expect(pickAmbulance(pickup, 'normal', fleet)?.id).toBe(2);
  });

  it('ignores busy ambulances even if closer', () => {
    const fleet = [amb(1, 'BLS', 17.385, 78.4867, 'busy'), amb(2, 'BLS', 17.44, 78.35)];
    expect(pickAmbulance(pickup, 'urgent', fleet)?.id).toBe(2);
  });

  it('sends a farther ALS to a critical booking over a nearer BLS', () => {
    const fleet = [amb(1, 'BLS', 17.386, 78.487), amb(2, 'ALS', 17.49, 78.4)];
    expect(pickAmbulance(pickup, 'critical', fleet)?.id).toBe(2);
  });

  it('picks the nearest ALS among several for critical', () => {
    const fleet = [amb(1, 'ALS', 17.49, 78.4), amb(2, 'ALS', 17.39, 78.49), amb(3, 'BLS', 17.385, 78.4867)];
    expect(pickAmbulance(pickup, 'critical', fleet)?.id).toBe(2);
  });

  it('falls back to BLS for critical when no ALS is free', () => {
    const fleet = [amb(1, 'ALS', 17.386, 78.487, 'busy'), amb(2, 'BLS', 17.44, 78.35)];
    expect(pickAmbulance(pickup, 'critical', fleet)?.id).toBe(2);
  });

  it('does not reserve ALS for non-critical bookings', () => {
    const fleet = [amb(1, 'ALS', 17.386, 78.487), amb(2, 'BLS', 17.44, 78.35)];
    expect(pickAmbulance(pickup, 'normal', fleet)?.id).toBe(1);
  });

  it('returns null when nothing is free', () => {
    expect(pickAmbulance(pickup, 'critical', [amb(1, 'ALS', 17.4, 78.4, 'busy')])).toBeNull();
    expect(pickAmbulance(pickup, 'normal', [])).toBeNull();
  });

  it('breaks ties by lowest id', () => {
    const fleet = [amb(5, 'BLS', 17.4, 78.5), amb(3, 'BLS', 17.4, 78.5)];
    expect(pickAmbulance(pickup, 'normal', fleet)?.id).toBe(3);
  });
});
