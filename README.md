# CryptoTracker - Aplikasi Mobile Cryptocurrency
## Laporan Praktikum MSIM4401 - Pemrograman Berbasis Platform
### Universitas Terbuka

---

## 📋 Deskripsi Proyek

Aplikasi mobile berbasis **Ionic Vue 8 + Vue 3 + TypeScript** yang menampilkan data cryptocurrency secara real-time menggunakan API publik dari CoinLore.

---

## 🛠️ Teknologi yang Digunakan

| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| Ionic Vue | ^8.0.0 | Framework UI mobile |
| Vue 3 | ^3.4.0 | Framework JavaScript reaktif |
| TypeScript | ^5.3.3 | Superset JavaScript dengan tipe statis |
| Axios | ^1.6.7 | HTTP Client untuk request API |
| Vue Router | ^4.3.0 | Navigasi antar halaman |
| Vite | ^5.1.3 | Build tool modern |

---

## 📁 Struktur Proyek

```
crypto-tracker-ionic/
├── src/
│   ├── interfaces/
│   │   └── crypto.ts          # TypeScript interfaces
│   ├── services/
│   │   └── api.ts             # Service layer Axios
│   ├── views/
│   │   └── HomePage.vue       # Halaman utama
│   ├── components/
│   │   └── CryptoCard.vue     # Komponen kartu crypto
│   ├── router/
│   │   └── index.ts           # Konfigurasi routing
│   ├── theme/
│   │   └── variables.css      # CSS Variables tema
│   ├── App.vue                # Root component
│   └── main.ts                # Entry point
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 🚀 Instalasi dan Menjalankan Proyek

### Prasyarat
- Node.js versi 18 atau lebih baru
- npm versi 9 atau lebih baru

### Langkah Instalasi

```bash
# 1. Masuk ke direktori proyek
cd crypto-tracker-ionic

# 2. Install semua dependencies
npm install

# 3. Jalankan development server
npm run dev

# 4. Buka browser dan akses
# http://localhost:5173
```

### Menjalankan dengan Ionic CLI

```bash
# Install Ionic CLI secara global (jika belum)
npm install -g @ionic/cli

# Jalankan dengan Ionic
ionic serve
```

### Build untuk Produksi

```bash
# Build aplikasi
npm run build

# Preview hasil build
npm run preview
```

---

## 📄 Penjelasan File

### 1. `src/interfaces/crypto.ts`

**Tujuan:** Mendefinisikan struktur data (tipe) untuk objek cryptocurrency menggunakan TypeScript Interface.

**Konsep:** TypeScript Interface adalah kontrak yang mendefinisikan bentuk suatu objek. Dengan interface, editor kode dapat memberikan autocomplete dan mendeteksi kesalahan tipe data sebelum program dijalankan.

**Interface utama:**
```typescript
interface Crypto {
  rank: string;     // Peringkat berdasarkan market cap
  name: string;     // Nama lengkap, contoh: Bitcoin
  symbol: string;   // Simbol pendek, contoh: BTC
  price_usd: string; // Harga dalam USD
  id: string;       // ID unik CoinLore
  // ... field lainnya
}
```

**Interface API Response:**
```typescript
interface CryptoApiResponse {
  data: Crypto[];  // Array data cryptocurrency
  info: {
    coins_num: number;
    time: number;
  };
}
```

---

### 2. `src/services/api.ts`

**Tujuan:** Layer service untuk berkomunikasi dengan API CoinLore menggunakan Axios.

**Pola Desain:** Service Layer Pattern - memisahkan logika pengambilan data dari komponen UI agar kode lebih terstruktur dan mudah di-maintain.

**Fitur:**
- Instance Axios dengan konfigurasi `baseURL` dan `timeout`
- Request interceptor untuk logging
- Response interceptor untuk error handling
- Fungsi `getCryptos()` yang mengembalikan `Promise<Crypto[]>`

**Cara penggunaan:**
```typescript
// Di dalam komponen
import { CryptoService } from '@/services/api';

const data = await CryptoService.getCryptos(0, 50);
```

**Endpoint API:**
- URL: `https://api.coinlore.net/api/tickers/`
- Method: GET
- Parameter: `start` (index awal), `limit` (jumlah data)

---

### 3. `src/components/CryptoCard.vue`

