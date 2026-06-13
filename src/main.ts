/**
 * File: src/main.ts
 *
 * Deskripsi:
 * Entry point utama aplikasi Vue + Ionic.
 * File ini melakukan:
 * 1. Membuat instance aplikasi Vue
 * 2. Mengkonfigurasi IonicVue sebagai plugin
 * 3. Mendaftarkan router
 * 4. Mengimport stylesheet Ionic
 * 5. Mount aplikasi ke DOM
 *
 * Praktikum: MSIM4401 - Pemrograman Berbasis Platform
 * Universitas Terbuka
 */

import { createApp } from 'vue';
import { IonicVue } from '@ionic/vue';

// Import stylesheet Ionic (urutan ini penting!)
import '@ionic/vue/css/core.css';

// CSS dasar Ionic
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

// CSS utility opsional Ionic
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

// Dark mode Ionic (opsional, diaktifkan berdasarkan preferensi sistem)
// import '@ionic/vue/css/palettes/dark.system.css';

// Custom theme variables
import './theme/variables.css';

import App from './App.vue';
import router from './router';

/**
 * Buat instance aplikasi Vue dengan konfigurasi:
 * - IonicVue: plugin untuk integrasi Ionic dengan Vue
 * - router: sistem navigasi halaman
 */
const app = createApp(App)
  .use(IonicVue, {
    // Konfigurasi Ionic: gunakan mode 'md' (Material Design) untuk konsistensi Android
    mode: 'md',
  })
  .use(router);

/**
 * Tunggu router siap sebelum mount aplikasi.
 * Ini memastikan rute awal sudah ter-resolve sebelum render pertama.
 */
router.isReady().then(() => {
  app.mount('#app');
});
