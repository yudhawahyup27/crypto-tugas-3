/**
 * File: src/interfaces/crypto.ts
 * 
 * Deskripsi:
 * File ini mendefinisikan TypeScript Interface untuk data cryptocurrency
 * yang diterima dari API CoinLore (https://api.coinlore.net/api/tickers/).
 * 
 * Interface digunakan untuk memberikan tipe data yang kuat (strong typing)
 * sehingga menghindari kesalahan saat mengakses properti objek.
 * 
 * Praktikum: MSIM4401 - Pemrograman Berbasis Platform
 * Universitas Terbuka
 */

/**
 * Interface utama untuk data satu koin cryptocurrency.
 * Hanya field yang dibutuhkan untuk tampilan yang didefinisikan di sini.
 */
export interface Crypto {
  /** Peringkat cryptocurrency berdasarkan market cap */
  rank: string;
  /** Nama lengkap cryptocurrency, contoh: Bitcoin */
  name: string;
  /** Simbol/ticker pendek, contoh: BTC */
  symbol: string;
  /** Harga dalam US Dollar */
  price_usd: string;
  /** ID unik dari CoinLore */
  id: string;
  /** Persentase perubahan harga dalam 1 jam */
  percent_change_1h: string;
  /** Persentase perubahan harga dalam 24 jam */
  percent_change_24h: string;
  /** Persentase perubahan harga dalam 7 hari */
  percent_change_7d: string;
  /** Market capitalization dalam USD */
  market_cap_usd: string;
  /** Volume perdagangan 24 jam dalam USD */
  volume24: number;
}

/**
 * Interface untuk respons API CoinLore.
 * API mengembalikan objek dengan field 'data' berisi array Crypto
 * dan 'info' berisi metadata.
 */
export interface CryptoApiResponse {
  /** Array berisi data cryptocurrency */
  data: Crypto[];
  /** Metadata dari API */
  info: {
    coins_num: number;
    time: number;
  };
}
