import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet';
import type { Ambulance, Booking, LatLng } from '../../api/types';
import { HYDERABAD_CENTER } from '../../lib/places';
import { STATUS_LABEL } from '../../lib/status';
import { ambulanceIcon, bookingIcon, draftIcon } from './icons';
import './map.css';
import { ClickToPick, FlyTo } from './MapEvents';
import { MapLegend } from './MapLegend';
import { TripLines } from './TripLines';

interface Props {
  ambulances: Ambulance[];
  bookings: Booking[];
  draftPickup: LatLng | null;
  selectedId: number | null;
  onMapClick: (p: LatLng) => void;
  onSelect: (id: number) => void;
}

export function DispatchMap({ ambulances, bookings, draftPickup, selectedId, onMapClick, onSelect }: Props) {
  const selected = bookings.find((b) => b.id === selectedId);

  return (
    <div className="panel map">
      <MapContainer center={[HYDERABAD_CENTER.lat, HYDERABAD_CENTER.lng]} zoom={11} className="map__canvas">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToPick onPick={onMapClick} />
        <FlyTo target={selected?.pickup ?? null} />
        <TripLines ambulances={ambulances} bookings={bookings} selectedId={selectedId} />

        {ambulances.map((a) => (
          <Marker key={`amb-${a.id}`} position={[a.location.lat, a.location.lng]} icon={ambulanceIcon(a)}>
            <Tooltip direction="top" offset={[0, -8]}>
              {a.vehicleNumber} · {a.type} · {a.status}
              {a.currentBookingId && ` (#${a.currentBookingId})`}
            </Tooltip>
          </Marker>
        ))}

        {bookings.map((b) => (
          <Marker
            key={`b-${b.id}`}
            position={[b.pickup.lat, b.pickup.lng]}
            icon={bookingIcon(b, b.id === selectedId)}
            eventHandlers={{ click: () => onSelect(b.id) }}
            zIndexOffset={b.id === selectedId ? 1000 : 0}
          >
            <Tooltip direction="top" offset={[0, -26]}>
              #{b.id} {b.patientName} · {STATUS_LABEL[b.status]}
            </Tooltip>
          </Marker>
        ))}

        {draftPickup && <Marker position={[draftPickup.lat, draftPickup.lng]} icon={draftIcon} />}
      </MapContainer>
      <MapLegend />
    </div>
  );
}