**Tujuan:** Komponen reusable untuk menampilkan satu item cryptocurrency dalam bentuk card.

**Konsep:** Komponen dalam Vue adalah unit UI yang dapat digunakan kembali (reusable). Komponen menerima data melalui **props** dan dapat mengirim event ke parent melalui **emits**.

**Komponen Ionic yang digunakan:**
- `IonCard` - Container card utama
- `IonCardContent` - Konten dalam card
- `IonGrid`, `IonRow`, `IonCol` - Layout grid responsif

**Props:**
```typescript
props: {
  crypto: {
    type: Object as () => Crypto,
    required: true,
  }
}
```

**Emits:**
```typescript
emits: ['card-click']
// Dikirim saat card diklik, membawa data crypto
```

**Format tampilan:**
```
┌─────────────────────────────────────────┐
│  [#1]   Bitcoin          $27,064.54     │
│         BTC               +2.34%       │
└─────────────────────────────────────────┘
```

**Helper functions:**
- `formatPrice(price)` - Format angka dengan pemisah ribuan
- `formatChange(change)` - Tambah tanda + untuk nilai positif
- `getPriceChangeClass(change)` - CSS class hijau/merah berdasarkan nilai

---

### 4. `src/views/HomePage.vue`

**Tujuan:** Halaman utama aplikasi yang mengorkestrasikan semua komponen dan logika bisnis.

**Composition API - Reactive State:**
```typescript
const cryptos = ref<Crypto[]>([]);     // Data cryptocurrency
const isLoading = ref<boolean>(false); // Status loading
const error = ref<string | null>(null); // Pesan error
const lastUpdated = ref<string>('');   // Waktu update terakhir
```

**Computed Properties:**
```typescript
// Mencari crypto dengan kenaikan harga tertinggi
const topGainer = computed(() => { ... });

// Mencari crypto dengan penurunan harga terbesar  
const topLoser = computed(() => { ... });
```

**Komponen Ionic yang digunakan:**
- `IonPage` - Container halaman utama
- `IonHeader` - Area header atas
- `IonToolbar` - Bar dalam header
- `IonTitle` - Judul aplikasi
- `IonContent` - Area konten yang bisa di-scroll
- `IonButton` - Tombol refresh
- `IonSpinner` - Animasi loading
- `IonRefresher` - Pull-to-refresh
- `IonRefresherContent` - Konten visual refresher

**Lifecycle Hook:**
```typescript
onMounted(() => {
  fetchData(); // Ambil data saat halaman pertama kali dibuka
});
```

**State Management (Conditional Rendering):**
```
isLoading && cryptos.length === 0  → Tampilkan skeleton loading
error                               → Tampilkan pesan error + tombol retry
!isLoading && cryptos.length === 0  → Tampilkan empty state
else                                → Tampilkan daftar CryptoCard
```

**Pull-to-Refresh:**
```html
<ion-refresher @ionRefresh="handleRefresh($event)">
  <ion-refresher-content ... />
</ion-refresher>
```

**Error Handling:**
```typescript
try {
  const data = await CryptoService.getCryptos();
  cryptos.value = data;
} catch (err: unknown) {
  if (err instanceof Error) {
    error.value = err.message;
  }
} finally {
  isLoading.value = false; // Selalu dijalankan
}
```

---

### 5. `src/router/index.ts`

**Tujuan:** Konfigurasi sistem navigasi halaman menggunakan Vue Router dengan dukungan Ionic.

**Rute yang didefinisikan:**
- `/` → redirect ke `/home`
- `/home` → `HomePage.vue`

**Lazy loading:** Halaman dimuat secara lazy (hanya saat dibutuhkan) menggunakan dynamic import untuk performa yang lebih baik.

---

### 6. `src/theme/variables.css`

**Tujuan:** Mendefinisikan custom CSS Variables untuk theming aplikasi.

**Variabel utama:**
- `--ion-color-primary` - Warna utama (biru-ungu)
- `--ion-color-success` - Warna hijau (harga naik)
- `--ion-color-danger` - Warna merah (harga turun)
- `--ion-background-color` - Warna latar belakang

---

### 7. `src/main.ts`

**Tujuan:** Entry point aplikasi. Menginisialisasi Vue, mengkonfigurasi Ionic, dan me-mount aplikasi ke DOM.

