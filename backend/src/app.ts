import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { pool } from './db/pool.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { ambulancesRouter } from './routes/ambulances.js';
import { bookingsRouter } from './routes/bookings.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '20kb' }));

  app.get('/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  });
  app.use('/bookings', bookingsRouter);
  app.use('/ambulances', ambulancesRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
