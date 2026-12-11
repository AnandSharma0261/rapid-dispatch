import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError } from '../../api/client';
import { useCreateBooking } from '../../api/queries';
import type { LatLng, Priority } from '../../api/types';

const EMPTY = { patientName: '', phone: '', destinationHospital: '', priority: 'urgent' as Priority };

type Values = typeof EMPTY;
type FormErrors = Partial<Record<'patientName' | 'phone' | 'pickup' | 'destinationHospital' | 'form', string>>;

function validate(v: Values, pickup: LatLng | null): FormErrors {
  const e: FormErrors = {};
  if (v.patientName.trim().length < 2) e.patientName = 'Enter the patient name';
  if (!/^(\+91)?[6-9]\d{9}$/.test(v.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a 10-digit mobile number';
  if (!pickup) e.pickup = 'Pick an area or click on the map';
  if (v.destinationHospital.trim().length < 2) e.destinationHospital = 'Choose a hospital';
  return e;
}

// Server field errors -> input errors.
function toFormErrors(err: Error): FormErrors {
  if (!(err instanceof ApiError) || !err.details.length) return { form: err.message };
  const mapped: FormErrors = {};
  for (const d of err.details) mapped[(d.field?.split('.')[0] ?? 'form') as keyof FormErrors] = d.message;
  return mapped;
}

export function useBookingForm(pickup: LatLng | null, onDone: (id: number) => void) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const create = useCreateBooking();

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const clearError = (key: keyof FormErrors) => setErrors((e) => ({ ...e, [key]: undefined }));

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const found = validate(values, pickup);
    setErrors(found);
    if (Object.keys(found).length || !pickup) return;

    create.mutate(
      { ...values, pickup },
      {
        onSuccess: (b) => {
          toast.success(`Booking #${b.id} created for ${b.patientName}`);
          setValues(EMPTY);
          onDone(b.id);
        },
        onError: (err) => {
          setErrors(toFormErrors(err));
          toast.error(err.message);
        },
      },
    );
  };

  return { values, errors, set, clearError, submit, isPending: create.isPending };
}
