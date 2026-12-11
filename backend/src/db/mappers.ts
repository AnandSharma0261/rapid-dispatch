import type { Ambulance, Booking, BookingStatus, StatusChange } from '../domain/types.js';

export interface AmbulanceRow {
  id: number;
  vehicle_number: string;
  type: Ambulance['type'];
  latitude: number;
  longitude: number;
  status: Ambulance['status'];
}

export interface BookingRow {
  id: number;
  patient_name: string;
  phone: string;
  pickup_lat: number;
  pickup_lng: number;
  destination_hospital: string;
  priority: Booking['priority'];
  status: BookingStatus;
  ambulance_id: number | null;
  vehicle_number: string | null;
  ambulance_type: Ambulance['type'] | null;
  created_at: Date;
  updated_at: Date;
}

export interface HistoryRow {
  from_status: BookingStatus | null;
  to_status: BookingStatus;
  changed_at: Date;
}

export const toAmbulance = (r: AmbulanceRow): Ambulance => ({
  id: r.id,
  vehicleNumber: r.vehicle_number,
  type: r.type,
  location: { lat: r.latitude, lng: r.longitude },
  status: r.status,
});

export const toBooking = (r: BookingRow): Booking => ({
  id: r.id,
  patientName: r.patient_name,
  phone: r.phone,
  pickup: { lat: r.pickup_lat, lng: r.pickup_lng },
  destinationHospital: r.destination_hospital,
  priority: r.priority,
  status: r.status,
  ambulance:
    r.ambulance_id !== null && r.vehicle_number !== null && r.ambulance_type !== null
      ? { id: r.ambulance_id, vehicleNumber: r.vehicle_number, type: r.ambulance_type }
      : null,
  createdAt: r.created_at.toISOString(),
  updatedAt: r.updated_at.toISOString(),
});

export const toStatusChange = (r: HistoryRow): StatusChange => ({
  from: r.from_status,
  to: r.to_status,
  at: r.changed_at.toISOString(),
});
