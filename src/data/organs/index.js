import heart from './heart.js';
import lungs from './lungs.js';
import kidneys from './kidneys.js';
import liver from './liver.js';
import brain from './brain.js';
import stomach from './stomach.js';
import intestines from './intestines.js';
import pancreas from './pancreas.js';

/** Urutan di sini = urutan tampil di Explorer. */
export const ORGANS = [heart, lungs, kidneys, liver, brain, stomach, intestines, pancreas];

export const ORGAN_MAP = Object.fromEntries(ORGANS.map((o) => [o.id, o]));

export function getOrgan(id) {
  return ORGAN_MAP[id] ?? null;
}

/** Mapping marker AR → organ (dipakai AR Scanner). */
export const MARKER_MAP = ORGANS.filter((o) => o.assets?.ar)
  .map((o) => ({ organId: o.id, markerId: o.assets.ar.markerId, targetIndex: o.assets.ar.targetIndex }))
  .sort((a, b) => a.targetIndex - b.targetIndex);
