import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Use repo subpath on GitHub Pages; override with VITE_BASE if needed.
  base: process.env.VITE_BASE || '/athar-rd-profile/',
});
