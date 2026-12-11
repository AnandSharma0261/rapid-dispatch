export const PRIORITIES = ['critical', 'urgent', 'normal'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const BOOKING_STATUSES = [
  'requested',
  'assigned',
  'en_route',
  'at_pickup',
  'to_hospital',
  'completed',
  'cancelled',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type AmbulanceType = 'BLS' | 'ALS';
export type AmbulanceStatus = 'available' | 'busy';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Ambulance {
  id: number;
  vehicleNumber: string;
  type: AmbulanceType;
  location: LatLng;
  status: AmbulanceStatus;
}

export interface Booking {
  id: number;
  patientName: string;
  phone: string;
  pickup: LatLng;
  destinationHospital: string;
  priority: Priority;
  status: BookingStatus;
  ambulance: Pick<Ambulance, 'id' | 'vehicleNumber' | 'type'> | null;
  createdAt: string;
  updatedAt: string;
}

export interface StatusChange {
  from: BookingStatus | null;
  to: BookingStatus;
  at: string;
}
