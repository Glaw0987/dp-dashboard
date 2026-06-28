import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config for the DP dashboard.
// `server.proxy` lets `npm run dev` forward /api calls to a local
// Vercel dev server (run `vercel dev` on port 3000) so the serverless
// route works the same locally as in production. In production on
// Vercel, /api is served by the function directly and this proxy is unused.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
