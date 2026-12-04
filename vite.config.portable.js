import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Portable build: everything (JS + CSS) is inlined into ONE index.html that can be
// opened by double-clicking, without a local server.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    outDir: 'dist-portable',
    assetsDir: 'assets',
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000,
    target: 'es2020',
  },
});
