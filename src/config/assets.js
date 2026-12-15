/**
 * KONFIGURASI ASET ANATOMYVERSE
 * --------------------------------------------------------------
 * Semua path relatif terhadap folder /public.
 * Tambahkan file sesuai path di bawah ini; aplikasi mendeteksi
 * secara otomatis apakah file benar-benar tersedia saat runtime.
 *
 *  - Model 3D   : /public/models/<organ>.glb
 *  - Marker AR  : /public/markers/targets.mind   (gabungan semua marker)
 *                 /public/markers/images/marker-<organ>.png (gambar marker untuk dicetak)
 *  - Audio      : /public/audio/<organ>/<trackId>.mp3
 *                 /public/audio/<organ>/<trackId>.vtt (opsional, subtitle tersinkron)
 */

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Mengubah path "/models/x.glb" menjadi URL yang menghormati base Vite. */
export function assetUrl(path) {
  if (!path) return path;
  if (/^https?:\/\//.test(path)) return path;
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Ukuran normalisasi model: setiap model GLB diskalakan agar dimensi terbesarnya = nilai ini. */
export const MODEL_NORMALIZED_SIZE = 2.4;

export const AR_CONFIG = {
  /** File .mind hasil kompilasi MindAR berisi SEMUA marker, urutannya = targetIndex. */
  targetsFile: '/markers/targets.mind',
  /** Jumlah marker yang dilacak bersamaan. */
  maxTrack: 1,
  /** Parameter filter MindAR untuk mengurangi getaran (jitter). */
  filterMinCF: 0.0001,
  filterBeta: 0.001,
  /** Waktu (ms) status "lost" ditampilkan sebelum kembali ke "searching". */
  lostToSearchingDelay: 2500,
};

export const AUDIO_CONFIG = {
  extension: 'mp3',
  subtitleExtension: 'vtt',
  /** Bahasa untuk fallback Web Speech API. */
  speechLang: 'id-ID',
  rates: [0.75, 1, 1.25],
};
