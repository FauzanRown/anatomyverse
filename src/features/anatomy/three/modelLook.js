import * as THREE from 'three';

/**
 * Pengatur tampilan model organ: sorot bagian, mode transparan (X-ray), dan potongan (clipping).
 * Dipakai bersama oleh viewer 3D dan AR.
 *
 * Model GLB dari scripts/build-models.mjs menyimpan di userData setiap mesh:
 *   - fma   : id bagian BodyParts3D
 *   - layer : 'shell' (permukaan luar) | 'inner' (struktur dalam, mis. katup jantung)
 * dan di node hotspot_<id>: userData.parts = daftar fma yang membentuk bagian tersebut.
 */

const HIGHLIGHT = new THREE.Color('#22d3ee');
const XRAY_OPACITY = 0.18;
const DIM_OPACITY = 0.1;
/** Kecerahan bagian lain saat ada sorotan tanpa mode transparan (tetap padat, hanya digelapkan). */
const DIM_SHADE = 0.28;

/** Menyiapkan model: menyalin material per mesh agar bisa diubah sendiri-sendiri. */
export function prepareModel(root) {
  const entries = [];
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material || obj.material.wireframe) return;
    const material = obj.material.clone();
    obj.material = material;
    const data = obj.userData || {};
    entries.push({
      mesh: obj,
      fma: data.fma ?? null,
      layer: data.layer ?? 'shell',
      base: {
        opacity: material.opacity,
        color: material.color ? material.color.clone() : null,
        transparent: material.transparent,
        side: material.side,
        emissive: material.emissive ? material.emissive.clone() : null,
        emissiveIntensity: material.emissiveIntensity ?? 1,
      },
    });
  });
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);
  return {
    entries,
    bounds,
    hasInner: entries.some((e) => e.layer === 'inner'),
    hasParts: entries.some((e) => e.fma),
  };
}

/** Membaca daftar bagian (fma) untuk setiap hotspot dari node hotspot_<id>. */
export function readHotspotParts(root) {
  const parts = {};
  root.traverse((node) => {
    const name = node.userData?.name || node.name || '';
    const match = name.match(/^hotspot[_:](.+)$/);
    if (match && Array.isArray(node.userData?.parts)) parts[match[1]] = node.userData.parts;
  });
  return parts;
}

/**
 * Membuat bidang potong.
 * @param {'z'|'x'|'y'} axis  z = depan→belakang, x = samping, y = atas→bawah
 * @param {number} amount    0 = tidak terpotong, 1 = hampir seluruhnya terpotong
 */
export function makeCutPlane(look, axis, amount) {
  const { min, max } = look.bounds;
  const k = { x: 0, y: 1, z: 2 }[axis];
  const lo = min.getComponent(k);
  const hi = max.getComponent(k);
  // bagian dengan koordinat > c dibuang (sisi yang menghadap kamera/kanan/atas)
  const c = hi - (hi - lo) * THREE.MathUtils.clamp(amount, 0, 0.98);
  const normal = new THREE.Vector3();
  normal.setComponent(k, -1);
  return new THREE.Plane(normal, c);
}

/**
 * Menerapkan tampilan.
 * @param {object} look  hasil prepareModel
 * @param {object} opts
 * @param {string[]|null} opts.highlight  fma yang disorot (bagian lain dipudarkan)
 * @param {boolean} opts.xray             permukaan luar dibuat transparan
 * @param {THREE.Plane|null} opts.clip    bidang potong
 */
export function applyLook(look, { highlight = null, xray = false, clip = null } = {}) {
  if (!look) return;
  const selected = highlight?.length ? new Set(highlight) : null;
  const selectedInner = Boolean(selected) && look.entries.some((e) => e.layer === 'inner' && selected.has(e.fma));
  for (const e of look.entries) {
    const m = e.mesh.material;
    const isSelected = selected?.has(e.fma) ?? false;
    let opacity = e.base.opacity;
    if (xray && e.layer === 'shell') opacity = Math.min(opacity, XRAY_OPACITY);
    // Sorotan: bagian lain dibuat tembus pandang hanya bila mode transparan aktif
    // (atau bila bagian yang disorot berada di dalam, mis. katup, sehingga tak terlihat tanpa itu).
    // Tanpa mode transparan bagian lain tetap padat dan hanya digelapkan.
    const seeThrough = xray || selectedInner;
    if (selected) opacity = isSelected ? 1 : seeThrough ? Math.min(opacity, DIM_OPACITY) : opacity;
    if (m.color && e.base.color) {
      m.color.copy(e.base.color);
      if (selected && !isSelected && !seeThrough) m.color.multiplyScalar(DIM_SHADE);
    }

    const transparent = opacity < 1 || e.base.transparent;
    const side = clip ? THREE.DoubleSide : e.base.side;
    const clippingPlanes = clip ? [clip] : null;
    const needsUpdate = m.transparent !== transparent || m.side !== side || Boolean(m.clippingPlanes) !== Boolean(clippingPlanes);

    m.opacity = opacity;
    m.transparent = transparent;
    m.depthWrite = opacity >= 1;
    m.side = side;
    m.clippingPlanes = clippingPlanes;
    if (m.emissive) {
      if (isSelected) {
        m.emissive.copy(HIGHLIGHT);
        m.emissiveIntensity = 0.35;
      } else {
        m.emissive.copy(e.base.emissive);
        m.emissiveIntensity = e.base.emissiveIntensity;
      }
    }
    // mesh transparan digambar setelah mesh padat agar struktur dalam tetap terlihat
    e.mesh.renderOrder = transparent ? 1 : 0;
    if (needsUpdate) m.needsUpdate = true;
  }
}

/** Mesh yang dianggap "padat" untuk uji keterhalangan hotspot. */
export function solidMeshes(look) {
  return look ? look.entries.filter((e) => e.mesh.material.opacity >= 0.99).map((e) => e.mesh) : [];
}