**Konfigurasi Ionic:**
```typescript
app.use(IonicVue, {
  mode: 'md', // Material Design mode untuk konsistensi Android
})
```

---

## 🎨 Fitur dan Komponen UI

### 1. Header dengan Tombol Refresh
- Gradient gelap dengan ikon Bitcoin
- Tombol refresh berputar menampilkan spinner saat loading
- Sub-header menampilkan jumlah koin dan waktu update

### 2. Market Summary Card
- Menampilkan top gainer dan top loser 24 jam
- Warna hijau untuk kenaikan, merah untuk penurunan

### 3. CryptoCard List
- Setiap card menampilkan: rank badge, nama, simbol, harga, perubahan 24h
- Animasi tekan (scale down) saat diklik
- Warna badge perubahan harga dinamis

### 4. Loading State
- Skeleton loading cards untuk UX yang lebih baik
- Tidak menampilkan layar kosong saat loading

### 5. Error State
- Ikon warning dengan pesan error
- Tombol "Coba Lagi" untuk retry

### 6. Empty State
- Ikon dan teks informatif saat data kosong

### 7. Pull-to-Refresh
- Tarik konten ke bawah untuk memperbarui data
- Teks dalam Bahasa Indonesia

### 8. Toast Notifications
- Sukses: konfirmasi jumlah data yang dimuat
- Error: peringatan jika gagal memuat

---

## 📡 API Reference

**CoinLore API:**
- Endpoint: `https://api.coinlore.net/api/tickers/`
- Method: `GET`
- Parameter query:
  - `start`: Index awal (default: 0)
  - `limit`: Jumlah data (default: 50, maksimum: 100)

**Contoh Response:**
```json
{
  "data": [
    {
      "id": "90",
      "symbol": "BTC",
      "name": "Bitcoin",
      "nameid": "bitcoin",
      "rank": 1,
      "price_usd": "27064.54",
      "percent_change_24h": "2.34",
      "percent_change_1h": "0.12",
      "percent_change_7d": "-1.45",
      "price_btc": "1.00",
      "market_cap_usd": "527456789012",
      "volume24": 19876543210,
      "volume24a": 18234567890,
      "csupply": "19467812",
      "tsupply": "21000000",
      "msupply": "21000000"
    }
  ],
  "info": {
    "coins_num": 9638,
    "time": 1698765432
  }
}
```

---

## 🔑 Konsep Pemrograman yang Diterapkan

### 1. TypeScript Interface
Kontrak tipe data untuk memastikan struktur objek yang konsisten dan type-safe.

### 2. Composition API (Vue 3)
Pendekatan modern Vue untuk mengorganisir logika komponen dengan `setup()`, `ref()`, `computed()`, dan `onMounted()`.

### 3. Service Layer Pattern
Memisahkan logika HTTP request ke layer terpisah agar komponen hanya fokus pada UI.

### 4. Reactive Programming
Menggunakan `ref()` dan `computed()` dari Vue 3 untuk state yang reaktif - UI otomatis update saat data berubah.

### 5. Error Handling
Menggunakan try-catch-finally untuk menangani semua kemungkinan kondisi (sukses, error, loading).

### 6. Component-Based Architecture
Memecah UI menjadi komponen kecil yang reusable (CryptoCard) dan dapat dikombinasikan.

---

## ✅ Checklist Fitur

- [x] Fetch data dari API CoinLore menggunakan Axios
- [x] TypeScript Interface untuk Crypto dan API Response
- [x] Service layer terpisah (api.ts)
- [x] Composition API dengan setup()
- [x] Tombol Refresh di header
- [x] Loading spinner saat fetch
- [x] Pull-to-Refresh dengan IonRefresher
- [x] Error handling dengan pesan yang informatif
- [x] Empty state saat data kosong
- [x] Tampilan card modern dengan IonCard
- [x] Layout grid dengan IonGrid, IonRow, IonCol
- [x] Warna dinamis untuk perubahan harga (hijau/merah)
- [x] Toast notification untuk feedback user
- [x] Skeleton loading untuk UX yang lebih baik
- [x] Market summary (top gainer & loser)
- [x] Responsive mobile design

---

*Praktikum MSIM4401 - Pemrograman Berbasis Platform | Universitas Terbuka*
