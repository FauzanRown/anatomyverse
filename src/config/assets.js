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
/** Gambar kartu organ — render model GLB asli, dibuat oleh `npm run thumbs`. */
/** Gambar ilustrasi kondisi gangguan pada model 3D asli (npm run thumbs -- --conditions). */
export function conditionImage(organId) {
  return assetUrl(`images/conditions/${organId}.webp`);
}

export function organThumbnail(id) {
  return assetUrl(`/images/organs/${id}.webp`);
}

export const MODEL_NORMALIZED_SIZE = 2.4;

export const AR_CONFIG = {
  /** File .mind hasil kompilasi MindAR berisi SEMUA marker, urutannya = targetIndex. */
  targetsFile: '/markers/targets.mind',
  /** PDF kartu marker siap cetak (dibuat oleh `npm run cards`). */
  cardsFile: '/markers/anatomyverse-marker-cards.pdf',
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

/**
 * Sumber model 3D. Model di public/models/*.glb dibangun dengan `npm run models`
 * dari BodyParts3D; lisensi CC BY-SA mewajibkan atribusi ini ditampilkan.
 */
export const MODEL_SOURCES = {
  bodyparts3d: {
    name: 'BodyParts3D',
    holder: 'The Database Center for Life Science (DBCLS)',
    license: 'CC BY-SA 2.1 Japan',
    url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en',
    note: 'Mesh berasal dari data MRI satu tubuh pria dewasa, disederhanakan agar ringan di browser. Warna mengikuti konvensi atlas (arteri merah, vena biru), bukan warna jaringan asli.',
  },
};
