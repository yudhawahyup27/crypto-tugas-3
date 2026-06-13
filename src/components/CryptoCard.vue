<template>
  <ion-card class="crypto-card" @click="handleClick">
    <ion-card-content class="card-content">
      <!-- Grid Layout: menggunakan IonGrid untuk layout responsif -->
      <ion-grid class="ion-no-padding">
        <ion-row class="ion-align-items-center">

          <!-- Kolom Rank (kiri) -->
          <ion-col size="auto" class="rank-col">
            <div class="rank-badge">
              <span class="rank-number">#{{ crypto.rank }}</span>
            </div>
          </ion-col>

          <!-- Kolom Info Utama (tengah) -->
          <ion-col class="info-col">
            <div class="crypto-name">{{ crypto.name }}</div>
            <div class="crypto-symbol">{{ crypto.symbol }}</div>
          </ion-col>

          <!-- Kolom Harga (kanan) -->
          <ion-col size="auto" class="price-col">
            <div class="price-usd">
              ${{ formatPrice(crypto.price_usd) }}
            </div>
            <div
              class="price-change"
              :class="getPriceChangeClass(crypto.percent_change_24h)"
            >
              {{ formatChange(crypto.percent_change_24h) }}%
            </div>
          </ion-col>

        </ion-row>
      </ion-grid>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts">
/**
 * Script block menggunakan defineComponent untuk kompatibilitas TypeScript penuh.
 * Menggunakan Composition API dengan setup() function.
 */
import { defineComponent } from 'vue';
import {
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/vue';
import type { Crypto } from '@/interfaces/crypto';

export default defineComponent({
  name: 'CryptoCard',

  // Registrasi Ionic Components yang digunakan dalam template
  components: {
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
  },

  // Definisi props yang diterima komponen ini
  props: {
    /**
     * Data cryptocurrency yang akan ditampilkan.
     * Tipe: Crypto (didefinisikan di interfaces/crypto.ts)
     * Required: true (wajib diisi oleh parent)
     */
    crypto: {
      type: Object as () => Crypto,
      required: true,
    },
  },

  // Emits: event yang dapat dikirim ke parent component
  emits: ['card-click'],

  /**
   * Setup function - Composition API
   * Semua logika komponen ditulis di sini
   */
  setup(props, { emit }) {

    /**
     * Memformat angka harga agar mudah dibaca.
     * Contoh: 27064.54 → "27,064.54"
     * Contoh: 0.00001234 → "0.00001234"
     */
    const formatPrice = (price: string): string => {
      const num = parseFloat(price);
      if (isNaN(num)) return '0.00';

      // Untuk harga di bawah 1, tampilkan lebih banyak desimal
      if (num < 1) {
        return num.toFixed(6);
      }
      // Untuk harga di atas 1, gunakan format ribuan
      return num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    };

    /**
     * Memformat persentase perubahan harga.
     * Menambahkan tanda + untuk nilai positif.
     */
    const formatChange = (change: string): string => {
      const num = parseFloat(change);
      if (isNaN(num)) return '0.00';
      return num > 0 ? `+${num.toFixed(2)}` : num.toFixed(2);
    };

    /**
     * Menentukan CSS class berdasarkan arah perubahan harga.
     * Hijau untuk naik, merah untuk turun.
     */
    const getPriceChangeClass = (change: string): string => {
      const num = parseFloat(change);
      if (isNaN(num) || num === 0) return 'change-neutral';
      return num > 0 ? 'change-positive' : 'change-negative';
    };

    /**
     * Handler saat card diklik - mengirim event ke parent
     */
    const handleClick = () => {
      emit('card-click', props.crypto);
    };

    // Return semua yang perlu diakses di template
    return {
      formatPrice,
      formatChange,
      getPriceChangeClass,
      handleClick,
    };
  },
});
</script>

<style scoped>
/**
 * Styling untuk CryptoCard component.
 * Menggunakan scoped agar style tidak bocor ke komponen lain.
 */

/* Card utama */
.crypto-card {
  margin: 8px 16px;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  cursor: pointer;
}

.crypto-card:active {
  transform: scale(0.98);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
}

/* Card content padding */
.card-content {
  padding: 14px 16px !important;
}

/* Badge rank */
.rank-col {
  padding-right: 12px;
}

.rank-badge {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.rank-number {
  color: white;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
}

/* Info crypto (nama & simbol) */
.info-col {
  padding: 0 8px;
}

.crypto-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  letter-spacing: -0.2px;
  margin-bottom: 3px;
}

.crypto-symbol {
  font-size: 12px;
  font-weight: 500;
  color: #8a8a9a;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

/* Kolom harga */
.price-col {
  text-align: right;
}

.price-usd {
  font-size: 15px;
  font-weight: 700;
  color: #1a1a2e;
  letter-spacing: -0.3px;
  margin-bottom: 3px;
}

/* Warna perubahan harga */
.price-change {
  font-size: 12px;
  font-weight: 600;
  border-radius: 6px;
  padding: 2px 6px;
  display: inline-block;
}

.change-positive {
  color: #00b07c;
  background: rgba(0, 176, 124, 0.1);
}

.change-negative {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

.change-neutral {
  color: #8a8a9a;
  background: rgba(138, 138, 154, 0.1);
}
</style>
