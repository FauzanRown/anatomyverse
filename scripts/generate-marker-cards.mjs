#!/usr/bin/env node
/**
 * Membuat PDF kartu marker AR siap cetak (A4, 2 kartu per halaman).
 *
 * Setiap kartu berisi: gambar marker berwarna (target MindAR), nama organ, fakta menarik,
 * QR code yang membuka halaman AR organ tersebut, dan petunjuk singkat.
 * Membutuhkan Playwright (lihat scripts/lib/browser.mjs).
 *
 * Pemakaian:
 *   npm run cards                                   # memakai URL bawaan
 *   npm run cards -- --url https://domain-anda.app  # URL website lain
 *   APP_URL=https://domain-anda.app npm run cards
 *
 * Hasil: public/markers/anatomyverse-marker-cards.pdf
 * Jalankan ulang setiap kali URL website atau gambar marker berubah.
 */
import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { ROOT, startRenderer } from './lib/browser.mjs';

const DEFAULT_URL = 'https://anatomyverse-3d-ar.vercel.app';
const OUT = resolve(ROOT, 'public/markers/anatomyverse-marker-cards.pdf');
// gambar pratinjau kartu pertama untuk halaman Home
const PREVIEW = resolve(ROOT, 'public/images/marker-card-preview.webp');

const args = process.argv.slice(2);
const urlIdx = args.indexOf('--url');
const BASE_URL = (urlIdx >= 0 ? args[urlIdx + 1] : process.env.APP_URL || DEFAULT_URL).replace(/\/+$/, '');
if (!/^https:\/\//.test(BASE_URL)) {
  console.error(`URL harus diawali https:// (kamera AR hanya berjalan di HTTPS). Diterima: ${BASE_URL}`);
  process.exit(1);
}

// Desain kartu: scripts/markers/cards.js (HTML), dicetak ke PDF oleh Chromium.
const { base, browser, close } = await startRenderer();
try {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(`${base}scripts/markers/cards.html?url=${encodeURIComponent(BASE_URL)}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 60000 });
  await page.setViewportSize({ width: 900, height: 1300 });
  await page.addStyleTag({ content: 'html,body,section{background:transparent!important}' });
  const shot = await page.locator('article').first().screenshot({ omitBackground: true, scale: 'device' });
  await sharp(shot).resize({ width: 1100, withoutEnlargement: true }).webp({ quality: 86 }).toFile(PREVIEW);
  await page.addStyleTag({ content: 'section{background:#fff!important}' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true });
} finally {
  await close();
}
const { size } = await stat(OUT);
console.log(`✔ ${PREVIEW.replace(ROOT + '/', '')}`);
console.log(`✔ ${OUT.replace(ROOT + '/', '')} (${(size / 1024).toFixed(0)} KB, URL dasar: ${BASE_URL})`);
