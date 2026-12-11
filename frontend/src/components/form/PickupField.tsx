import type { LatLng } from '../../api/types';
import { AREAS } from '../../lib/places';
import { Field } from './Field';

interface Props {
  value: LatLng | null;
  onChange: (p: LatLng | null) => void;
  error?: string;
}

export function PickupField({ value, onChange, error }: Props) {
  const area = AREAS.find((a) => value && a.lat === value.lat && a.lng === value.lng);
  const hint = value ? `📍 ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}` : 'or click anywhere on the map';

  return (
    <Field as="div" label="Pickup location" hint={hint} error={error}>
      <select
        value={area?.name ?? ''}
        onChange={(e) => {
          const a = AREAS.find((x) => x.name === e.target.value);
          onChange(a ? { lat: a.lat, lng: a.lng } : null);
        }}
        aria-invalid={!!error}
      >
        <option value="">{value && !area ? 'Custom point on map' : 'Select an area…'}</option>
        {AREAS.map((a) => (
          <option key={a.name} value={a.name}>
            {a.name}
          </option>
        ))}
      </select>
    </Field>
  );
}
