<template>

  <ion-page>

    <!-- ===== HEADER SECTION ===== -->
    <ion-header :translucent="true" class="custom-header">
      <ion-toolbar class="custom-toolbar">
        <ion-title class="header-title">
          <div class="title-wrapper">
            <span class="title-icon">₿</span>
            <span class="title-text">CryptoTracker</span>
          </div>
        </ion-title>

        <!-- Tombol Refresh di pojok kanan header -->
        <div slot="end" class="header-end">
          <ion-button
            fill="clear"
            class="refresh-btn"
            :disabled="isLoading"
            @click="fetchData"
            aria-label="Refresh data"
          >
            <!-- Tampilkan spinner kecil jika sedang loading, ikon biasa jika tidak -->
            <ion-spinner v-if="isLoading" name="crescent" class="btn-spinner" />
            <span v-else class="refresh-icon">↻</span>
          </ion-button>
        </div>
      </ion-toolbar>

      <!-- Sub-header: info jumlah koin & waktu update terakhir -->
      <div class="sub-header" v-if="!isLoading && cryptos.length > 0">
        <span class="sub-header-text">{{ cryptos.length }} Cryptocurrency</span>
        <span class="sub-header-dot">·</span>
        <span class="sub-header-text">Diperbarui: {{ lastUpdated }}</span>
      </div>
    </ion-header>

    <!-- ===== CONTENT SECTION ===== -->
    <ion-content :fullscreen="true" class="custom-content">

      <!--
        Pull-to-Refresh Component (IonRefresher)
        Komponen bawaan Ionic untuk fitur tarik ke bawah untuk refresh.
        Event ionRefresh dijalankan saat user menarik konten ke bawah.
      -->
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh($event)">
        <ion-refresher-content
          pulling-icon="chevron-down-circle-outline"
          pulling-text="Tarik untuk memperbarui..."
          refreshing-spinner="crescent"
          refreshing-text="Memperbarui data..."
        />
      </ion-refresher>

      <!-- ===== STATE: LOADING ===== -->
      <!--
        Tampilan loading pertama kali (saat cryptos masih kosong dan sedang loading).
        Menggunakan skeleton loading untuk UX yang lebih baik.
      -->
      <div v-if="isLoading && cryptos.length === 0" class="loading-container">
        <ion-grid>
          <!-- Skeleton cards saat loading -->
          <div v-for="i in 8" :key="i" class="skeleton-card">
            <div class="skeleton-left">
              <div class="skeleton-badge skeleton-animate"></div>
            </div>
            <div class="skeleton-middle">
              <div class="skeleton-line skeleton-animate" style="width: 60%"></div>
              <div class="skeleton-line skeleton-animate" style="width: 40%; margin-top: 6px"></div>
            </div>
            <div class="skeleton-right">
              <div class="skeleton-line skeleton-animate" style="width: 80px"></div>
              <div class="skeleton-line skeleton-animate" style="width: 50px; margin-top: 6px"></div>
            </div>
          </div>
        </ion-grid>
      </div>

      <!-- ===== STATE: ERROR ===== -->
      <!--
        Tampilan error saat API gagal dipanggil.
        Menampilkan pesan error dan tombol untuk mencoba lagi.
      -->
      <div v-else-if="error" class="error-container">
        <div class="error-icon"></div>
        <h3 class="error-title">Gagal Memuat Data</h3>
        <p class="error-message">{{ error }}</p>
        <ion-button
          expand="block"
          class="retry-btn"
          @click="fetchData"
          :disabled="isLoading"
        >
          <ion-spinner v-if="isLoading" name="crescent" slot="start" />
          Coba Lagi
        </ion-button>
      </div>

      <!-- ===== STATE: EMPTY ===== -->
      <!--
        Tampilan empty state saat data berhasil didapat tapi array kosong.
      -->
      <div v-else-if="!isLoading && cryptos.length === 0" class="empty-container">
        <div class="empty-icon"></div>
        <h3 class="empty-title">Tidak Ada Data</h3>
        <p class="empty-message">Tidak ada data cryptocurrency yang ditemukan.</p>
        <ion-button expand="block" class="retry-btn" @click="fetchData">
          Muat Ulang
        </ion-button>
      </div>

      <!-- ===== STATE: DATA BERHASIL ===== -->
      <!--
        Tampilan utama: daftar CryptoCard saat data berhasil dimuat.
        Menggunakan komponen CryptoCard yang sudah dibuat sebelumnya.
      -->
      <div v-else class="list-container">
        <!-- Header section ringkasan pasar -->
        <div class="market-summary">
          <div class="summary-item">
            <span class="summary-label">Top Gainer 24h</span>
            <span class="summary-value positive" v-if="topGainer">
              {{ topGainer.symbol }} {{ formatChangeShort(topGainer.percent_change_24h) }}%
            </span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-item">
            <span class="summary-label">Top Loser 24h</span>
            <span class="summary-value negative" v-if="topLoser">
              {{ topLoser.symbol }} {{ formatChangeShort(topLoser.percent_change_24h) }}%
            </span>
          </div>
        </div>

        <!--
          Loop melalui array cryptos dan render satu CryptoCard per item.
          Key menggunakan id unik dari API untuk optimasi rendering Vue.
        -->
        <crypto-card
          v-for="crypto in cryptos"
          :key="crypto.id"
          :crypto="crypto"
          @card-click="handleCardClick"
        />

        <!-- Footer: keterangan sumber data -->
        <div class="list-footer">
          <p class="footer-text">Data disediakan oleh CoinLore API</p>
        </div>
      </div>

    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonGrid,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  toastController,
} from '@ionic/vue';

