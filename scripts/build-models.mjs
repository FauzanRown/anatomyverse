#!/usr/bin/env node
/**
 * Membangun model organ GLB dari dataset BodyParts3D.
 *
 * Sumber mesh: BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan
 * (mirror STL: github.com/Kevin-Mattheus-Moerman/BodyParts3D). Mesh berasal dari data MRI
 * satu tubuh pria dewasa dan disederhanakan (decimated) agar ringan di browser/HP.
 *
 * Yang dilakukan skrip ini:
 *  1. Mengunduh file STL setiap bagian organ (di-cache di .cache/bodyparts3d/).
 *  2. Mengubah sistem koordinat BodyParts3D (mm, Z ke atas, -Y ke anterior) menjadi glTF
 *     (meter, Y ke atas, +Z ke anterior / menghadap kamera).
 *  3. Memotong pembuluh/saluran panjang di sekitar organ (clip box), menyatukan vertex,
 *     menyederhanakan mesh, menghitung normal, lalu kompresi meshopt + quantization.
 *  4. Menyisipkan node kosong bernama "hotspot_<id>" di permukaan bagian anatomi yang
 *     sesuai. Viewer memakai node ini sehingga posisi hotspot selalu cocok dengan model.
 *
 * Pemakaian:
 *   npm run models                # semua organ
 *   npm run models -- heart lungs # organ tertentu
 *   npm run models -- --src <folder-stl-lokal>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, simplifyPrimitive, meshopt, quantize, dedup, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public/models');
const SOURCE_COMMIT = '2c83c698788cff57f6317bddcf712e7acfbea7d8';
const SOURCE_URL = `https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/${SOURCE_COMMIT}/assets/BodyParts3D_data/stl`;

const args = process.argv.slice(2);
const srcIdx = args.indexOf('--src');
const LOCAL_SRC = srcIdx >= 0 ? args[srcIdx + 1] : null;
const only = args.filter((a, i) => !a.startsWith('--') && (srcIdx < 0 || i !== srcIdx + 1));
const CACHE = path.join(ROOT, '.cache/bodyparts3d');

/* ------------------------------------------------------------------ vektor */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => mul(a, 1 / (len(a) || 1));

