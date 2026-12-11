import { HOSPITALS } from '../../lib/places';
import { Field } from './Field';

interface Props {
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

export function HospitalField({ value, onChange, error }: Props) {
  return (
    <Field label="Destination hospital" error={error}>
      <input
        list="hospitals"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Start typing…"
        aria-invalid={!!error}
      />
      <datalist id="hospitals">
        {HOSPITALS.map((h) => (
          <option key={h} value={h} />
        ))}
      </datalist>
    </Field>
  );
}
