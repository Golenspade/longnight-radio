import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    rolldownOptions: { input: { game: 'index.html', models: 'models/index.html' } },
    chunkSizeWarningLimit: 700,
  },
});
