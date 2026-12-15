/**
 * Ilustrasi kondisi gangguan pada model 3D ASLI (BodyParts3D) untuk halaman "Sehat vs Sakit".
 * Dipakai oleh scripts/render-thumbnails.mjs (`npm run thumbs -- --conditions`).
 *
 * PENTING: perubahan di sini (bintil, plak, bercak, penyusutan) ditambahkan secara konseptual
 * pada model organ sehat. Hasilnya BUKAN citra pasien atau rekonstruksi medis — label di aplikasi
 * menyebutkannya sebagai "ilustrasi".
 *
 * Satuan jarak: meter (koordinat asli model). Warna: hex sRGB.
 */
import * as THREE from 'three';

const HEART_CORONARY = ['FMA4685', 'FMA3862nsn', 'FMA3895', 'FMA3802', 'FMA3818', 'FMA3840nsn', 'FMA76994', 'FMA71669', 'FMA71670'];
const BRAIN_LATERAL = [
  'FMA72653', 'FMA72654', 'FMA72655', 'FMA72656', 'FMA72661', 'FMA72662',
  'FMA72665', 'FMA72666', 'FMA72667', 'FMA72668', 'FMA72669', 'FMA72670', 'BP50', 'BP49',
  'FMA72685', 'FMA72686', 'FMA72687', 'FMA72688',
];
const LUNG_LOBES = ['FMA7333', 'FMA7383', 'FMA7337', 'FMA7370', 'FMA7371'];

/**
 * targets: FMA id mesh yang diubah (kosong = semua mesh yang terlihat).
 * tint: [warna, kekuatan], scale: skala di sekitar pusat (scaleEach = per mesh),
 * noise: { amp, freq } permukaan bergelombang/berbintil,
 * spots: { count, r:[min,max], height, color, strength, prefer:[x,y,z], targets, ring }.
 */
export const CONDITIONS = {
  heart: {
    spots: [
      { targets: HEART_CORONARY, count: 8, r: [0.0055, 0.0075], height: 0.0028, color: '#f5d36a', strength: 0.95 },
      // area otot jantung pucat (infark lama) di dinding depan dekat apeks
      { targets: ['FMA7274'], count: 1, r: [0.02, 0.02], height: -0.001, color: '#d8c0ad', strength: 0.75, prefer: [0.2, -1, 0.9] },
    ],
  },
  lungs: {
    targets: LUNG_LOBES,
    scale: 1.05,
    tint: ['#9b9294', 0.4],
    noise: { amp: 0.0012, freq: 70 },
    spots: [
      { targets: LUNG_LOBES, count: 46, r: [0.003, 0.009], height: 0, color: '#2a2526', strength: 0.85 },
      { targets: LUNG_LOBES, count: 5, r: [0.01, 0.016], height: 0.004, color: '#e6d5d2', strength: 0.6 },
    ],
  },
  kidneys: {
    targets: ['FMA7204', 'FMA7205'],
    scale: 0.84,
    scaleEach: true,
    tint: ['#a77466', 0.35],
    noise: { amp: 0.0009, freq: 240 },
    spots: [{ targets: ['FMA7204', 'FMA7205'], count: 8, r: [0.005, 0.008], height: -0.0028, color: '#5e2424', strength: 0.7 }],
  },
  liver: {
    targets: ['FMA7197'],
    scale: 0.9,
    tint: ['#b8823e', 0.5],
    noise: { amp: 0.0032, freq: 85 },
  },
  brain: {
    spots: [
      // edema/penumbra lebih luas, lalu inti infark yang gelap (wilayah arteri serebri media)
      { targets: BRAIN_LATERAL, count: 1, r: [0.05, 0.05], height: 0.0008, color: '#d8a3ad', strength: 0.45, prefer: [0, 0.15, 1], key: 'stroke' },
      { targets: BRAIN_LATERAL, count: 1, r: [0.03, 0.03], height: -0.0015, color: '#5a2f4a', strength: 0.8, prefer: [0, 0.15, 1], key: 'stroke' },
    ],
  },
  stomach: {
    spots: [
      { targets: ['FMA7148'], count: 2, r: [0.011, 0.014], height: 0.001, color: '#f2a598', strength: 0.55, prefer: [0.3, -1, 0.8], key: 'ulcer' },
      { targets: ['FMA7148'], count: 2, r: [0.007, 0.009], height: -0.0035, color: '#6e1717', strength: 0.95, prefer: [0.3, -1, 0.8], key: 'ulcer' },
    ],
  },
  intestines: {
    spots: [
      { targets: ['FMA14543nsn', 'FMA14544'], count: 9, r: [0.007, 0.01], height: 0.0055, color: '#c23a50', strength: 0.95 },
      { targets: ['FMA14543nsn'], count: 1, r: [0.02, 0.02], height: 0.008, color: '#7d2433', strength: 0.95, prefer: [-1, -0.3, 0.8] },
    ],
  },
  pancreas: {
    targets: ['FMA7198nsn'],
    scale: 0.88,
    tint: ['#c49a5a', 0.4],
    noise: { amp: 0.0012, freq: 170 },
    spots: [{ targets: ['FMA7198nsn'], count: 12, r: [0.0032, 0.0045], height: 0.0016, color: '#f6f2e4', strength: 0.95 }],
  },
};

