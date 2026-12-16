/**
 * Menanam klip animasi glTF ke model GLB hasil build-models.mjs, agar animasi ikut
 * terekspor di dalam file dan dapat diputar AnimationMixer (dipakai di AR).
 *
 *   jantung : "beat"   – detak jantung (ilustrasi, skala ritmis di sekitar pusat dinding jantung)
 *             "spin"   – putar 360° di sumbu vertikal
 *   paru    : "breath" – inspirasi/ekspirasi (lobus paru membesar dari puncak ke bawah)
 *             "spin"   – putar 360°
 *
 * Kurva detak/napas diambil dari src/features/anatomy/three/organMotion.js, sama dengan
 * animasi di 3D Explorer. Struktur node (semua transformasi bersih = identitas saat diam):
 *   scene → <id>_spin (T=c) → <id>_spin_offset (T=-c) → <id>_<motion> (T=p) → <id>_<motion>_offset (T=-p) → mesh terpilih
 *                                                     → mesh lain & hotspot
 * Dijalankan otomatis oleh `npm run models` (untuk heart/lungs), atau sendiri: npm run animations [-- heart]
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { getBounds } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { getMotionCurve } from '../src/features/anatomy/three/organMotion.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LUNG_LOBES = ['FMA7333', 'FMA7383', 'FMA7337', 'FMA7370', 'FMA7371'];

const ORGANS = {
  heart: {
    motion: 'beat',
    select: () => true,
    pivot: (b) => center(b.wall ?? b.all),
    hotspotsMove: true,
  },
  lungs: {
    motion: 'breath',
    select: (fma) => LUNG_LOBES.includes(fma) || fma === 'FMA7409',
    pivot: (b) => {
      const c = center(b.lobes);
      c[1] = b.lobes.max[1];
      return c;
    },
    hotspotsMove: false,
  },
};
const SPIN_SECONDS = 8;
const SAMPLES = 48;

const center = (b) => [0, 1, 2].map((i) => (b.min[i] + b.max[i]) / 2);
const union = (boxes) => boxes.reduce((a, b) => ({ min: a.min.map((v, i) => Math.min(v, b.min[i])), max: a.max.map((v, i) => Math.max(v, b.max[i])) }));
const neg = (v) => v.map((x) => -x);

await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const only = process.argv.slice(2);
for (const [id, cfg] of Object.entries(ORGANS)) {
  if (only.length && !only.includes(id)) continue;
  const file = path.join(root, 'public/models', `${id}.glb`);
  const doc = await io.read(file);
  const r = doc.getRoot();
  if (r.listAnimations().length) {
    console.log(`${id}.glb sudah berisi ${r.listAnimations().length} klip — dilewati`);
    continue;
  }
  const scene = r.getDefaultScene() ?? r.listScenes()[0];
  const top = scene.listChildren();
  const meshNodes = [];
  top.forEach((n) => n.traverse((c) => c.getMesh() && meshNodes.push(c)));
  const fma = (n) => n.getExtras()?.fma;
  const boxes = (list) => union(list.map((n) => getBounds(n)));
  const b = {
    all: boxes(meshNodes),
    wall: meshNodes.some((n) => fma(n) === 'FMA7274') ? boxes(meshNodes.filter((n) => fma(n) === 'FMA7274')) : null,
    lobes: meshNodes.some((n) => LUNG_LOBES.includes(fma(n))) ? boxes(meshNodes.filter((n) => LUNG_LOBES.includes(fma(n)))) : null,
  };
  const c = center(b.all);
  const p = cfg.pivot(b);

  // susun hierarki baru
  const spin = doc.createNode(`${id}_spin`).setTranslation(c);
  const spinOff = doc.createNode(`${id}_spin_offset`).setTranslation(neg(c));
  const motion = doc.createNode(`${id}_${cfg.motion}`).setTranslation(p);
  const motionOff = doc.createNode(`${id}_${cfg.motion}_offset`).setTranslation(neg(p));
  spin.addChild(spinOff);
  spinOff.addChild(motion);
  motion.addChild(motionOff);
  for (const n of top) {
    scene.removeChild(n);
    const isHotspot = /^hotspot[_:]/.test(n.getName());
    const moves = isHotspot ? cfg.hotspotsMove : (n.getMesh() ? cfg.select(fma(n)) : true);
    (moves ? motionOff : spinOff).addChild(n);
  }
  scene.addChild(spin);

  const buffer = r.listBuffers()[0];
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(new Float32Array(arr)).setBuffer(buffer);

  // klip 1: detak / napas (skala), kurva sama dengan 3D Explorer
  const curve = getMotionCurve(id);
  const times = [], scales = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const t = (i / SAMPLES) * curve.period;
    times.push(t);
    scales.push(...curve.at(i === SAMPLES ? 0 : i / SAMPLES).scale);
  }
  const s1 = doc.createAnimationSampler().setInput(acc('SCALAR', times)).setOutput(acc('VEC3', scales)).setInterpolation('LINEAR');
  doc.createAnimation(cfg.motion)
    .addSampler(s1)
    .addChannel(doc.createAnimationChannel().setTargetNode(motion).setTargetPath('scale').setSampler(s1))
    .setExtras({ label: curve.title, tempo: curve.tempo, period: curve.period });

  // klip 2: putar 360° (quaternion di sumbu Y, 16 langkah agar interpolasi tidak ambigu)
  const rt = [], rq = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    rt.push((i / 16) * SPIN_SECONDS);
    rq.push(0, Math.sin(a / 2), 0, Math.cos(a / 2));
  }
  const s2 = doc.createAnimationSampler().setInput(acc('SCALAR', rt)).setOutput(acc('VEC4', rq)).setInterpolation('LINEAR');
  doc.createAnimation('spin')
    .addSampler(s2)
    .addChannel(doc.createAnimationChannel().setTargetNode(spin).setTargetPath('rotation').setSampler(s2))
    .setExtras({ label: 'Putar 360°', period: SPIN_SECONDS });

  await io.write(file, doc);
  console.log(`${id}.glb: + klip "${cfg.motion}" (${curve.period}s) dan "spin" (${SPIN_SECONDS}s)`);
}
