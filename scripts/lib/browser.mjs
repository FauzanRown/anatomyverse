/**
 * Utilitas bersama untuk skrip yang merender halaman bantu (Vite + Playwright/Chromium).
 * Playwright tidak dijadikan dependensi proyek (ukurannya besar); dipakai dari instalasi
 * lokal atau global:  npm i -g playwright && npx playwright install chromium
 */
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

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

/** Menjalankan server Vite sementara + Chromium headless. Panggil close() setelah selesai. */
export async function startRenderer() {
  const chromium = await loadChromium();
  const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: 5199, strictPort: false } });
  await server.listen();
  const base = server.resolvedUrls.local[0];
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  return {
    base,
    browser,
    async close() {
      await browser.close();
      await server.close();
    },
  };
}
