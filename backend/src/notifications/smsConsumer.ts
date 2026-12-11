import type { BookingEvent, MessageQueue } from '../queue/types.js';

const maskPhone = (phone: string) => phone.replace(/\d(?=\d{4})/g, '*');

export function buildSms(event: BookingEvent): string {
  switch (event.type) {
    case 'booking.assigned':
      return `Hi ${event.patientName}, ambulance ${event.vehicleNumber} (${event.ambulanceType}) is on its way. Booking #${event.bookingId}. - RED.Health`;
    case 'booking.completed':
      return `Hi ${event.patientName}, you have reached ${event.destinationHospital}. Booking #${event.bookingId} is complete. Get well soon. - RED.Health`;
  }
}

export function startSmsConsumer(queue: MessageQueue): void {
  queue.subscribe(async (event) => {
    console.log(`[sms] to ${maskPhone(event.phone)}: ${buildSms(event)}`);
  });
}
