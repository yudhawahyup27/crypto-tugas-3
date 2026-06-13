/**
 * File: vite.config.ts
 *
 * Deskripsi:
 * Konfigurasi Vite sebagai build tool.
 * Mengatur alias @/ untuk path yang lebih bersih saat import.
 */

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // Alias @ mengarah ke folder src
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
