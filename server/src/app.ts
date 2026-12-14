import express from 'express';
import memberRoutes from './routes/memberRoutes.ts';
import offerRoutes from './routes/offerRoutes.ts';
import bookingRoutes from './routes/bookingRoutes.ts';
import walletRoutes from './routes/walletRoutes.ts';
import ratingRoutes from './routes/ratingRoutes.ts';
import { errorHandler } from './middleware/errorHandler.ts';

export function createApiApp() {
  const app = express();

  const allowedOrigin = process.env.FRONTEND_ORIGIN || '*';
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', allowedOrigin);
    res.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'skillswap-api' });
  });

  app.use('/api/members', memberRoutes);
  app.use('/api/offers', offerRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/wallet', walletRoutes);
  app.use('/api/ratings', ratingRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(errorHandler);
  return app;
}
