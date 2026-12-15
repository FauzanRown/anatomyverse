#!/usr/bin/env node
/**
 * Membuat PDF kartu marker AR siap cetak (A4, 2 kartu per halaman).
 *
 * Setiap kartu berisi: gambar marker (target MindAR), nama organ, QR code yang membuka
 * halaman AR organ tersebut, dan petunjuk singkat.
 *
 * Pemakaian:
 *   npm run cards                                   # memakai URL bawaan
 *   npm run cards -- --url https://domain-anda.app  # URL website lain
 *   APP_URL=https://domain-anda.app npm run cards
 *
 * Hasil: public/markers/anatomyverse-marker-cards.pdf
 * Jalankan ulang setiap kali URL website atau gambar marker berubah.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { ORGANS } from '../src/data/organs/index.js';

const DEFAULT_URL = 'https://anatomyverse-3d-ar.vercel.app';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'public/markers/anatomyverse-marker-cards.pdf');

const args = process.argv.slice(2);
const urlIdx = args.indexOf('--url');
const BASE_URL = (urlIdx >= 0 ? args[urlIdx + 1] : process.env.APP_URL || DEFAULT_URL).replace(/\/+$/, '');
if (!/^https:\/\//.test(BASE_URL)) {
  console.error(`URL harus diawali https:// (kamera AR hanya berjalan di HTTPS). Diterima: ${BASE_URL}`);
  process.exit(1);
}

// warna tema
const NAVY = rgb(0.043, 0.09, 0.2);
const INK = rgb(0.12, 0.16, 0.26);
const MUTED = rgb(0.4, 0.45, 0.53);
const CYAN = rgb(0.03, 0.57, 0.7);
const LINE = rgb(0.8, 0.84, 0.88);

// A4 dalam point (1 pt = 1/72 inci)
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 28;
const CARD_H = (PAGE_H - MARGIN * 3) / 2;
const CARD_W = PAGE_W - MARGIN * 2;

const pdf = await PDFDocument.create();
pdf.setTitle('AnatomyVerse — Kartu Marker AR');
pdf.setAuthor('AnatomyVerse');
pdf.setSubject('Kartu marker WebAR untuk 8 organ');
const font = await pdf.embedFont(StandardFonts.Helvetica);
const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

/** Font standar PDF hanya mendukung WinAnsi; karakter lain diganti agar tidak error. */
function safe(text, f) {
  return [...text].map((ch) => {
    try {
      f.encodeText(ch);
      return ch;
    } catch {
      return '-';
    }
  }).join('');
}

