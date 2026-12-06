import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Use '/' for custom domains. Override with VITE_BASE (e.g. '/athar-rd-profile/') if needed.
  base: process.env.VITE_BASE || '/',
});
