import type { Booking } from '../domain/types.js';
import { queue, type BookingEvent } from '../queue/index.js';

// Called after commit so a rollback never sends an event.
async function publishSafely(event: BookingEvent) {
  try {
    await queue.publish(event);
  } catch (err) {
    console.error(`[queue] failed to publish ${event.type}`, err);
  }
}

export const publishAssigned = (b: Booking) =>
  publishSafely({
    type: 'booking.assigned',
    bookingId: b.id,
    patientName: b.patientName,
    phone: b.phone,
    vehicleNumber: b.ambulance!.vehicleNumber,
    ambulanceType: b.ambulance!.type,
    occurredAt: new Date().toISOString(),
  });

export const publishCompleted = (b: Booking) =>
  publishSafely({
    type: 'booking.completed',
    bookingId: b.id,
    patientName: b.patientName,
    phone: b.phone,
    destinationHospital: b.destinationHospital,
    occurredAt: new Date().toISOString(),
  });
