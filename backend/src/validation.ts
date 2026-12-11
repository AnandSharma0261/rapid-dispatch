import { z } from 'zod';
import { BOOKING_STATUSES, PRIORITIES } from './domain/types.js';

// "?status=requested,assigned" -> ['requested', 'assigned']
const csvEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : undefined))
    .pipe(z.array(z.enum(values)).optional());

export const idParam = z.object({
  id: z.coerce.number().int().positive({ message: 'id must be a positive integer' }),
});

export const createBookingBody = z.object({
  patientName: z.string().trim().min(2, 'patientName must be at least 2 characters').max(100),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^(\+91)?[6-9]\d{9}$/, 'phone must be a valid 10-digit Indian mobile number')),
  pickup: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  destinationHospital: z.string().trim().min(2, 'destinationHospital is required').max(150),
  priority: z.enum(PRIORITIES),
});

export const listBookingsQuery = z.object({
  status: csvEnum(BOOKING_STATUSES),
  priority: csvEnum(PRIORITIES),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateStatusBody = z.object({
  status: z.enum(BOOKING_STATUSES),
});

export const listAmbulancesQuery = z.object({
  status: z.enum(['available', 'busy']).optional(),
  type: z.enum(['BLS', 'ALS']).optional(),
});