function wrap(text, f, size, maxWidth) {
  const words = safe(text, f).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (f.widthOfTextAtSize(next, size) > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function text(page, str, { x, y, size = 10, f = font, color = INK }) {
  page.drawText(safe(str, f), { x, y, size, font: f, color });
}

function dashedLine(page, y) {
  for (let x = MARGIN / 2; x < PAGE_W - MARGIN / 2; x += 9) {
    page.drawLine({ start: { x, y }, end: { x: Math.min(x + 4.5, PAGE_W - MARGIN / 2), y }, thickness: 0.6, color: LINE });
  }
  text(page, 'potong di sini', { x: PAGE_W - MARGIN - 52, y: y + 3, size: 6.5, color: MUTED });
}

async function drawCard(page, organ, index, top) {
  const x0 = MARGIN;
  const y0 = top - CARD_H; // sisi bawah kartu

  page.drawRectangle({ x: x0, y: y0, width: CARD_W, height: CARD_H, borderColor: LINE, borderWidth: 0.8 });

  // header
  const headerH = 34;
  page.drawRectangle({ x: x0, y: top - headerH, width: CARD_W, height: headerH, color: NAVY });
  text(page, 'ANATOMYVERSE', { x: x0 + 16, y: top - 22, size: 13, f: bold, color: rgb(1, 1, 1) });
  const tag = `Kartu Marker AR  ${index + 1}/${ORGANS.length}`;
  text(page, tag, { x: x0 + CARD_W - 16 - font.widthOfTextAtSize(tag, 9), y: top - 21, size: 9, color: rgb(0.65, 0.9, 0.98) });

  // marker (ukuran sedang agar mudah dipindai; jangan diskalakan tidak proporsional)
  const markerSize = CARD_H - headerH - 32;
  const markerPng = await pdf.embedPng(await readFile(resolve(ROOT, 'public', organ.assets.ar.markerImage.replace(/^\//, ''))));
  const mx = x0 + 16;
  const my = y0 + 16;
  page.drawImage(markerPng, { x: mx, y: my, width: markerSize, height: markerSize });

  // kolom kanan
  const cx = mx + markerSize + 22;
  const colW = x0 + CARD_W - 16 - cx;
  let y = top - headerH - 30;
  text(page, organ.name, { x: cx, y, size: 24, f: bold, color: NAVY });
  y -= 16;
  text(page, `${organ.englishName}  -  ${organ.latinName}`, { x: cx, y, size: 10, color: CYAN, f: bold });
  y -= 16;
  for (const line of wrap(organ.tagline, font, 9.5, colW).slice(0, 3)) {
    text(page, line, { x: cx, y, size: 9.5, color: MUTED });
    y -= 12.5;
  }

  // QR code
  const url = `${BASE_URL}/ar/${organ.id}`;
  const qrBuf = await QRCode.toBuffer(url, { errorCorrectionLevel: 'M', margin: 1, width: 600, color: { dark: '#0b1733', light: '#ffffff' } });
  const qr = await pdf.embedPng(qrBuf);
  const qrSize = 104;
  y -= 6;
  page.drawImage(qr, { x: cx, y: y - qrSize, width: qrSize, height: qrSize });
  const qx = cx + qrSize + 12;
  text(page, 'Scan QR ini', { x: qx, y: y - 16, size: 10, f: bold });
  for (const [i, line] of wrap('untuk membuka AR Scanner organ ini di HP.', font, 8.5, colW - qrSize - 12).entries()) {
    text(page, line, { x: qx, y: y - 30 - i * 11, size: 8.5, color: MUTED });
  }
  y -= qrSize + 18;

  // langkah
  const steps = [
    'Scan QR, lalu tekan Start AR dan izinkan kamera.',
    'Arahkan kamera ke gambar marker di kartu ini.',
    'Organ 3D muncul. Atur ukuran & rotasi di panel.',
  ];
  steps.forEach((s, i) => {
    page.drawCircle({ x: cx + 6, y: y + 3, size: 6, color: CYAN });
    text(page, String(i + 1), { x: cx + 3.6, y: y + 0.4, size: 7.5, f: bold, color: rgb(1, 1, 1) });
    for (const [j, line] of wrap(s, font, 8.5, colW - 18).entries()) {
      text(page, line, { x: cx + 18, y: y - j * 10.5, size: 8.5 });
    }
    y -= 21;
  });

  text(page, url, { x: cx, y: y0 + 16, size: 7, color: MUTED });
}

for (let i = 0; i < ORGANS.length; i += 2) {
  const page = pdf.addPage([PAGE_W, PAGE_H]);
  await drawCard(page, ORGANS[i], i, PAGE_H - MARGIN);
  if (ORGANS[i + 1]) {
    dashedLine(page, PAGE_H / 2);
    await drawCard(page, ORGANS[i + 1], i + 1, PAGE_H - MARGIN * 2 - CARD_H);
  }
  text(page, 'Cetak dengan skala 100% di kertas tidak mengkilap. Jaga marker tetap rata, utuh, dan cukup cahaya saat dipindai.', {
    x: MARGIN, y: 12, size: 7, color: MUTED,
  });
}

await writeFile(OUT, await pdf.save());
console.log(`✔ ${OUT.replace(ROOT + '/', '')} (${ORGANS.length} kartu, URL dasar: ${BASE_URL})`);
