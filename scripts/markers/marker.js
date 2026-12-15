/**
 * Desain gambar marker AR berwarna (dirender oleh scripts/generate-markers.mjs lewat Playwright).
 * Parameter URL: ?organ=<id>
 *
 * Catatan pelacakan: MindAR bekerja pada citra abu-abu dan membutuhkan banyak titik fitur
 * (sudut, tepi kontras). Karena itu latar diberi pola padat berkontras tinggi (putih & navy
 * di atas gradien warna), teks, dan bingkai tebal. Pola diacak dengan seed per organ agar
 * setiap marker unik.
 */
import '@fontsource-variable/sora';
import '@fontsource-variable/manrope';
import { ORGANS } from '../../src/data/organs/index.js';

const NAVY = '#0b1733';
const S = 1024;

const organ = ORGANS.find((o) => o.id === new URLSearchParams(location.search).get('organ'));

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
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}
const hsl = (h, s, l) => `hsl(${((h % 360) + 360) % 360} ${s}% ${l}%)`;

function pattern(rand, [h]) {
  const fills = [
    '#ffffff', '#ffffff', NAVY, NAVY, NAVY,
    hsl(h, 95, 82), hsl(h + 180, 85, 62), hsl(h + 40, 95, 60), hsl(h - 40, 85, 45),
  ];
  const pick = () => fills[Math.floor(rand() * fills.length)];
  const out = [];
  for (let i = 0; i < 260; i += 1) {
    const x = 40 + rand() * (S - 80);
    const y = 40 + rand() * (S - 80);
    const r = 7 + rand() * rand() * 46;
    const rot = Math.floor(rand() * 360);
    const c = pick();
    const k = rand();
    if (k < 0.24) out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`);
    else if (k < 0.4) out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${3 + r / 5}"/>`);
    else if (k < 0.55) {
      const w = r * 0.42;
      out.push(`<g transform="translate(${x} ${y}) rotate(${rot})" fill="${c}"><rect x="${-r}" y="${-w / 2}" width="${2 * r}" height="${w}" rx="${w / 3}"/><rect x="${-w / 2}" y="${-r}" width="${w}" height="${2 * r}" rx="${w / 3}"/></g>`);
    } else if (k < 0.7) {
      out.push(`<g transform="translate(${x} ${y}) rotate(${rot})"><polygon points="0,${-r} ${r * 0.9},${r * 0.7} ${-r * 0.9},${r * 0.7}" fill="${c}"/></g>`);
    } else if (k < 0.8) {
      out.push(`<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-r * 0.7}" y="${-r * 0.7}" width="${r * 1.4}" height="${r * 1.4}" rx="${r * 0.25}" fill="${c}"/></g>`);
    } else if (k < 0.9) {
      // gelombang (ingat pembuluh / sinyal)
      const len = 60 + rand() * 110;
      let d = `M0 0`;
      for (let t = 1; t <= 6; t += 1) d += ` Q${(t - 0.5) * len / 6} ${(t % 2 ? -1 : 1) * 16} ${t * len / 6} 0`;
      out.push(`<path d="${d}" transform="translate(${x} ${y}) rotate(${rot})" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`);
    } else {
      // gugus titik (sel)
      const g = [];
      for (let j = 0; j < 5; j += 1) g.push(`<circle cx="${(rand() - 0.5) * r * 3}" cy="${(rand() - 0.5) * r * 3}" r="${3 + rand() * 7}"/>`);
      out.push(`<g transform="translate(${x} ${y})" fill="${c}">${g.join('')}</g>`);
    }
  }
  return out.join('');
}

