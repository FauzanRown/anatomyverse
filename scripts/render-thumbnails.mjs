/**
 * Membuat gambar kartu organ (public/images/organs/<id>.webp) dari model GLB asli.
 *   npm run thumbs
 * Membutuhkan Playwright + Chromium (npx playwright install chromium bila belum ada).
 * Sudut pandang per organ dapat diatur di VIEWS di bawah.
 */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createServer } from 'vite';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import sharp from 'sharp';

// Playwright tidak dijadikan dependensi proyek (ukurannya besar); dipakai dari instalasi lokal atau global.
async function loadChromium() {
  try {
    return (await import('playwright')).chromium;
  } catch {
    try {
      const globalRoot = execSync('npm root -g').toString().trim();
      return createRequire(path.join(globalRoot, 'noop.js'))('playwright').chromium;
    } catch {
      console.error('Playwright belum terpasang. Jalankan: npm i -g playwright && npx playwright install chromium');
      process.exit(1);
    }
  }
}
const chromium = await loadChromium();

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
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

const server = await createServer({ root, logLevel: 'error', server: { port: 5199, strictPort: false } });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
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
  await browser.close();
  await server.close();
}
