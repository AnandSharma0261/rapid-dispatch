export type Priority = 'critical' | 'urgent' | 'normal';
export type BookingStatus =
  | 'requested'
  | 'assigned'
  | 'en_route'
  | 'at_pickup'
  | 'to_hospital'
  | 'completed'
  | 'cancelled';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Ambulance {
  id: number;
  vehicleNumber: string;
  type: 'BLS' | 'ALS';
  location: LatLng;
  status: 'available' | 'busy';
  currentBookingId: number | null;
}

export interface Booking {
  id: number;
  patientName: string;
  phone: string;
  pickup: LatLng;
  destinationHospital: string;
  priority: Priority;
  status: BookingStatus;
  ambulance: { id: number; vehicleNumber: string; type: 'BLS' | 'ALS' } | null;
  createdAt: string;
  updatedAt: string;
}

export interface StatusChange {
  from: BookingStatus | null;
  to: BookingStatus;
  at: string;
}

export interface BookingDetail extends Booking {
  history: StatusChange[];
}

export interface Paginated<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface NewBooking {
  patientName: string;
  phone: string;
  pickup: LatLng;
  destinationHospital: string;
  priority: Priority;
}
