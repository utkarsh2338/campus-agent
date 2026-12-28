import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Sends /api requests to Express, so no CORS setup is needed.
    proxy: { '/api': 'http://127.0.0.1:4000' },
  },
});
