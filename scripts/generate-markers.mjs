/**
 * Membuat gambar marker AR berwarna untuk setiap organ lalu mengompilasinya menjadi
 * public/markers/targets.mind menggunakan compiler offline MindAR.
 *
 *   npm run markers                      → render desain marker + kompilasi
 *   npm run markers -- --compile-only    → kompilasi gambar yang sudah ada (mis. marker buatan sendiri)
 *   npm run markers -- --render-only     → hanya render gambar (pratinjau desain)
 *
 * Desain marker ada di scripts/markers/marker.js (HTML/SVG, dirender dengan Playwright):
 * render model 3D organ, pola warna-warni berkontras tinggi, label bagian, dan nama organ.
 * Membutuhkan gambar organ dari `npm run thumbs` dan Playwright (lihat scripts/lib/browser.mjs).
 * Urutan target di file .mind mengikuti `assets.ar.targetIndex` pada data organ.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadImage } from 'canvas';
import sharp from 'sharp';
import { ORGANS, MARKER_MAP } from '../src/data/organs/index.js';
import { ROOT, startRenderer } from './lib/browser.mjs';

const PUBLIC = resolve(ROOT, 'public');
const SIZE = 1024;
const compileOnly = process.argv.includes('--compile-only');
const renderOnly = process.argv.includes('--render-only'); // pratinjau desain tanpa kompilasi

async function renderMarkers() {
  const { base, browser, close } = await startRenderer();
  try {
    for (const organ of ORGANS) {
      const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
      page.on('pageerror', (e) => console.error(`[${organ.id}]`, e.message));
      await page.goto(`${base}scripts/markers/index.html?organ=${organ.id}`);
      await page.waitForFunction(() => window.__done, null, { timeout: 60000 });
      const png = await page.locator('#marker').screenshot({ type: 'png' });
      const out = resolve(PUBLIC, organ.assets.ar.markerImage.replace(/^\//, ''));
      await sharp(png).png({ compressionLevel: 9 }).toFile(out);
      console.log(`✓ gambar marker: public${organ.assets.ar.markerImage}`);
      await page.close();
    }
  } finally {
    await close();
  }
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const imagesDir = resolve(PUBLIC, 'markers/images');
  await mkdir(imagesDir, { recursive: true });

  if (!compileOnly) await renderMarkers();
  if (renderOnly) return;

  // validasi indeks berurutan 0..n-1
  MARKER_MAP.forEach((m, i) => {
    if (m.targetIndex !== i) throw new Error(`targetIndex harus berurutan mulai 0. Ditemukan ${m.targetIndex} untuk ${m.organId} pada posisi ${i}.`);
  });

  const images = [];
  for (const m of MARKER_MAP) {
    const organ = ORGANS.find((o) => o.id === m.organId);
    const file = resolve(PUBLIC, organ.assets.ar.markerImage.replace(/^\//, ''));
    if (!(await exists(file))) throw new Error(`Gambar marker tidak ditemukan: ${file}`);
    images.push(await loadImage(file));
  }

  console.log(`\nMengompilasi ${images.length} target (dapat memakan waktu beberapa menit)…`);
  const { OfflineCompiler } = await import('mind-ar/src/image-target/offline-compiler.js');
  const compiler = new OfflineCompiler();
  let last = -10;
  await compiler.compileImageTargets(images, (p) => {
    if (p - last >= 10) {
      last = p;
      process.stdout.write(`  ${p.toFixed(0)}%\n`);
    }
  });
  const buffer = compiler.exportData();
  const target = resolve(PUBLIC, 'markers/targets.mind');
  await writeFile(target, buffer);
  console.log(`\n✓ ${target.replace(ROOT + '/', '')} (${(buffer.byteLength / 1024).toFixed(0)} KB)`);
}

main().catch((err) => {
  console.error('\n✗ Gagal membuat marker:', err.message);
  process.exit(1);
});