/* ------------------------------------------------------------- sumber STL */
async function loadStl(id) {
  const file = `${id}.stl`;
  if (LOCAL_SRC) return fs.readFileSync(path.join(LOCAL_SRC, file));
  const cached = path.join(CACHE, file);
  if (fs.existsSync(cached)) return fs.readFileSync(cached);
  const res = await fetch(`${SOURCE_URL}/${file}`);
  if (!res.ok) throw new Error(`Gagal mengunduh ${file}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(cached, buf);
  return buf;
}

/** Parser STL biner → Float32Array posisi segitiga (non-indexed), dalam koordinat glTF (meter). */
function parseStl(buf) {
  const count = buf.readUInt32LE(80);
  if (84 + count * 50 !== buf.length) throw new Error('Hanya STL biner yang didukung');
  const out = new Float32Array(count * 9);
  for (let i = 0; i < count; i++) {
    const base = 84 + i * 50 + 12; // lewati normal
    for (let v = 0; v < 3; v++) {
      const o = base + v * 12;
      const x = buf.readFloatLE(o);
      const y = buf.readFloatLE(o + 4);
      const z = buf.readFloatLE(o + 8);
      // BodyParts3D: X = kiri pasien, Y = posterior, Z = superior (mm)
      out[i * 9 + v * 3] = x / 1000;
      out[i * 9 + v * 3 + 1] = z / 1000;
      out[i * 9 + v * 3 + 2] = -y / 1000;
    }
  }
  return out;
}

/** Membuang segitiga yang seluruh vertexnya berada di luar kotak [min, max]. */
function clip(pos, box) {
  if (!box) return pos;
  const keep = [];
  const inside = (i) => {
    for (let k = 0; k < 3; k++) if (pos[i + k] < box.min[k] || pos[i + k] > box.max[k]) return false;
    return true;
  };
  for (let t = 0; t < pos.length; t += 9) {
    if (inside(t) || inside(t + 3) || inside(t + 6)) keep.push(t);
  }
  const out = new Float32Array(keep.length * 9);
  keep.forEach((t, i) => out.set(pos.subarray(t, t + 9), i * 9));
  return out;
}

function vertices(pos) {
  const v = [];
  for (let i = 0; i < pos.length; i += 3) v.push([pos[i], pos[i + 1], pos[i + 2]]);
  return v;
}
function bbox(verts) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of verts) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
  return { min, max, center: mul(add(min, max), 0.5), size: sub(max, min) };
}

/* ------------------------------------------------------ penentu hotspot */
/** Kumpulan fungsi bantu untuk menempatkan hotspot di permukaan mesh. */
function anchorTools(parts, center) {
  const vs = (ids) => [].concat(...[].concat(ids).map((id) => {
    if (!parts[id]) throw new Error(`Bagian ${id} tidak dimuat`);
    return parts[id].verts;
  }));
  const centroid = (ids) => {
    const v = vs(ids);
    return mul(v.reduce((a, b) => add(a, b), [0, 0, 0]), 1 / v.length);
  };
  /** Titik terjauh mesh `ids` pada arah `dir` (titik permukaan paling "menonjol"). */
  const extreme = (ids, dir) => {
    const d = norm(dir);
    let best = null; let bestD = -Infinity;
    for (const p of vs(ids)) { const s = dot(p, d); if (s > bestD) { bestD = s; best = p; } }
    return best;
  };
  /** Titik permukaan bagian `ids` yang menghadap keluar dari pusat organ, condong ke depan. */
  const facing = (ids, frontBias = 0.6) => {
    const c = centroid(ids);
    const dir = add(norm(sub(c, center)), [0, 0, frontBias]);
    // titik pada bagian tersebut yang paling jauh ke arah `dir`, relatif terhadap centroid bagian
    const d = norm(dir);
    let best = null; let bestD = -Infinity;
    for (const p of vs(ids)) { const s = dot(sub(p, c), d); if (s > bestD) { bestD = s; best = p; } }
    return best;
  };
  /** Vertex mesh `ids` yang paling dekat ke titik `p`. */
  const nearest = (ids, p) => {
    let best = null; let bestD = Infinity;
    for (const q of vs(ids)) { const d = len(sub(q, p)); if (d < bestD) { bestD = d; best = q; } }
    return best;
  };
  /** Proyeksi dari pusat organ ke arah `target`: titik terluar mesh `ids` di dalam kerucut sempit. */
  const ray = (ids, target, from = center, cone = 0.985) => {
    const d = norm(sub(target, from));
    let best = null; let bestD = -Infinity;
    for (const p of vs(ids)) {
      const v = sub(p, from); const l = len(v);
      if (l === 0) continue;
      if (dot(v, d) / l >= cone && l > bestD) { bestD = l; best = p; }
    }
    return best ?? nearest(ids, target);
  };
  /** Titik di permukaan `ids` pada fraksi sumbu (0..1 dalam bbox) — dipilih yang paling depan. */
  /**
   * Titik permukaan depan pada irisan bbox: irisan tegak lurus `axis` di fraksi `t` (0..1),
   * lalu dipilih vertex irisan yang paling dekat ke titik jauh di depan pusat irisan.
   */
  const along = (ids, axis, t, frontBias = 0.05) => {
    const v = vs(ids); const b = bbox(v);
    const target = b.min[axis] + b.size[axis] * t;
    const slab = v.filter((p) => Math.abs(p[axis] - target) < b.size[axis] * 0.04);
    const sc = mul(slab.reduce((a, q) => add(a, q), [0, 0, 0]), 1 / slab.length);
    const front = add(sc, [0, 0, frontBias]);
    let best = null; let bestD = Infinity;
    for (const p of slab) { const d = len(sub(p, front)); if (d < bestD) { bestD = d; best = p; } }
    return best;
  };
  return { vs, centroid, extreme, facing, nearest, ray, along, center };
}

/* ---------------------------------------------------------- definisi organ */
// Warna: konvensi atlas (arteri merah, vena biru), bukan warna jaringan sebenarnya.
const C = {
  muscle: '#b9454f', artery: '#d62839', vein: '#3a6fd8', pulmArtery: '#4f7fe0', pulmVein: '#d64550',
  lung: '#e7a3a6', airway: '#d9d4c7', kidney: '#8f3b3b', ureter: '#e9d59a', adrenal: '#d9a441',
  liver: '#8c3a2b', gall: '#4f8a3c', brain: '#e3b9ae', brainDeep: '#c98f86', cerebellum: '#d7a093',
  stem: '#cfa18f', stomach: '#d98b7f', esophagus: '#cc7f74', small: '#e0a08f', colon: '#c98a6e',
  appendix: '#d38f78', pancreas: '#e8c07a', duct: '#7cc0d8', duodenum: '#dc9c8c', taenia: '#b07a5f',
};

const CORONARY_ART = ['FMA4685', 'FMA3862nsn', 'FMA3895', 'FMA3802', 'FMA3818', 'FMA3840nsn', 'FMA76994', 'FMA71669', 'FMA71670'];
const CORONARY_VEIN = ['FMA4713', 'FMA76751', 'FMA4707', 'FMA4706', 'FMA71567'];

const BRAIN_LOBES = {
  frontal: ['FMA72653', 'FMA72654', 'FMA72655', 'FMA72656', 'FMA72661', 'FMA72662'],
  parietal: ['FMA72665', 'FMA72666', 'FMA72667', 'FMA72668', 'FMA72669', 'FMA72670', 'BP50', 'BP49'],
  temporal: ['FMA72685', 'FMA72686', 'FMA72687', 'FMA72688', 'FMA72800', 'FMA72801', 'FMA72804', 'FMA72805'],
  occipital: ['FMA72975', 'FMA72976'],
};

const ORGANS = {
  heart: {
    budget: 80000,
    parts: [
      { id: 'FMA7274', name: 'wall of heart', color: C.muscle, weight: 1 },
      ...CORONARY_ART.map((id) => ({ id, name: 'coronary artery', color: C.artery, weight: 0.4 })),
      ...CORONARY_VEIN.map((id) => ({ id, name: 'cardiac vein', color: C.vein, weight: 0.4 })),
      { id: 'FMA3736', name: 'ascending aorta', color: C.artery },
      { id: 'FMA3768', name: 'arch of aorta', color: C.artery },
      { id: 'FMA66326', name: 'pulmonary artery', color: C.pulmArtery, clip: 'heart' },
      { id: 'FMA66643', name: 'pulmonary vein', color: C.pulmVein, clip: 'heart' },
      { id: 'FMA4720', name: 'superior vena cava', color: C.vein, clip: 'heart' },
      { id: 'FMA10951', name: 'inferior vena cava', color: C.vein, clip: 'heart' },
      // struktur dalam: terlihat pada mode transparan/potongan
      { id: 'FMA7235', name: 'mitral valve', color: '#f2d3a0', layer: 'inner', weight: 0.35 },
      { id: 'FMA7234', name: 'tricuspid valve', color: '#f2d3a0', layer: 'inner', weight: 0.35 },
      { id: 'FMA7246', name: 'pulmonary valve', color: '#f2d3a0', layer: 'inner', weight: 0.35 },
      { id: 'FMA7266', name: 'posterior papillary muscle of left ventricle', color: '#e07a7f', layer: 'inner', weight: 0.35 },
      { id: 'FMA7260', name: 'anterior papillary muscle of right ventricle', color: '#e07a7f', layer: 'inner', weight: 0.35 },
      { id: 'FMA7261', name: 'posterior papillary muscle of right ventricle', color: '#e07a7f', layer: 'inner', weight: 0.35 },
    ],
    hotspotParts: {
      aorta: ['FMA3736', 'FMA3768'],
      'pulmonary-trunk': ['FMA66326'],
      'superior-vena-cava': ['FMA4720'],
    },
    clipBoxes: { heart: { ref: ['FMA7274'], pad: [0.004, 0.012, 0.008], padTop: 0.04 } },
    hotspots: (t) => {
      const wall = 'FMA7274';
      const tric = t.centroid('FMA7234');
      const mitral = t.centroid('FMA7235');
      return {
        'right-atrium': t.ray(wall, add(tric, [-0.03, 0.012, 0.004])),
        'right-ventricle': t.ray(wall, add(t.centroid(['FMA7260', 'FMA7261']), [0, 0, 0.02])),
        'left-ventricle': t.ray(wall, add(t.centroid('FMA7266'), [0.01, -0.01, 0.01])),
        'left-atrium': t.ray(wall, add(mitral, [0.008, 0.02, -0.03])),
        aorta: t.facing('FMA3768', 0.8),
        'pulmonary-trunk': t.nearest('FMA66326', add(t.centroid('FMA7246'), [0, 0.02, 0.012])),
        'superior-vena-cava': t.facing('FMA4720', 0.8),
      };
    },
  },

  lungs: {
    budget: 80000,
    parts: [
      { id: 'FMA7333', name: 'upper lobe of right lung', color: C.lung },
      { id: 'FMA7383', name: 'middle lobe of right lung', color: '#eab0b2' },
      { id: 'FMA7337', name: 'lower lobe of right lung', color: '#e39a9e' },
      { id: 'FMA7370', name: 'upper lobe of left lung', color: C.lung },
      { id: 'FMA7371', name: 'lower lobe of left lung', color: '#e39a9e' },
      { id: 'FMA7394', name: 'trachea', color: C.airway },
      { id: 'FMA7409', name: 'bronchus', color: C.airway, weight: 0.6, layer: 'inner' },
    ],
    hotspotParts: {
      trachea: ['FMA7394'],
      'primary-bronchus': ['FMA7409'],
      'right-lung': ['FMA7333', 'FMA7383', 'FMA7337'],
      'left-lung': ['FMA7370', 'FMA7371'],
    },
    hotspots: (t) => {
      const right = ['FMA7333', 'FMA7383', 'FMA7337'];
      const left = ['FMA7370', 'FMA7371'];
      const trachea = t.vs('FMA7394');
      const tb = bbox(trachea);
      return {
        trachea: t.along('FMA7394', 1, 0.75),
        'primary-bronchus': t.nearest('FMA7409', add([tb.center[0], tb.min[1], tb.center[2]], [-0.012, -0.008, 0.01])),
        'right-lung': t.ray(right, add(t.centroid(right), [-0.04, 0.03, 0.1]), t.centroid(right)),
        'left-lung': t.ray(left, add(t.centroid(left), [0.04, 0.03, 0.1]), t.centroid(left)),
        pleura: t.extreme(left, [1, 0.15, 0.2]),
        alveoli: t.extreme('FMA7337', [-1, -0.25, 0.25]),
      };
    },
  },

  kidneys: {
    budget: 50000,
    parts: [
      { id: 'FMA7204', name: 'right kidney', color: C.kidney },
      { id: 'FMA7205', name: 'left kidney', color: C.kidney },
      { id: 'FMA15629', name: 'right adrenal gland', color: C.adrenal },
      { id: 'FMA15630', name: 'left adrenal gland', color: C.adrenal },
      { id: 'FMA14752', name: 'right renal artery', color: C.artery },
      { id: 'FMA14753', name: 'left renal artery', color: C.artery },
      { id: 'FMA14335', name: 'right renal vein', color: C.vein },
      { id: 'FMA14336', name: 'left renal vein', color: C.vein },
      { id: 'FMA15571', name: 'right ureter', color: C.ureter, clip: 'kidneys' },
      { id: 'FMA15572', name: 'left ureter', color: C.ureter, clip: 'kidneys' },
    ],
    hotspotParts: {
      ureter: ['FMA15571', 'FMA15572'],
      'renal-artery': ['FMA14752', 'FMA14753'],
    },
    clipBoxes: { kidneys: { ref: ['FMA7204', 'FMA7205'], pad: [0.01, 0.06, 0.03] } },
    hotspots: (t) => {
      const lk = 'FMA7205';
      const hilum = t.nearest(lk, t.centroid('FMA14753'));
      return {
        cortex: t.extreme(lk, [1, 0.45, 0.25]),
        medulla: t.along(lk, 1, 0.42),
        'renal-pelvis': hilum,
        ureter: t.along('FMA15572', 1, 0.35),
        'renal-artery': t.facing('FMA14752', 1),
        nephron: t.extreme('FMA7204', [-1, -0.3, 0.5]),
      };
    },
  },

  liver: {
    budget: 45000,
    parts: [
      { id: 'FMA7197', name: 'liver', color: C.liver },
      { id: 'FMA7202', name: 'gallbladder', color: C.gall },
      { id: 'FMA14771', name: 'common hepatic artery', color: C.artery, clip: 'liver' },
      { id: 'FMA10951', name: 'inferior vena cava', color: C.vein, clip: 'liver' },
    ],
    hotspotParts: { gallbladder: ['FMA7202'] },
    clipBoxes: { liver: { ref: ['FMA7197'], pad: [0.0, 0.005, 0.0] } },
    hotspots: (t) => {
      const lv = 'FMA7197';
      const b = bbox(t.vs(lv));
      const gb = t.centroid('FMA7202');
      return {
        'right-lobe': t.along(lv, 0, 0.25),
        'left-lobe': t.along(lv, 0, 0.82),
        falciform: t.ray(lv, [gb[0] + b.size[0] * 0.18, b.max[1] - b.size[1] * 0.1, b.max[2]], b.center),
        gallbladder: t.extreme('FMA7202', [0, -0.4, 1]),
        'portal-vein': t.nearest(lv, add(gb, [0.03, 0.01, -0.03])),
        lobule: t.extreme(lv, [-0.4, 0.6, 0.7]),
      };
    },
  },

  brain: {
    budget: 120000,
    parts: [], // diisi dari composite_parts BodyParts3D (lihat brainParts)
    hotspotParts: {
      ...BRAIN_LOBES,
      cerebellum: ['FMA67944'],
      brainstem: ['FMA67943', 'FMA62004', 'FMA61993nsn', 'FMA62394'],
    },
    hotspots: (t) => ({
      frontal: t.facing(BRAIN_LOBES.frontal, 1.2),
      parietal: t.extreme(BRAIN_LOBES.parietal, [0.35, 1, -0.2]),
      temporal: t.extreme(BRAIN_LOBES.temporal, [1, -0.3, 0.3]),
      occipital: t.extreme(BRAIN_LOBES.occipital, [0.25, 0.2, -1]),
      cerebellum: t.extreme('FMA67944', [0.4, -0.5, -0.6]),
      brainstem: t.facing(['FMA67943', 'FMA62004'], 1),
    }),
  },

  stomach: {
    budget: 40000,
    parts: [
      { id: 'FMA7148', name: 'stomach', color: C.stomach },
      { id: 'FMA7131', name: 'esophagus', color: C.esophagus, clip: 'stomach' },
      { id: 'FMA7206', name: 'duodenum', color: C.duodenum, clip: 'stomach' },
    ],
    hotspotParts: { esophagus: ['FMA7131'] },
    clipBoxes: { stomach: { ref: ['FMA7148'], pad: [0.0, 0.0, 0.0], padTop: 0.04 } },
    hotspots: (t) => {
      const st = 'FMA7148';
      const esoLow = t.extreme('FMA7131', [0, -1, 0]);
      const pylorus = t.nearest(st, t.extreme('FMA7206', [0.3, 1, 0.4]));
      const fundus = t.extreme(st, [0.2, 1, 0]);
      return {
        esophagus: t.facing('FMA7131', 1),
        cardia: t.nearest(st, esoLow),
        fundus,
        body: t.extreme(st, [0.55, -0.1, 0.85]),
        antrum: t.along(st, 0, 0.3),
        pylorus,
      };
    },
  },

  intestines: {
    budget: 90000,
    parts: [
      { id: 'FMA7207', name: 'jejunum', color: C.small },
      { id: 'FMA7208', name: 'ileum', color: '#d9917f' },
      { id: 'FMA7206', name: 'duodenum', color: C.duodenum },
      { id: 'FMA14543nsn', name: 'colon', color: C.colon },
      { id: 'FMA76891', name: 'mesocolic taenia', color: C.taenia, weight: 0.4 },
      { id: 'FMA76892', name: 'omental taenia', color: C.taenia, weight: 0.4 },
      { id: 'FMA76893', name: 'free taenia', color: C.taenia, weight: 0.4 },
      { id: 'FMA14542', name: 'appendix', color: C.appendix },
      { id: 'FMA14544', name: 'rectum', color: '#b9775e' },
    ],
    hotspotParts: {
      'small-intestine': ['FMA7207', 'FMA7208'],
      appendix: ['FMA14542'],
      rectum: ['FMA14544'],
    },
    hotspots: (t) => {
      const colon = 'FMA14543nsn';
      const app = t.centroid('FMA14542');
      return {
        'small-intestine': t.extreme('FMA7207', [0.1, -0.1, 1]),
        cecum: t.nearest(colon, add(app, [0, 0.03, 0.01])),
        appendix: t.extreme('FMA14542', [0, -0.3, 1]),
        'ascending-colon': t.extreme(colon, [-1, 0, 0.25]),
        'transverse-colon': t.extreme(colon, [0, 0.35, 1]),
        'descending-colon': t.extreme(colon, [1, -0.15, 0.3]),
        rectum: t.facing('FMA14544', 1),
      };
    },
  },

  pancreas: {
    budget: 40000,
    parts: [
      { id: 'FMA7198nsn', name: 'pancreas', color: C.pancreas },
      { id: 'FMA10419', name: 'pancreatic duct', color: C.duct, layer: 'inner', weight: 0.5 },
      { id: 'FMA7206', name: 'duodenum', color: C.duodenum },
    ],
    hotspotParts: { duct: ['FMA10419'], duodenum: ['FMA7206'] },
    hotspots: (t) => {
      const p = 'FMA7198nsn';
      return {
        head: t.along(p, 0, 0.12),
        neck: t.along(p, 0, 0.36),
        body: t.along(p, 0, 0.62),
        tail: t.extreme(p, [1, 0.25, 0]),
        duct: t.nearest(p, add(t.along(p, 0, 0.48), [0, -0.012, 0])),
        islets: t.along(p, 0, 0.82),
        duodenum: t.extreme('FMA7206', [-1, -0.2, 0.5]),
      };
    },
  },
};

/** Bagian otak: semua primitive BodyParts3D yang termasuk "brain" (FMA50801) dan tersedia. */
function brainParts() {
  const deep = /hippocamp|amygdal|globus|putamen|caudate|thalam|ventric|aqueduct|fornix|choroid|septum|geniculate|colliculus|commissure|corpus callosum|white matter|mammillary|hypothalam|tuber|claustrum|nucleus|stria|habenul|pineal|foramen/i;
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/data/bodyparts3d-brain.json'), 'utf8'));
  return list.map(({ id, name }) => {
    let color = C.brain;
    if (id === 'FMA67944') color = C.cerebellum;
    else if (['FMA67943', 'FMA62004', 'FMA61993nsn'].includes(id) || /midbrain|pons|medulla|peduncle/i.test(name)) color = C.stem;
    else if (deep.test(name)) color = C.brainDeep;
    return { id, name, color, weight: deep.test(name) ? 0.3 : 1, layer: deep.test(name) ? 'inner' : 'shell' };
  });
}

/* ----------------------------------------------------------------- builder */
async function buildOrgan(key, def) {
  const parts = key === 'brain' ? brainParts() : def.parts;
  const loaded = {};
  for (const p of parts) {
    if (loaded[p.id]) continue;
    const raw = parseStl(await loadStl(p.id));
    loaded[p.id] = { ...p, raw };
  }

  // kotak pemotong untuk pembuluh panjang
  const boxes = {};
  for (const [name, cfg] of Object.entries(def.clipBoxes || {})) {
    const b = bbox([].concat(...cfg.ref.map((id) => vertices(loaded[id].raw))));
    boxes[name] = {
      min: sub(b.min, cfg.pad),
      max: add(b.max, [cfg.pad[0], cfg.pad[1] + (cfg.padTop || 0), cfg.pad[2]]),
    };
  }
  for (const p of Object.values(loaded)) {
    p.pos = clip(p.raw, p.clip ? boxes[p.clip] : null);
    delete p.raw;
  }

  // pusatkan organ (hanya bagian yang diekspor) di origin
  const exported = Object.values(loaded).filter((p) => !p.anchorOnly && p.pos.length);
  const all = bbox([].concat(...exported.map((p) => vertices(p.pos))));
  const shift = all.center;
  for (const p of Object.values(loaded)) {
    for (let i = 0; i < p.pos.length; i += 3) { p.pos[i] -= shift[0]; p.pos[i + 1] -= shift[1]; p.pos[i + 2] -= shift[2]; }
    p.verts = vertices(p.pos);
  }

  // hotspot dihitung dari mesh resolusi penuh (sebelum penyederhanaan)
  const tools = anchorTools(loaded, [0, 0, 0]);
  const hotspots = def.hotspots(tools);
  for (const [id, pt] of Object.entries(hotspots)) if (!pt) throw new Error(`${key}: hotspot ${id} tidak terhitung`);

  // dokumen glTF
  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene(key);
  const root = doc.createNode(`${key}-bodyparts3d`);
  scene.addChild(root);
  const materials = new Map();
  const material = (color) => {
    if (!materials.has(color)) {
      const c = color.match(/\w\w/g).map((h) => (parseInt(h, 16) / 255) ** 2.2); // sRGB → linear
      materials.set(color, doc.createMaterial(color).setBaseColorFactor([...c, 1]).setRoughnessFactor(0.62).setMetallicFactor(0));
    }
    return materials.get(color);
  };

  const totalTris = exported.reduce((s, p) => s + p.pos.length / 9 * (p.weight ?? 1), 0);
  for (const p of exported) {
    const tris = p.pos.length / 9;
    const share = (tris * (p.weight ?? 1)) / totalTris;
    p.ratio = Math.min(1, Math.max(0.02, (def.budget * share) / tris));
    const prim = doc.createPrimitive()
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(p.pos).setBuffer(buffer))
      .setMaterial(material(p.color));
    const mesh = doc.createMesh(p.name).addPrimitive(prim);
    mesh.setExtras({ fma: p.id });
    // extras node → userData di Three.js: dipakai viewer untuk sorot bagian & mode transparan
    root.addChild(doc.createNode(`${p.name} (${p.id})`).setMesh(mesh).setExtras({ fma: p.id, layer: p.layer ?? 'shell', label: p.name }));
  }

  for (const [id, pt] of Object.entries(hotspots)) {
    const parts = (def.hotspotParts?.[id] ?? []).filter((fma) => exported.some((p) => p.id === fma));
    root.addChild(doc.createNode(`hotspot_${id}`).setTranslation(pt.map((v) => Number(v.toFixed(5)))).setExtras({ parts }));
  }

  // penyederhanaan per mesh sesuai rasio
  await MeshoptSimplifier.ready;
  await doc.transform(weld());
  for (const p of exported) {
    const node = root.listChildren().find((n) => n.getName() === `${p.name} (${p.id})`);
    node.getMesh().setExtras({ ...node.getMesh().getExtras(), ratio: p.ratio });
  }
  await simplifyPerMesh(doc);
  const finalTris = doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((a, pr) => a + pr.getIndices().getCount() / 3, 0), 0);
  for (const mesh of doc.getRoot().listMeshes()) mesh.listPrimitives().forEach((prim) => smoothNormals(doc, prim, buffer));
  await doc.transform(
    dedup(),
    prune({ keepLeaves: true, keepAttributes: false }),
    quantize({ quantizePosition: 14, quantizeNormal: 10 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  doc.getRoot().setExtras({
    source: 'BodyParts3D, (c) The Database Center for Life Science, licensed under CC BY-SA 2.1 Japan',
    sourceUrl: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/',
    modifications: 'Konversi STL→glTF, pemotongan pembuluh, penyederhanaan mesh, pewarnaan konvensi atlas (AnatomyVerse)',
    license: 'CC BY-SA 2.1 JP',
  });
  doc.getRoot().getAsset().generator = 'AnatomyVerse build-models.mjs (glTF-Transform)';

  await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = path.join(OUT_DIR, `${key}.glb`);
  await io.write(out, doc);

  console.log(`✔ ${key}.glb  ${(fs.statSync(out).size / 1024).toFixed(0)} KB  ${exported.length} mesh  ${Math.round(finalTris)} segitiga  ${Object.keys(hotspots).length} hotspot`);
}

/** Normal halus (rata-rata berbobot luas segitiga) untuk primitive ber-index. */
function smoothNormals(doc, prim, buffer) {
  const pos = prim.getAttribute('POSITION').getArray();
  const idx = prim.getIndices().getArray();
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3; const b = idx[i + 1] * 3; const c = idx[i + 2] * 3;
    const e1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]];
    const e2 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
    const cx = e1[1] * e2[2] - e1[2] * e2[1];
    const cy = e1[2] * e2[0] - e1[0] * e2[2];
    const cz = e1[0] * e2[1] - e1[1] * e2[0];
    for (const v of [a, b, c]) { n[v] += cx; n[v + 1] += cy; n[v + 2] += cz; }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
  prim.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(n).setBuffer(buffer));
}

/** Menyederhanakan setiap mesh dengan rasio yang disimpan di extras.ratio. */
async function simplifyPerMesh(doc) {
  for (const mesh of doc.getRoot().listMeshes()) {
    const ratio = mesh.getExtras().ratio ?? 1;
    if (ratio >= 1) continue;
    for (const prim of mesh.listPrimitives()) {
      simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio, error: 0.01, lockBorder: false });
    }
    const { fma } = mesh.getExtras();
    mesh.setExtras({ fma });
  }
}

/* ------------------------------------------------------ model tubuh utuh */
// Kulit seluruh tubuh (FMA7163) + 8 organ pada posisi aslinya. Semua mesh BodyParts3D berasal dari
// satu tubuh dengan sistem koordinat yang sama, jadi organ tidak perlu digeser.
const SKIN_ID = 'FMA7163';
const BODY_BUDGET = { skin: 36000, organ: 3200, brain: 5000, intestines: 5000 };

async function buildBody() {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene('body');
  const root = doc.createNode('body-bodyparts3d');
  scene.addChild(root);
  const materials = new Map();
  const material = (color) => {
    if (!materials.has(color)) {
      const c = color.match(/\w\w/g).map((h) => (parseInt(h, 16) / 255) ** 2.2);
      materials.set(color, doc.createMaterial(color).setBaseColorFactor([...c, 1]).setRoughnessFactor(0.62).setMetallicFactor(0));
    }
    return materials.get(color);
  };
  const addMesh = (parent, name, pos, color, ratio, extras) => {
    const prim = doc.createPrimitive()
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(pos).setBuffer(buffer))
      .setMaterial(material(color));
    const mesh = doc.createMesh(name).addPrimitive(prim).setExtras({ ratio });
    parent.addChild(doc.createNode(name).setMesh(mesh).setExtras(extras));
  };
  const concat = (arrs) => {
    const out = new Float32Array(arrs.reduce((s, a) => s + a.length, 0));
    let o = 0; for (const a of arrs) { out.set(a, o); o += a.length; }
    return out;
  };

  const skin = parseStl(await loadStl(SKIN_ID));
  const skinBox = bbox(vertices(skin));
  addMesh(root, 'skin', skin, '#9fdcf0', Math.min(1, BODY_BUDGET.skin / (skin.length / 9)), { layer: 'skin', fma: SKIN_ID });

  for (const [key, def] of Object.entries(ORGANS)) {
    const parts = (key === 'brain' ? brainParts() : def.parts).filter((p) => !p.anchorOnly && p.layer !== 'inner');
    const raw = {};
    for (const p of parts) if (!raw[p.id]) raw[p.id] = parseStl(await loadStl(p.id));
    const boxes = {};
    for (const [name, cfg] of Object.entries(def.clipBoxes || {})) {
      for (const id of cfg.ref) if (!raw[id]) raw[id] = parseStl(await loadStl(id));
      const b = bbox([].concat(...cfg.ref.map((id) => vertices(raw[id]))));
      boxes[name] = { min: sub(b.min, cfg.pad), max: add(b.max, [cfg.pad[0], cfg.pad[1] + (cfg.padTop || 0), cfg.pad[2]]) };
    }
    // satu mesh per warna supaya jumlah draw call kecil
    const byColor = new Map();
    const seen = new Set();
    for (const p of parts) {
      if (seen.has(p.id)) continue; seen.add(p.id);
      const pos = clip(raw[p.id], p.clip ? boxes[p.clip] : null);
      if (!pos.length) continue;
      if (!byColor.has(p.color)) byColor.set(p.color, []);
      byColor.get(p.color).push(pos);
    }
    const organNode = doc.createNode(key).setExtras({ organ: key });
    root.addChild(organNode);
    const merged = [...byColor.entries()].map(([color, arrs]) => [color, concat(arrs)]);
    const total = merged.reduce((s, [, pos]) => s + pos.length / 9, 0);
    const budget = BODY_BUDGET[key] ?? BODY_BUDGET.organ;
    merged.forEach(([color, pos], i) => {
      addMesh(organNode, `${key}-${i}`, pos, color, Math.min(1, Math.max(0.004, budget / total)), { organ: key });
    });
  }

  await MeshoptSimplifier.ready;
  await doc.transform(weld());
  for (const mesh of doc.getRoot().listMeshes()) {
    const ratio = mesh.getExtras().ratio ?? 1;
    if (ratio < 1) for (const prim of mesh.listPrimitives()) simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio, error: 0.02, lockBorder: false });
    mesh.setExtras({});
  }
  const finalTris = doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((a, pr) => a + pr.getIndices().getCount() / 3, 0), 0);
  for (const mesh of doc.getRoot().listMeshes()) mesh.listPrimitives().forEach((prim) => smoothNormals(doc, prim, buffer));
  // pusatkan pada kotak tubuh
  root.setTranslation(mul(skinBox.center, -1).map((v) => Number(v.toFixed(5))));
  await doc.transform(
    dedup(),
    prune({ keepLeaves: true, keepAttributes: false }),
    quantize({ quantizePosition: 14, quantizeNormal: 10 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  doc.getRoot().setExtras({
    source: 'BodyParts3D, (c) The Database Center for Life Science, licensed under CC BY-SA 2.1 Japan',
    sourceUrl: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/',
    modifications: 'Kulit tubuh + organ utama, konversi STL→glTF, penyederhanaan mesh (AnatomyVerse)',
    license: 'CC BY-SA 2.1 JP',
  });
  doc.getRoot().getAsset().generator = 'AnatomyVerse build-models.mjs (glTF-Transform)';
  await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  const out = path.join(OUT_DIR, 'body.glb');
  await io.write(out, doc);
  console.log(`✔ body.glb  ${(fs.statSync(out).size / 1024).toFixed(0)} KB  ${Math.round(finalTris)} segitiga  tinggi ${skinBox.size[1].toFixed(2)} m`);
}

const keys = only.length ? only : [...Object.keys(ORGANS), 'body'];
for (const key of keys) {
  if (key === 'body') { await buildBody(); continue; }
  if (!ORGANS[key]) { console.error(`Organ tidak dikenal: ${key}`); process.exit(1); }
  await buildOrgan(key, ORGANS[key]);
}
// tanam klip animasi glTF (detak/napas + putar 360°) ke heart.glb & lungs.glb yang baru dibangun
const animated = keys.filter((k) => k === 'heart' || k === 'lungs');
if (animated.length) {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'add-animations.mjs'), ...animated], { stdio: 'inherit' });
}
console.log('\nSelesai. Atribusi wajib: "BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan".');