import CryptoCard from '@/components/CryptoCard.vue';
import { CryptoService } from '@/services/api';
import type { Crypto } from '@/interfaces/crypto';

export default defineComponent({
  name: 'HomePage',

  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonGrid,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
    CryptoCard,
  },

  setup() {
    // ===== REACTIVE STATE =====

    /** Array berisi data cryptocurrency dari API */
    const cryptos = ref<Crypto[]>([]);

    /** Status loading: true saat sedang fetch data */
    const isLoading = ref<boolean>(false);

    /** Pesan error jika terjadi kesalahan saat fetch */
    const error = ref<string | null>(null);

    /** Waktu terakhir data berhasil diperbarui */
    const lastUpdated = ref<string>('');

    // ===== COMPUTED PROPERTIES =====

    /**
     * Mencari cryptocurrency dengan kenaikan harga tertinggi dalam 24 jam.
     * Menggunakan Array.reduce untuk efisiensi.
     */
    const topGainer = computed<Crypto | null>(() => {
      if (cryptos.value.length === 0) return null;
      return cryptos.value.reduce((prev, curr) =>
        parseFloat(curr.percent_change_24h) > parseFloat(prev.percent_change_24h)
          ? curr
          : prev
      );
    });

    /**
     * Mencari cryptocurrency dengan penurunan harga terbesar dalam 24 jam.
     */
    const topLoser = computed<Crypto | null>(() => {
      if (cryptos.value.length === 0) return null;
      return cryptos.value.reduce((prev, curr) =>
        parseFloat(curr.percent_change_24h) < parseFloat(prev.percent_change_24h)
          ? curr
          : prev
      );
    });

    // ===== METHODS =====

    /**
     * Fungsi utama untuk mengambil data dari API.
     * Menangani state loading, error, dan sukses.
     */
    const fetchData = async (): Promise<void> => {
      // Set loading true dan reset error
      isLoading.value = true;
      error.value = null;

      try {
        // Panggil service untuk ambil data
        const data = await CryptoService.getCryptos(0, 50);
        cryptos.value = data;

        // Update waktu terakhir refresh
        const now = new Date();
        lastUpdated.value = now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        });

        // Tampilkan toast sukses (hanya saat refresh, bukan load pertama)
        if (cryptos.value.length > 0) {
          const toast = await toastController.create({
            message: ` ${data.length} data berhasil dimuat`,
            duration: 2000,
            position: 'bottom',
            color: 'success',
            cssClass: 'custom-toast',
          });
          await toast.present();
        }
      } catch (err: unknown) {
        // Handle error: simpan pesan untuk ditampilkan ke user
        if (err instanceof Error) {
          error.value = err.message;
        } else {
          error.value = 'Terjadi kesalahan yang tidak diketahui. Coba lagi.';
        }

        // Tampilkan toast error
        const toast = await toastController.create({
          message: '❌ Gagal memuat data. Periksa koneksi internet.',
          duration: 3000,
          position: 'bottom',
          color: 'danger',
        });
        await toast.present();
      } finally {
        // Selalu set loading false setelah selesai (sukses atau gagal)
        isLoading.value = false;
      }
    };

    /**
     * Handler untuk Pull-to-Refresh.
     * Menerima event dari IonRefresher dan menyelesaikan animasi setelah fetch selesai.
     *
     * @param event - CustomEvent dari IonRefresher
     */
    const handleRefresh = async (event: CustomEvent): Promise<void> => {
      await fetchData();
      // Selesaikan animasi refresher setelah data dimuat
      (event.target as HTMLIonRefresherElement).complete();
    };

    /**
     * Handler saat card cryptocurrency diklik.
     * Menampilkan detail singkat via toast.
     */
    const handleCardClick = async (crypto: Crypto): Promise<void> => {
      const toast = await toastController.create({
        message: `${crypto.name} (${crypto.symbol}): $${parseFloat(crypto.price_usd).toFixed(2)}`,
        duration: 2000,
        position: 'top',
        color: 'dark',
      });
      await toast.present();
    };

    /**
     * Memformat angka perubahan harga secara singkat.
     */
    const formatChangeShort = (change: string): string => {
      const num = parseFloat(change);
      if (isNaN(num)) return '0.00';
      return num > 0 ? `+${num.toFixed(2)}` : num.toFixed(2);
    };

    // ===== LIFECYCLE HOOKS =====

    /**
     * onMounted: dijalankan saat komponen pertama kali di-mount ke DOM.
     * Melakukan fetch data awal secara otomatis.
     */
    onMounted(() => {
      fetchData();
    });

    // Return semua yang dibutuhkan template
    return {
      cryptos,
      isLoading,
      error,
      lastUpdated,
      topGainer,
      topLoser,
      fetchData,
      handleRefresh,
      handleCardClick,
      formatChangeShort,
    };
  },
});
</script>

