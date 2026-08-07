import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  // Avoid inheriting the monorepo Tailwind PostCSS config.
  css: {
    postcss: {
      plugins: [],
    },
  },
  server: {
    port: 5178,
    fs: {
      // Allow resolving the maps symlink under public/maps -> static/images/maps
      allow: [path.resolve(__dirname, '../..')],
    },
  },
});
