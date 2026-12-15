/**
 * Membuat gambar marker AR untuk setiap organ lalu mengompilasinya menjadi
 * public/markers/targets.mind menggunakan compiler offline MindAR.
 *
 *   npm run markers            → buat gambar + kompilasi
 *   npm run markers -- --compile-only   → kompilasi gambar yang sudah ada (mis. marker buatan sendiri)
 *
 * Urutan target di file .mind mengikuti `assets.ar.targetIndex` pada data organ.
 * Gambar dibuat secara prosedural (pola acak ber-seed, kontras tinggi, tidak simetris)
 * karena MindAR membutuhkan banyak titik fitur unik agar pelacakan stabil.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage } from 'canvas';
import { ORGANS, MARKER_MAP } from '../src/data/organs/index.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = resolve(ROOT, 'public');
const SIZE = 768;
const compileOnly = process.argv.includes('--compile-only');

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function drawMarker(organ) {
  const canvas = createCanvas(SIZE, SIZE);
  const ctx = canvas.getContext('2d');
  // desain dibuat pada kanvas 1024 lalu diskalakan ke SIZE
  ctx.scale(SIZE / 1024, SIZE / 1024);
  const rand = mulberry32(hashString(organ.assets.ar.markerId));
  const ink = ['#050b1a', '#0b1733', '#12224a', '#1c3163'];

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1024, 1024);

  // bingkai tebal
  ctx.fillStyle = '#050b1a';
  ctx.fillRect(0, 0, 1024, 56);
  ctx.fillRect(0, 1024 - 56, 1024, 56);
  ctx.fillRect(0, 0, 56, 1024);
  ctx.fillRect(1024 - 56, 0, 56, 1024);

  ctx.save();
  ctx.beginPath();
  ctx.rect(80, 80, 1024 - 160, 1024 - 160);
  ctx.clip();

  // bentuk-bentuk acak berkontras tinggi
  for (let i = 0; i < 140; i += 1) {
    const x = 80 + rand() * (1024 - 160);
    const y = 80 + rand() * (1024 - 160);
    const r = 10 + rand() * 70;
    ctx.fillStyle = rand() > 0.25 ? ink[Math.floor(rand() * ink.length)] : '#ffffff';
    ctx.strokeStyle = ink[0];
    ctx.lineWidth = 3 + rand() * 8;
    const kind = rand();
    ctx.beginPath();
    if (kind < 0.35) {
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind < 0.7) {
      const n = 3 + Math.floor(rand() * 4);
      for (let k = 0; k < n; k += 1) {
        const a = rand() * Math.PI * 2;
        const rr = r * (0.5 + rand());
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 260, y + (rand() - 0.5) * 260);
      ctx.stroke();
    }
  }
  ctx.restore();

  // panel judul (asimetris)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(80, 1024 - 250, 620, 150);
  ctx.strokeStyle = '#050b1a';
  ctx.lineWidth = 8;
  ctx.strokeRect(80, 1024 - 250, 620, 150);
  ctx.fillStyle = '#050b1a';
  ctx.font = 'bold 76px sans-serif';
  ctx.fillText(organ.name.toUpperCase(), 110, 1024 - 160);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`${organ.englishName} · ANATOMYVERSE`, 112, 1024 - 118);

  // penanda sudut kiri atas untuk orientasi
  ctx.fillStyle = '#050b1a';
  ctx.fillRect(80, 80, 120, 120);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(110, 110, 60, 60);
  return canvas.toBuffer('image/png');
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

  if (!compileOnly) {
    for (const organ of ORGANS) {
      const out = resolve(PUBLIC, organ.assets.ar.markerImage.replace(/^\//, ''));
      await writeFile(out, drawMarker(organ));
      console.log(`✓ gambar marker: public${organ.assets.ar.markerImage}`);
    }
  }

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
