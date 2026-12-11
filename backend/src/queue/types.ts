export type BookingEvent =
  | { type: 'booking.assigned'; bookingId: number; patientName: string; phone: string; vehicleNumber: string; ambulanceType: string; occurredAt: string }
  | { type: 'booking.completed'; bookingId: number; patientName: string; phone: string; destinationHospital: string; occurredAt: string };

export type EventHandler = (event: BookingEvent) => Promise<void>;

// Small on purpose so an SQS version can drop in.
export interface MessageQueue {
  publish(event: BookingEvent): Promise<void>;
  subscribe(handler: EventHandler): void;
}
