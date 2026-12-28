import express from 'express';

// Builds the Express app without starting it.
export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  // TODO (Step 9): mount your event routes from src/routes here.

  return app;
}
