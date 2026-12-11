import { useMemo } from 'react';
import { Polyline } from 'react-leaflet';
import type { Ambulance, Booking } from '../../api/types';

interface Props {
  ambulances: Ambulance[];
  bookings: Booking[];
  selectedId: number | null;
}

// Dashed line from each assigned ambulance to its pickup.
export function TripLines({ ambulances, bookings, selectedId }: Props) {
  const byId = useMemo(() => new Map(ambulances.map((a) => [a.id, a])), [ambulances]);

  return bookings.map((b) => {
    const amb = b.ambulance ? byId.get(b.ambulance.id) : undefined;
    if (!amb) return null;
    return (
      <Polyline
        key={b.id}
        positions={[
          [amb.location.lat, amb.location.lng],
          [b.pickup.lat, b.pickup.lng],
        ]}
        pathOptions={{ color: b.id === selectedId ? '#e11d48' : '#64748b', weight: 2, dashArray: '6 6' }}
      />
    );
  });
}
