/**
 * File: src/services/api.ts
 * 
 * Deskripsi:
 * File ini berisi service layer untuk berkomunikasi dengan API CoinLore.
 * Menggunakan Axios sebagai HTTP client untuk melakukan request ke endpoint API.
 * 
 * Pola desain yang digunakan: Service Layer Pattern
 * - Memisahkan logika pengambilan data dari komponen UI
 * - Memudahkan pengujian dan pemeliharaan kode
 * - Satu titik konfigurasi untuk semua request API
 * 
 * Praktikum: MSIM4401 - Pemrograman Berbasis Platform
 * Universitas Terbuka
 */

import axios from 'axios';
import type { CryptoApiResponse, Crypto } from '@/interfaces/crypto';

/**
 * Base URL untuk API CoinLore.
 * Didefinisikan sebagai konstanta agar mudah diubah jika diperlukan.
 */
const BASE_URL = 'https://api.coinlore.net/api';

/**
 * Instance Axios dengan konfigurasi default.
 * Semua request akan menggunakan konfigurasi ini.
 */
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // Timeout 10 detik
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Interceptor untuk request - dijalankan sebelum setiap request
 * Berguna untuk logging atau menambahkan header autentikasi
 */
apiClient.interceptors.request.use(
  (config) => {
    console.log(`[API] Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Interceptor untuk response - dijalankan setelah setiap response
 * Berguna untuk logging atau penanganan error global
 */
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API] Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('[API] Error:', error.message);
    return Promise.reject(error);
  }
);

/**
 * CryptoService - Kumpulan fungsi untuk mengakses data cryptocurrency
 */
export const CryptoService = {
  /**
   * Mengambil daftar cryptocurrency dari API CoinLore.
   * 
   * @param start - Index awal data (default: 0)
   * @param limit - Jumlah data yang diambil (default: 50)
   * @returns Promise yang mengandung array data Crypto
   * @throws Error jika request gagal atau data tidak valid
   * 
   * Contoh penggunaan:
   * const cryptos = await CryptoService.getCryptos();
   */
  async getCryptos(start: number = 0, limit: number = 50): Promise<Crypto[]> {
    const response = await apiClient.get<CryptoApiResponse>('/tickers/', {
      params: { start, limit },
    });

    // Validasi: pastikan response memiliki field data
    if (!response.data || !Array.isArray(response.data.data)) {
      throw new Error('Format data API tidak valid');
    }

    return response.data.data;
  },
};

export default CryptoService;
