import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite serves public/ as-is, so manifest.webmanifest, icon.svg and sw.js are
// shipped unchanged. The service worker is registered from main.jsx.
export default defineConfig({
  plugins: [react()],
});
