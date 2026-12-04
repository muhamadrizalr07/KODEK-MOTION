import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `VITE_BASE` lets a sub-path deployment (e.g. GitHub Pages project site) work:
//   VITE_BASE=/motion-studio/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5175, strictPort: true },
  build: { outDir: 'dist', assetsDir: 'assets' },
});
