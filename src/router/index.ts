/**
 * File: src/router/index.ts
 *
 * Deskripsi:
 * Konfigurasi Vue Router untuk navigasi halaman.
 * Menggunakan createRouter dan createWebHistory dari vue-router.
 * IonicVue membutuhkan router untuk mengelola navigasi antar halaman.
 *
 * Praktikum: MSIM4401 - Pemrograman Berbasis Platform
 * Universitas Terbuka
 */

import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

/** Definisi semua rute dalam aplikasi */
const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/HomePage.vue'),
  },
];

/** Instance router yang digunakan oleh aplikasi */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
