import * as THREE from 'three';

/**
 * Animasi ilustratif pada model 3D asli (GLB BodyParts3D).
 *
 * PENTING: ini ilustrasi gerak yang disederhanakan (skala mesh di sekitar titik pivot),
 * BUKAN simulasi fisiologis. Model BodyParts3D tidak memisahkan ruang-ruang jantung,
 * sehingga yang ditampilkan hanyalah perubahan ukuran keseluruhan secara ritmis.
 */

const LUNG_LOBES = ['FMA7333', 'FMA7383', 'FMA7337', 'FMA7370', 'FMA7371'];
const LUNG_AIRWAY_INNER = ['FMA7409'];

const smooth = (x) => x * x * (3 - 2 * x);
const bump = (x) => Math.sin(Math.PI * THREE.MathUtils.clamp(x, 0, 1));

const DEFINITIONS = {
  heart: {
    title: 'Detak jantung',
    period: 1.2, // detik per siklus (±50 detak/menit, sedikit lebih lambat dari normal agar mudah diamati)
    tempo: '±50 detak/menit, diperlambat',
    select: () => true, // seluruh model ikut berdenyut
    pivot: (bounds) => bounds.wall?.getCenter(new THREE.Vector3()) ?? bounds.all.getCenter(new THREE.Vector3()),
    /** @returns {{ scale: [number, number, number], phase: string }} */
    at(p) {
      let v;
      let phase;
      if (p < 0.12) {
        v = 0.18 * bump(p / 0.12);
        phase = 'Sistol atrium — atrium berkontraksi, mendorong darah ke ventrikel';
      } else if (p < 0.6) {
        v = bump((p - 0.12) / 0.48);
        phase = 'Sistol ventrikel — ventrikel berkontraksi, darah dipompa ke aorta & trunkus pulmonalis';
      } else {
        v = 0;
        phase = 'Diastol — otot jantung relaksasi, ruang-ruang jantung terisi darah';
      }
      // kontraksi: jantung sedikit mengecil, apeks bergerak ke atas
      return { scale: [1 - 0.035 * v, 1 - 0.05 * v, 1 - 0.035 * v], phase };
    },
  },
  lungs: {
    title: 'Pernapasan',
    period: 5, // ±12 napas/menit
    tempo: '±12 napas/menit',
    select: (fma) => LUNG_LOBES.includes(fma) || LUNG_AIRWAY_INNER.includes(fma),
    // pivot di puncak paru: dasar paru bergerak turun seperti saat diafragma berkontraksi
    pivot: (bounds) => {
      const c = bounds.lobes.getCenter(new THREE.Vector3());
      c.y = bounds.lobes.max.y;
      return c;
    },
    at(p) {
      let v;
      let phase;
      if (p < 0.4) {
        v = smooth(p / 0.4);
        phase = 'Inspirasi — diafragma berkontraksi dan turun, rongga dada membesar, udara masuk';
      } else {
        v = 1 - smooth((p - 0.4) / 0.6);
        phase = 'Ekspirasi — diafragma relaksasi, paru mengecil secara elastis, udara keluar';
      }
      return { scale: [1 + 0.03 * v, 1 + 0.07 * v, 1 + 0.03 * v], phase };
    },
  },
};

/** Kurva gerak (periode & fungsi at(p)) untuk dipakai skrip yang menanam klip animasi ke GLB. */
export function getMotionCurve(organId) {
  const def = DEFINITIONS[organId];
  return def ? { title: def.title, tempo: def.tempo, period: def.period, at: def.at } : null;
}

export function hasOrganMotion(organId) {
  return Boolean(DEFINITIONS[organId]);
}

/**
 * Menyiapkan animasi untuk model yang sudah dimuat.
 * @returns {null | { title, tempo, update(t): string, reset() }}
 */
export function createOrganMotion(organId, root) {
  const def = DEFINITIONS[organId];
  if (!def) return null;

  const meshes = [];
  root.traverse((o) => {
    if (o.isMesh && o.userData?.fma) meshes.push(o);
  });
  if (!meshes.length) return null;

  // kotak pembatas dalam ruang induk mesh (node akar GLB)
  const local = (list) => {
    const box = new THREE.Box3();
    list.forEach((m) => {
      m.updateMatrix();
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix));
    });
    return box;
  };
  const bounds = {
    all: local(meshes),
    wall: meshes.some((m) => m.userData.fma === 'FMA7274') ? local(meshes.filter((m) => m.userData.fma === 'FMA7274')) : null,
    lobes: local(meshes.filter((m) => LUNG_LOBES.includes(m.userData.fma))),
  };
  const pivot = def.pivot(bounds);
  const animated = meshes
    .filter((m) => def.select(m.userData.fma))
    .map((m) => ({ mesh: m, position: m.position.clone(), scale: m.scale.clone() }));

  const apply = ([sx, sy, sz]) => {
    for (const a of animated) {
      a.mesh.scale.set(a.scale.x * sx, a.scale.y * sy, a.scale.z * sz);
      a.mesh.position.set(
        pivot.x + (a.position.x - pivot.x) * sx,
        pivot.y + (a.position.y - pivot.y) * sy,
        pivot.z + (a.position.z - pivot.z) * sz,
      );
    }
  };

  return {
    title: def.title,
    tempo: def.tempo,
    /** Memperbarui pose pada waktu t (detik) dan mengembalikan keterangan fase. */
    update(t) {
      const p = (t % def.period) / def.period;
      const { scale, phase } = def.at(p);
      apply(scale);
      return phase;
    },
    reset() {
      apply([1, 1, 1]);
    },
  };
}
