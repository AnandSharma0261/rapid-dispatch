import type { Ambulance, LatLng, Priority } from './types.js';

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

// Haversine (straight-line) distance.
export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

// Critical bookings get the nearest free ALS; if none is free, nearest of any type.
export function pickAmbulance(pickup: LatLng, priority: Priority, fleet: Ambulance[]): Ambulance | null {
  const available = fleet.filter((a) => a.status === 'available');
  const als = available.filter((a) => a.type === 'ALS');
  const pool = priority === 'critical' && als.length > 0 ? als : available;

  let best: Ambulance | null = null;
  let bestDistance = Infinity;
  for (const amb of pool) {
    const d = distanceKm(pickup, amb.location);
    // tie-break on id
    if (d < bestDistance || (d === bestDistance && best !== null && amb.id < best.id)) {
      best = amb;
      bestDistance = d;
    }
  }
  return best;
}
