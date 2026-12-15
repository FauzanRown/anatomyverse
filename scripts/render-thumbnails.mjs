/**
 * Membuat gambar kartu organ (public/images/organs/<id>.webp) dari model GLB asli.
 *   npm run thumbs
 * Membutuhkan Playwright + Chromium (npx playwright install chromium bila belum ada).
 * Sudut pandang per organ dapat diatur di VIEWS di bawah.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT as root, startRenderer } from './lib/browser.mjs';

const outDir = path.join(root, 'public/images/organs');

// yaw = putaran model (derajat), pitch = kamera sedikit dari atas, fit = seberapa penuh bingkai
const VIEWS = {
  heart: { yaw: -10, fit: 0.9 },
  lungs: { yaw: 0 },
  kidneys: { yaw: 0 },
  liver: { yaw: -15 },
  brain: { yaw: 90, pitch: 10 },
  stomach: { yaw: -10 },
  intestines: { yaw: 0 },
  pancreas: { yaw: 0, fit: 0.76 },
};

const W = 800;
const H = 600;
const only = process.argv.slice(2);
const ids = only.length ? only : Object.keys(VIEWS);

const { base, browser, close } = await startRenderer();
await mkdir(outDir, { recursive: true });

try {
  for (const id of ids) {
    const v = { yaw: 0, pitch: 8, fit: 0.86, ...VIEWS[id] };
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    page.on('pageerror', (e) => console.error(`[${id}]`, e.message));
    await page.goto(`${base}scripts/thumbs/index.html?organ=${id}&w=${W}&h=${H}&yaw=${v.yaw}&pitch=${v.pitch}&fit=${v.fit}`);
    await page.waitForFunction(() => window.__done || window.__error, null, { timeout: 60000 });
    const err = await page.evaluate(() => window.__error);
    if (err) throw new Error(`${id}: ${err}`);
    const dataUrl = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
    const png = Buffer.from(dataUrl.split(',')[1], 'base64');
    const file = path.join(outDir, `${id}.webp`);
    const info = await sharp(png).resize(W, H).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(file);
    console.log(`✓ ${id}.webp  ${(info.size / 1024).toFixed(0)} KB`);
    await page.close();
  }
} finally {
  await close();
}
