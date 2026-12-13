import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8'));

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve'
  },
  plugins: [react(), tailwindcss()],
  base: '/ostorlab/',
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version)
  },
  server: { open: true }
});
