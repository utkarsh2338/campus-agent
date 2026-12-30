import express from 'express';
import { createEventRoutes } from './routes/events.js';

export function createApp(agent) {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });
  app.use('/api', createEventRoutes(agent));
  return app;
}