<style scoped>
/* ===== HEADER STYLES ===== */

.custom-header {
  --background: transparent;
}

.custom-toolbar {
  --background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  --color: white;
  --border-color: transparent;
  --min-height: 60px;
  padding: 0 4px;
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  font-size: 22px;
}

.title-text {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: white;
}

.header-end {
  display: flex;
  align-items: center;
  padding-right: 8px;
}

.refresh-btn {
  --color: white;
  --padding-start: 8px;
  --padding-end: 8px;
  height: 40px;
  width: 40px;
  border-radius: 50%;
}

.btn-spinner {
  width: 20px;
  height: 20px;
  color: white;
}

.refresh-icon {
  font-size: 22px;
  font-weight: bold;
  color: white;
  transition: transform 0.3s ease;
}

.sub-header {
  background: linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%);
  padding: 6px 16px 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sub-header-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.sub-header-dot {
  color: rgba(255, 255, 255, 0.3);
}

/* ===== CONTENT STYLES ===== */

.custom-content {
  --background: #f0f2f8;
}

/* ===== MARKET SUMMARY ===== */

.market-summary {
  margin: 16px 16px 8px;
  background: white;
  border-radius: 16px;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.summary-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-item:last-child {
  text-align: right;
}

.summary-label {
  font-size: 11px;
  color: #8a8a9a;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.summary-value {
  font-size: 14px;
  font-weight: 700;
}

.positive {
  color: #00b07c;
}

.negative {
  color: #ef4444;
}

.summary-divider {
  width: 1px;
  height: 40px;
  background: #e8eaf0;
  margin: 0 16px;
}

/* ===== LOADING SKELETON ===== */

.loading-container {
  padding: 8px 0;
}

.skeleton-card {
  margin: 8px 16px;
  background: white;
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.skeleton-badge {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #e8eaf0;
  flex-shrink: 0;
}

.skeleton-middle {
  flex: 1;
}

.skeleton-right {
  text-align: right;
}

.skeleton-line {
  height: 14px;
  border-radius: 7px;
  background: #e8eaf0;
}

.skeleton-animate {
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

@keyframes skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* ===== ERROR STATE ===== */

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 32px;
  text-align: center;
}

.error-icon {
  font-size: 56px;
  margin-bottom: 16px;
}

.error-title {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px;
}

.error-message {
  font-size: 14px;
  color: #8a8a9a;
  margin: 0 0 24px;
  line-height: 1.5;
}

/* ===== EMPTY STATE ===== */

.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 32px;
  text-align: center;
}

.empty-icon {
  font-size: 56px;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px;
}

.empty-message {
  font-size: 14px;
  color: #8a8a9a;
  margin: 0 0 24px;
}

/* ===== RETRY/RELOAD BUTTON ===== */

.retry-btn {
  --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --border-radius: 12px;
  --color: white;
  --padding-top: 14px;
  --padding-bottom: 14px;
  font-weight: 600;
  width: 100%;
  max-width: 240px;
}

/* ===== LIST CONTAINER ===== */

.list-container {
  padding-bottom: 24px;
}

/* ===== FOOTER ===== */

.list-footer {
  text-align: center;
  padding: 20px 16px 8px;
}

.footer-text {
  font-size: 12px;
  color: #b0b3c0;
}
</style>
