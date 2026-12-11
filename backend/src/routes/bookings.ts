import { Router } from 'express';
import { assignAmbulance } from '../services/assignService.js';
import { createBooking, getBooking, listBookings } from '../services/bookingService.js';
import { updateStatus } from '../services/statusService.js';
import { createBookingBody, idParam, listBookingsQuery, updateStatusBody } from '../validation.js';

export const bookingsRouter = Router();

bookingsRouter.post('/', async (req, res) => {
  res.status(201).json(await createBooking(createBookingBody.parse(req.body)));
});

bookingsRouter.get('/', async (req, res) => {
  res.json(await listBookings(listBookingsQuery.parse(req.query)));
});

bookingsRouter.get('/:id', async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await getBooking(id));
});

bookingsRouter.post('/:id/assign', async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await assignAmbulance(id));
});

bookingsRouter.patch('/:id/status', async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { status } = updateStatusBody.parse(req.body);
  res.json(await updateStatus(id, status));
});