/* ------------------------------------------------------------ utilitas */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash3(x, y, z) {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}
/** Value noise 3D halus, keluaran -1..1. */
function noise3(x, y, z) {
  const xi = Math.floor(x); const yi = Math.floor(y); const zi = Math.floor(z);
  const xf = x - xi; const yf = y - yi; const zf = z - zi;
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(xf); const v = s(yf); const w = s(zf);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz);
  const n = L(
    L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v),
    L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
  return n * 2 - 1;
}
/** Bintil: nilai positif membulat (seperti nodul regeneratif). */
const bumps = (p, f) => Math.max(0, noise3(p.x * f, p.y * f, p.z * f)) * 1.6 - 0.25;

/**
 * Menerapkan ilustrasi kondisi pada model yang sudah diputar (`root` di dalam scene).
 * Dipanggil setelah updateMatrixWorld. Arah "terlihat" = +Z dunia (menghadap kamera).
 */
export function applyCondition(root, organId) {
  const cfg = CONDITIONS[organId];
  if (!cfg) return;
  const rand = mulberry32([...organId].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));
  root.updateMatrixWorld(true);

  // kumpulkan mesh yang terlihat beserta vertex dunia
  const meshes = [];
  root.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    const g = o.geometry.clone();
    const src = g.getAttribute('position');
    const pos = new Float32Array(src.count * 3);
    for (let i = 0; i < src.count; i++) { pos[i * 3] = src.getX(i); pos[i * 3 + 1] = src.getY(i); pos[i * 3 + 2] = src.getZ(i); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.computeVertexNormals();
    o.geometry = g;
    const m = o.matrixWorld;
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const world = []; const normals = [];
    const nAttr = g.getAttribute('normal');
    for (let i = 0; i < src.count; i++) {
      world.push(new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(m));
      normals.push(new THREE.Vector3(nAttr.getX(i), nAttr.getY(i), nAttr.getZ(i)).applyMatrix3(nm).normalize());
    }
    const base = o.material.color.clone();
    o.material = o.material.clone();
    o.material.color.set('#ffffff');
    o.material.vertexColors = true;
    const colors = new Float32Array(src.count * 3);
    for (let i = 0; i < src.count; i++) { colors[i * 3] = base.r; colors[i * 3 + 1] = base.g; colors[i * 3 + 2] = base.b; }
    meshes.push({ o, fma: o.userData?.fma, world, normals, colors, offset: new Float32Array(src.count) });
  });
  const isTarget = (mesh, list) => !list || !list.length || list.includes(mesh.fma);
  const targeted = meshes.filter((m) => isTarget(m, cfg.targets));

  // 1. warna dasar
  if (cfg.tint) {
    const [hex, k] = cfg.tint;
    const c = new THREE.Color(hex);
    for (const m of targeted) for (let i = 0; i < m.colors.length; i += 3) {
      m.colors[i] += (c.r - m.colors[i]) * k; m.colors[i + 1] += (c.g - m.colors[i + 1]) * k; m.colors[i + 2] += (c.b - m.colors[i + 2]) * k;
    }
  }
  // 2. permukaan berbintil
  if (cfg.noise) {
    for (const m of targeted) m.world.forEach((p, i) => { m.offset[i] += bumps(p, cfg.noise.freq) * cfg.noise.amp; });
  }
  // 3. bercak/benjolan/cekungan
  const keyCenters = {};
  for (const spot of cfg.spots ?? []) {
    const pool = meshes.filter((m) => isTarget(m, spot.targets));
    const cand = [];
    for (const m of pool) m.world.forEach((p, i) => { if (m.normals[i].z > 0.35) cand.push([p, m.normals[i]]); });
    if (!cand.length) continue;
    let centers = [];
    if (spot.key && keyCenters[spot.key]) centers = keyCenters[spot.key];
    else if (spot.prefer) {
      const pref = new THREE.Vector3(...spot.prefer).normalize();
      const mid = cand.reduce((a, [p]) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / cand.length);
      const sorted = cand.map(([p, n]) => [p, p.clone().sub(mid).normalize().dot(pref) + n.z * 0.3]).sort((a, b) => b[1] - a[1]);
      for (let i = 0; i < spot.count; i++) centers.push(sorted[Math.min(sorted.length - 1, Math.floor(i * sorted.length * 0.06))][0]);
    } else {
      for (let tries = 0; centers.length < spot.count && tries < spot.count * 40; tries++) {
        const p = cand[Math.floor(rand() * cand.length)][0];
        if (centers.every((q) => q.distanceTo(p) > spot.r[1] * 1.6)) centers.push(p);
      }
    }
    if (spot.key) keyCenters[spot.key] = centers;
    const color = new THREE.Color(spot.color);
    for (const center of centers) {
      const r = spot.r[0] + rand() * (spot.r[1] - spot.r[0]);
      for (const m of pool) m.world.forEach((p, i) => {
        const d = p.distanceTo(center);
        if (d >= r) return;
        const f = (1 - (d / r) ** 2) ** 2;
        m.offset[i] += spot.height * f;
        const k = spot.strength * Math.min(1, f * 1.6);
        m.colors[i * 3] += (color.r - m.colors[i * 3]) * k;
        m.colors[i * 3 + 1] += (color.g - m.colors[i * 3 + 1]) * k;
        m.colors[i * 3 + 2] += (color.b - m.colors[i * 3 + 2]) * k;
      });
    }
  }
  // 4. skala (menyusut/mengembang)
  const scaleCenter = (list) => {
    const b = new THREE.Box3();
    list.forEach((m) => m.world.forEach((p) => b.expandByPoint(p)));
    return b.getCenter(new THREE.Vector3());
  };
  const groupCenter = cfg.scale && !cfg.scaleEach ? scaleCenter(targeted) : null;

  // tulis kembali ke geometri lokal
  for (const m of meshes) {
    const inv = m.o.matrixWorld.clone().invert();
    const pos = m.o.geometry.getAttribute('position');
    const center = cfg.scale && targeted.includes(m) ? (groupCenter ?? scaleCenter([m])) : null;
    m.world.forEach((p, i) => {
      const q = p.clone().addScaledVector(m.normals[i], m.offset[i]);
      if (center) q.sub(center).multiplyScalar(cfg.scale).add(center);
      q.applyMatrix4(inv);
      pos.setXYZ(i, q.x, q.y, q.z);
    });
    pos.needsUpdate = true;
    m.o.geometry.setAttribute('color', new THREE.BufferAttribute(m.colors, 3));
    m.o.geometry.computeVertexNormals();
  }
}