function ringDots(rand, cx, cy, r, color) {
  // titik dengan jarak & ukuran acak per organ (pola cincin yang identik antar-marker
  // membuat MindAR keliru mengenali marker satu sebagai marker lain)
  const out = [];
  let a = rand() * Math.PI * 2;
  const end = a + Math.PI * 2 - 0.12;
  while (a < end) {
    const size = 3 + rand() * 7;
    out.push(`<circle cx="${cx + Math.cos(a) * r}" cy="${cy + Math.sin(a) * r}" r="${size}" fill="${color}"/>`);
    a += 0.05 + rand() * 0.16;
  }
  return out.join('');
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function render() {
  const idx = organ.assets.ar.targetIndex;
  const rand = mulberry32(hashString(organ.assets.ar.markerId));
  const layout = mulberry32(hashString(`${organ.assets.ar.markerId}-layout`));
  const base = hexToHsl(organ.accent);
  const [h] = base;
  const c1 = hsl(h, 88, 62);
  const c2 = hsl(h + 28, 80, 34);
  const c3 = hsl(h - 30, 85, 22);
  const num = String(idx + 1).padStart(2, '0');
  const chips = organ.hotspots.slice(0, 3).map((hs) => hs.name.replace(/\s*\(.*\)$/, ''));

  // --- tata letak berbeda untuk setiap marker ---
  const ribbonTop = idx % 2 === 1;
  const ribbonH = 160;
  const ribbon = { y: ribbonTop ? 60 : S - 60 - ribbonH, left: 60 + Math.round(layout() * 70), right: 60 + Math.round(layout() * 70) };
  const zone = ribbonTop ? [ribbon.y + ribbonH + 20, S - 50] : [50, ribbon.y - 20];
  const r = 238 + Math.round(layout() * 50);
  const discSide = [-1, 1, 1, -1, 1, -1, -1, 1][idx % 8];
  const disc = {
    r,
    cx: clamp(512 + discSide * (60 + layout() * 90), r + 40, S - r - 40),
    cy: clamp((zone[0] + zone[1]) / 2 + (layout() - 0.5) * 60, zone[0] + r + 10, zone[1] - r - 10),
  };
  const logoTop = !ribbonTop;
  const logoRight = discSide < 0;
  const logoPos = `${logoTop ? 'top' : 'bottom'}:${58 + Math.round(layout() * 20)}px;${logoRight ? 'right' : 'left'}:${58 + Math.round(layout() * 30)}px`;
  const numPos = `${logoTop ? 'bottom' : 'top'}:${ribbonTop ? 250 : 250}px;${logoRight ? 'right' : 'left'}:${62 + Math.round(layout() * 30)}px`;
  const numShape = ['50%', '28px', '50% 50% 50% 12px', '12px'][idx % 4];

  // label bagian di sekitar lingkaran, sisi yang jauh dari logo
  const chipAngles = [0, 1, 2].map((i) => (logoRight ? Math.PI : 0) + (i - 1) * (0.75 + layout() * 0.35) + (layout() - 0.5) * 0.4);
  const chipHtml = chips
    .map((c, i) => {
      const a = chipAngles[i];
      const x = clamp(disc.cx + Math.cos(a) * (disc.r - 10), 160, S - 160);
      const y = clamp(disc.cy + Math.sin(a) * (disc.r - 10), zone[0] + 30, zone[1] - 30);
      const rot = Math.round((layout() - 0.5) * 16);
      return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${rot}deg);white-space:nowrap;background:#fff;border:4px solid ${NAVY};border-radius:${[16, 999, 6][(i + idx) % 3]}px;padding:8px 18px 8px 12px;display:flex;align-items:center;gap:10px;font-weight:800;font-size:${25 + Math.round(layout() * 6)}px;color:${NAVY};box-shadow:${(layout() - 0.5) * 14}px 6px 0 ${NAVY}"><span style="width:24px;height:24px;border-radius:${i === 1 ? 6 : 50}%;background:${hsl(h + i * 50 + idx * 20, 85, 52)};border:4px solid ${NAVY};flex:none"></span>${c}</div>`;
    })
    .join('');

  document.getElementById('root').innerHTML = `
  <div id="marker" style="position:relative;width:${S}px;height:${S}px;overflow:hidden;background:${NAVY};font-family:'Manrope Variable',sans-serif">
    <div style="position:absolute;inset:34px;background:linear-gradient(${100 + idx * 37}deg,${c1} 0%,${c2} 55%,${c3} 100%);overflow:hidden">
      <svg width="${S}" height="${S}" style="position:absolute;left:-34px;top:-34px">${pattern(rand, base)}</svg>
    </div>
    <div style="position:absolute;inset:34px;border:8px solid #fff;pointer-events:none"></div>

    <svg width="${S}" height="${S}" style="position:absolute;inset:0">
      <circle cx="${disc.cx}" cy="${disc.cy}" r="${disc.r + 32}" fill="${NAVY}"/>
      ${ringDots(layout, disc.cx, disc.cy, disc.r + 16, '#ffffff')}
      <circle cx="${disc.cx}" cy="${disc.cy}" r="${disc.r}" fill="url(#g)"/>
      <circle cx="${disc.cx}" cy="${disc.cy}" r="${disc.r - 14}" fill="none" stroke="${hsl(h, 90, 70)}" stroke-width="6" stroke-dasharray="${18 + idx * 4} ${10 + (idx % 3) * 6}"/>
      <defs>
        <radialGradient id="g" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="70%" stop-color="${hsl(h, 100, 96)}"/>
          <stop offset="100%" stop-color="${hsl(h, 90, 86)}"/>
        </radialGradient>
      </defs>
    </svg>
    <img id="organ-img" alt="" style="position:absolute;left:${disc.cx - disc.r * 0.86}px;top:${disc.cy - disc.r * 0.72}px;width:${disc.r * 1.72}px;height:${disc.r * 1.44}px;object-fit:contain;filter:drop-shadow(0 14px 18px rgba(11,23,51,.45)) saturate(1.25) contrast(1.08)"/>

    <!-- logo -->
    <div style="position:absolute;${logoPos};display:flex;align-items:center;gap:10px;background:#fff;border:5px solid ${NAVY};border-radius:999px;padding:8px 20px 8px 10px;transform:rotate(${Math.round((layout() - 0.5) * 8)}deg)">
      <svg width="38" height="38" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="${NAVY}"/><ellipse cx="24" cy="24" rx="17" ry="7" fill="none" stroke="#22d3ee" stroke-width="3.5" transform="rotate(-35 24 24)"/><circle cx="24" cy="24" r="6.5" fill="#2dd4bf"/></svg>
      <span style="font-family:'Sora Variable',sans-serif;font-weight:800;font-size:24px;letter-spacing:.08em;color:${NAVY}">ANATOMY<span style="color:#0891b2">VERSE</span></span>
    </div>
    <!-- nomor -->
    <div style="position:absolute;${numPos};width:104px;height:104px;border-radius:${numShape};background:${NAVY};border:7px solid #fff;display:grid;place-items:center;font-family:'Sora Variable',sans-serif;font-weight:800;font-size:48px;color:#fff;transform:rotate(${Math.round((layout() - 0.5) * 20)}deg)">${num}</div>

    ${chipHtml}

    <!-- pita nama -->
    <div style="position:absolute;left:${ribbon.left}px;right:${ribbon.right}px;top:${ribbon.y}px;height:${ribbonH}px;background:#fff;border:6px solid ${NAVY};border-radius:${[26, 8, 80, 18][idx % 4]}px;display:flex;flex-direction:${idx % 3 === 2 ? 'row-reverse' : 'row'};align-items:center;overflow:hidden;box-shadow:${idx % 2 ? -10 : 10}px 10px 0 ${NAVY}">
      <div style="width:140px;align-self:stretch;background:linear-gradient(160deg,${c1},${c2});display:grid;place-items:center;border-${idx % 3 === 2 ? 'left' : 'right'}:6px solid ${NAVY}">
        <span style="font-family:'Sora Variable',sans-serif;font-weight:800;font-size:64px;color:#fff;text-shadow:3px 3px 0 ${NAVY}">${organ.name[0]}</span>
      </div>
      <div style="padding:0 30px;min-width:0;flex:1;text-align:${idx % 3 === 2 ? 'right' : 'left'}">
        <div style="font-family:'Sora Variable',sans-serif;font-weight:800;font-size:${organ.name.length > 9 ? 66 : 78}px;line-height:1;color:${NAVY};letter-spacing:-.01em">${organ.name.toUpperCase()}</div>
        <div style="margin-top:12px;font-weight:700;font-size:28px;color:${hsl(h, 70, 32)}">${organ.englishName} · <i>${organ.latinName}</i></div>
      </div>
    </div>
  </div>`;
}

/** Memuat render organ dan memotong ruang kosong transparan di sekelilingnya. */
async function croppedOrgan(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
  let x0 = width, y0 = height, x1 = 0, y1 = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

render();
document.getElementById('organ-img').src = await croppedOrgan(`/images/organs/${organ.id}.webp`);
await document.fonts.ready;
await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
window.__done = true;
