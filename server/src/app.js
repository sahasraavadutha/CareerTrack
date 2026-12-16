import cors from 'cors';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';

export function createApp({ clientOrigins }) {
  const app = express();
  app.disable('x-powered-by');
  // Hosts such as Render sit behind one proxy; needed for per-visitor rate limiting.
  app.set('trust proxy', 1);
  app.use(cors({ origin: clientOrigins }));
  app.use(express.json({ limit: '50kb' }));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes);
  app.use('/api/applications', applicationRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
