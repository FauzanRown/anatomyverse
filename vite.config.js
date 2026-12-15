import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const threeCompatShim = fileURLToPath(new URL('./src/utils/threeCompat.js', import.meta.url));

/**
 * MindAR 1.2.5 masih mengimpor `sRGBEncoding` yang sudah dihapus dari Three.js r152+.
 * Plugin ini mengarahkan impor `three` yang berasal dari paket mind-ar ke shim kecil
 * yang menambahkan konstanta tersebut, tanpa memengaruhi kode aplikasi lainnya.
 */
function mindarThreeCompat() {
  return {
    name: 'mindar-three-compat',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === 'three' && importer && importer.includes('node_modules/mind-ar/')) {
        return threeCompatShim;
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [mindarThreeCompat(), react(), tailwindcss()],
  optimizeDeps: {
    // mind-ar dilayani apa adanya agar shim `three` di atas juga berlaku saat `npm run dev`
    exclude: ['mind-ar'],
  },
  build: {
    chunkSizeWarningLimit: 2500,
  },
  server: {
    host: true,
  },
});
