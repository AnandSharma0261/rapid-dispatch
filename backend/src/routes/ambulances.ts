import { Router } from 'express';
import { listAmbulances } from '../services/ambulanceService.js';
import { listAmbulancesQuery } from '../validation.js';

export const ambulancesRouter = Router();

ambulancesRouter.get('/', async (req, res) => {
  res.json({ data: await listAmbulances(listAmbulancesQuery.parse(req.query)) });
});
