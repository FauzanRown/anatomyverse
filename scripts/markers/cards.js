/**
 * Tata letak PDF kartu marker AR (A4, 2 kartu per halaman).
 * Dirender menjadi PDF oleh scripts/generate-marker-cards.mjs (Playwright).
 * Parameter URL: ?url=https://domain-website
 */
import '@fontsource-variable/sora';
import '@fontsource-variable/manrope';
import QRCode from 'qrcode';
import { ORGANS } from '../../src/data/organs/index.js';

const NAVY = '#0b1733';
const BASE = (new URLSearchParams(location.search).get('url') || 'https://anatomyverse-3d-ar.vercel.app').replace(/\/+$/, '');

function hue(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d) return 0;
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return h * 60;
}
const hsl = (h, s, l) => `hsl(${((h % 360) + 360) % 360} ${s}% ${l}%)`;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function card(organ, i) {
  const h = hue(organ.accent);
  const c1 = hsl(h, 88, 58), c2 = hsl(h + 28, 80, 32), soft = hsl(h, 90, 95), deep = hsl(h, 70, 30);
  const url = `${BASE}/ar/${organ.id}`;
  const qr = await QRCode.toDataURL(url, { errorCorrectionLevel: 'M', margin: 1, width: 480, color: { dark: NAVY, light: '#ffffff' } });
  const fact = organ.content.facts[0];
  const steps = ['Scan QR, tekan <b>Start AR</b>, izinkan kamera.', 'Arahkan kamera ke <b>gambar marker</b>.', 'Organ 3D muncul — ketuk label bagiannya!'];
  return `
  <article style="position:relative;height:133mm;border:1.1mm solid ${NAVY};border-radius:6mm;overflow:hidden;background:#fff;display:flex;flex-direction:column;font-family:'Manrope Variable',sans-serif;color:${NAVY}">
    <header style="height:15mm;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 6mm;background:linear-gradient(100deg,${c1},${c2});border-bottom:1.1mm solid ${NAVY}">
      <div style="display:flex;align-items:center;gap:2.5mm;background:#fff;border:0.8mm solid ${NAVY};border-radius:99px;padding:1.2mm 4mm 1.2mm 1.4mm">
        <svg width="20" height="20" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="${NAVY}"/><ellipse cx="24" cy="24" rx="17" ry="7" fill="none" stroke="#22d3ee" stroke-width="3.5" transform="rotate(-35 24 24)"/><circle cx="24" cy="24" r="6.5" fill="#2dd4bf"/></svg>
        <span style="font-family:'Sora Variable';font-weight:800;font-size:10.5pt;letter-spacing:.08em">ANATOMY<span style="color:#0891b2">VERSE</span></span>
      </div>
      <div style="display:flex;align-items:center;gap:2mm">
        <span style="background:rgba(255,255,255,.92);border:0.6mm solid ${NAVY};border-radius:99px;padding:1mm 3.2mm;font-weight:800;font-size:8pt;text-transform:uppercase;letter-spacing:.06em">${esc(organ.system)}</span>
        <span style="background:${NAVY};color:#fff;border-radius:99px;padding:1.2mm 3.4mm;font-family:'Sora Variable';font-weight:800;font-size:9pt">Kartu ${String(i + 1).padStart(2, '0')}/${String(ORGANS.length).padStart(2, '0')}</span>
      </div>
    </header>

    <div style="flex:1;display:flex;gap:6mm;padding:5mm 6mm 0;min-height:0">
      <div style="flex:none;width:96mm;display:flex;flex-direction:column;align-items:center">
        <img src="/${organ.assets.ar.markerImage.replace(/^\//, '')}" alt="" style="width:96mm;height:96mm;display:block"/>
        <div style="margin-top:2mm;font-size:7.5pt;font-weight:700;color:${deep}">▲ Arahkan kamera ke gambar ini · jangan dilipat</div>
      </div>

      <div style="flex:1;min-width:0;display:flex;flex-direction:column">
        <div style="font-family:'Sora Variable';font-weight:800;font-size:25pt;line-height:1;letter-spacing:-.01em">${esc(organ.name)}</div>
        <div style="margin-top:1.6mm;font-weight:800;font-size:9.5pt;color:${deep}">${esc(organ.englishName)} · <i>${esc(organ.latinName)}</i></div>
        <div style="margin-top:2mm;font-size:8.5pt;line-height:1.35;color:#334155">${esc(organ.tagline)}</div>

        <div style="margin-top:3mm;background:${soft};border:0.6mm solid ${c1};border-radius:3mm;padding:2.4mm 3mm">
          <div style="font-family:'Sora Variable';font-weight:800;font-size:8pt;color:${deep}">💡 TAHUKAH KAMU?</div>
          <div style="margin-top:1mm;font-size:8pt;line-height:1.35;color:${NAVY}">${esc(fact)}</div>
        </div>

        <div style="margin-top:3mm;display:flex;gap:3mm;align-items:center">
          <div style="flex:none;padding:1.4mm;background:#fff;border:0.8mm solid ${NAVY};border-radius:3mm;box-shadow:1.2mm 1.2mm 0 ${c1}">
            <img src="${qr}" alt="" style="width:25mm;height:25mm;display:block"/>
          </div>
          <div>
            <div style="font-family:'Sora Variable';font-weight:800;font-size:10pt">Scan QR</div>
            <div style="margin-top:.8mm;font-size:7.8pt;line-height:1.35;color:#334155">untuk langsung membuka AR Scanner ${esc(organ.name)} di HP.</div>
          </div>
        </div>

        <ol style="list-style:none;margin:3.2mm 0 0;padding:0;display:grid;gap:1.6mm">
          ${steps
            .map(
              (s, k) => `<li style="display:flex;gap:2mm;align-items:center;font-size:7.8pt;line-height:1.3">
              <span style="flex:none;width:5.2mm;height:5.2mm;border-radius:50%;background:${hsl(h + k * 40, 80, 48)};color:#fff;display:grid;place-items:center;font-weight:800;font-size:7.5pt;border:0.5mm solid ${NAVY}">${k + 1}</span><span>${s}</span></li>`,
            )
            .join('')}
        </ol>
      </div>
    </div>
    <footer style="flex:none;height:7mm;display:flex;align-items:center;justify-content:space-between;padding:0 6mm;font-size:6.8pt;color:#64748b">
      <span>${esc(url)}</span><span>Konten edukasi · Model 3D: BodyParts3D (CC BY-SA 2.1 JP)</span>
    </footer>
  </article>`;
}

const cut = `<div style="height:10mm;display:flex;align-items:center;gap:2mm;color:#94a3b8;font:600 7pt 'Manrope Variable',sans-serif">
  <span style="font-size:11pt">✂</span><span style="flex:1;border-top:0.4mm dashed #94a3b8"></span><span>potong di sini</span></div>`;

const pages = [];
for (let i = 0; i < ORGANS.length; i += 2) {
  const a = await card(ORGANS[i], i);
  const b = ORGANS[i + 1] ? await card(ORGANS[i + 1], i + 1) : '';
  pages.push(`<section style="width:210mm;height:297mm;padding:8mm 10mm 0;background:#fff;page-break-after:always;overflow:hidden;margin:0 auto 6mm">
    ${a}${b ? cut + b : ''}
    <div style="margin-top:3mm;text-align:center;font:600 6.8pt 'Manrope Variable',sans-serif;color:#64748b">Cetak skala 100% (jangan "Fit to page") di kertas tidak mengkilap. Jaga marker rata & cukup cahaya.</div>
  </section>`);
}
document.getElementById('root').innerHTML = pages.join('');
await document.fonts.ready;
await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
window.__done = true;
