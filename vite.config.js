import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Ensures all generated paths are relative for static hosting
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
