import type { LatLng } from '../../api/types';
import { Field } from './Field';
import './form.css';
import { HospitalField } from './HospitalField';
import { PickupField } from './PickupField';
import { PrioritySelect } from './PrioritySelect';
import { useBookingForm } from './useBookingForm';

interface Props {
  pickup: LatLng | null;
  onPickupChange: (p: LatLng | null) => void;
  onCreated: (id: number) => void;
}

export function BookingForm({ pickup, onPickupChange, onCreated }: Props) {
  const { values, errors, set, clearError, submit, isPending } = useBookingForm(pickup, (id) => {
    onPickupChange(null);
    onCreated(id);
  });

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <h2 className="panel__title">New booking</h2>

      <PrioritySelect value={values.priority} onChange={(p) => set('priority', p)} />

      <Field label="Patient name" error={errors.patientName}>
        <input
          value={values.patientName}
          onChange={(e) => set('patientName', e.target.value)}
          placeholder="e.g. Ravi Kumar"
          aria-invalid={!!errors.patientName}
          autoComplete="off"
        />
      </Field>

      <Field label="Phone" error={errors.phone}>
        <input
          value={values.phone}
          onChange={(e) => set('phone', e.target.value)}
          placeholder="98765 43210"
          inputMode="tel"
          aria-invalid={!!errors.phone}
        />
      </Field>

      <PickupField
        value={pickup}
        error={errors.pickup}
        onChange={(p) => {
          onPickupChange(p);
          clearError('pickup');
        }}
      />

      <HospitalField
        value={values.destinationHospital}
        onChange={(v) => set('destinationHospital', v)}
        error={errors.destinationHospital}
      />

      {errors.form && <p className="alert">{errors.form}</p>}

      <button type="submit" className="btn btn--primary btn--block" disabled={isPending}>
        {isPending ? 'Creating…' : 'Create booking'}
      </button>
    </form>
  );
}
