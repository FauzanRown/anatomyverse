import * as THREE from 'three';

/**
 * PLACEHOLDER SKEMATIS
 * ------------------------------------------------------------------
 * Bentuk-bentuk primitif sederhana yang HANYA menunjukkan tata letak umum
 * bagian organ agar hotspot dapat dieksplorasi sebelum model GLB tersedia.
 * Ini BUKAN model anatomi yang akurat dan selalu diberi label "placeholder" di UI.
 * Ruang koordinat ≈ kotak berukuran 2.4 unit, sama dengan model GLB ternormalisasi.
 */

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.45,
    metalness: 0.1,
    emissive: new THREE.Color(color).multiplyScalar(0.12),
    transparent: true,
    opacity: opts.opacity ?? 0.95,
  });
}

function ellipsoid(radius, scale, position, material, rotation) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), material);
  m.scale.set(...scale);
  m.position.set(...position);
  if (rotation) m.rotation.set(...rotation);
  return m;
}

function tube(points, radius, material, segments = 96) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 20, false), material);
  // tutup ujung tabung dengan bola kecil agar rapi
  [curve.getPoint(0), curve.getPoint(1)].forEach((p) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 16), material);
    cap.position.copy(p);
    m.add(cap);
  });
  return m;
}

function cylinder(r, h, position, material, rotation) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), material);
  m.position.set(...position);
  if (rotation) m.rotation.set(...rotation);
  return m;
}

const RED = '#e11d48';
const BLUE = '#3b82f6';

const builders = {
  heart(accent) {
    const g = new THREE.Group();
    const muscle = mat(accent);
    const body = ellipsoid(0.8, [1, 1.15, 0.85], [0.05, -0.15, 0], muscle, [0, 0, 0.45]);
    g.add(body);
    g.add(ellipsoid(0.42, [1, 1, 1], [-0.58, 0.28, 0.12], mat('#f43f5e')));
    g.add(ellipsoid(0.38, [1, 1, 1], [0.35, 0.45, -0.32], mat('#fb7185')));
    g.add(tube([[0.05, 0.35, -0.05], [0.05, 0.95, -0.05], [0.25, 1.25, -0.12], [0.55, 1.1, -0.28], [0.62, 0.55, -0.38]], 0.17, mat(RED)));
    g.add(tube([[-0.12, 0.35, 0.38], [0.02, 0.85, 0.36], [0.32, 1.02, 0.2]], 0.15, mat(BLUE)));
    g.add(cylinder(0.12, 0.85, [-0.62, 0.92, 0.08], mat('#60a5fa')));
    return g;
  },
  lungs(accent) {
    const g = new THREE.Group();
    const tissue = mat(accent, { opacity: 0.9 });
    g.add(ellipsoid(0.7, [0.75, 1.4, 0.8], [-0.66, -0.15, 0], tissue));
    g.add(ellipsoid(0.7, [0.7, 1.35, 0.8], [0.7, -0.2, 0], tissue));
    const airway = mat('#e2e8f0');
    g.add(cylinder(0.12, 0.95, [0, 1.12, 0], airway));
    g.add(tube([[0, 0.66, 0], [-0.25, 0.45, 0.05], [-0.48, 0.2, 0.05]], 0.08, airway));
    g.add(tube([[0, 0.66, 0], [0.25, 0.42, 0.05], [0.5, 0.15, 0.05]], 0.08, airway));
    return g;
  },
  kidneys(accent) {
    const g = new THREE.Group();
    const k = mat(accent);
    g.add(ellipsoid(0.5, [0.6, 1.0, 0.45], [-0.72, -0.1, 0], k, [0, 0, -0.15]));
    g.add(ellipsoid(0.5, [0.6, 1.0, 0.45], [0.72, 0.05, 0], k, [0, 0, 0.15]));
    const ureter = mat('#fde68a');
    g.add(tube([[-0.46, -0.22, 0.05], [-0.38, -0.7, 0.05], [-0.28, -1.32, 0]], 0.05, ureter));
    g.add(tube([[0.46, -0.08, 0.05], [0.38, -0.7, 0.05], [0.28, -1.32, 0]], 0.05, ureter));
    g.add(cylinder(0.1, 2.6, [0.08, 0, -0.22], mat(RED)));
    g.add(cylinder(0.11, 2.6, [-0.15, 0, -0.12], mat(BLUE)));
    g.add(tube([[0.08, 0.05, -0.22], [-0.25, 0.0, -0.1], [-0.48, -0.08, 0]], 0.045, mat(RED)));
    g.add(tube([[0.08, 0.05, -0.22], [0.3, 0.05, -0.1], [0.48, 0.05, 0]], 0.045, mat(RED)));
    return g;
  },
  liver(accent) {
    const g = new THREE.Group();
    const tissue = mat(accent);
    g.add(ellipsoid(0.85, [1, 0.9, 0.85], [-0.45, 0, 0], tissue));
    g.add(ellipsoid(0.6, [1.3, 0.6, 0.7], [0.55, 0.15, 0], tissue));
    g.add(ellipsoid(0.22, [0.7, 1.2, 0.7], [-0.2, -0.65, 0.36], mat('#22c55e')));
    g.add(tube([[-0.05, -0.35, -0.3], [-0.05, -0.8, -0.35], [0.0, -1.2, -0.3]], 0.09, mat('#818cf8')));
    return g;
  },
  brain(accent) {
    const g = new THREE.Group();
    const cortex = mat(accent);
    g.add(ellipsoid(1, [1.2, 0.85, 0.45], [0, 0.2, 0.47], cortex));
    g.add(ellipsoid(1, [1.2, 0.85, 0.45], [0, 0.2, -0.47], cortex));
    g.add(ellipsoid(0.45, [1, 0.6, 1.3], [-0.85, -0.55, 0], mat('#e879f9')));
    g.add(cylinder(0.17, 0.85, [-0.35, -0.85, 0], mat('#c084fc'), [0, 0, -0.25]));
    return g;
  },
  stomach(accent) {
    const g = new THREE.Group();
    const wall = mat(accent);
    g.add(tube([[0, 1.32, 0], [0.02, 1.0, 0], [0.08, 0.72, 0]], 0.12, mat('#fdba74')));
    g.add(tube([[0.08, 0.7, 0], [0.55, 0.85, 0], [0.8, 0.3, 0], [0.55, -0.42, 0], [0, -0.66, 0], [-0.6, -0.46, 0]], 0.32, wall, 128));
    g.add(ellipsoid(0.48, [1, 1.1, 0.75], [0.6, 0.38, 0], wall));
    g.add(tube([[-0.6, -0.46, 0], [-0.85, -0.6, 0], [-0.95, -0.95, 0]], 0.14, mat('#fca5a5')));
    return g;
  },
  intestines(accent) {
    const g = new THREE.Group();
    g.add(tube([[-0.85, -0.8, 0], [-0.92, 0.0, 0], [-0.9, 0.62, 0], [-0.72, 0.86, 0], [0, 0.88, 0], [0.72, 0.86, 0], [0.92, 0.62, 0], [0.92, -0.6, 0], [0.62, -0.95, 0.1], [0.2, -0.9, 0.1], [0.05, -1.32, 0]], 0.17, mat('#f9a8d4'), 200));
    const pts = [];
    for (let row = 0; row < 7; row += 1) {
      const y = 0.55 - row * 0.19;
      const dir = row % 2 === 0 ? 1 : -1;
      pts.push([-0.55 * dir, y, 0.15 + (row % 3) * 0.04]);
      pts.push([0.55 * dir, y - 0.06, 0.2 - (row % 2) * 0.05]);
    }
    pts.push([-0.7, -0.78, 0.05]);
    g.add(tube(pts, 0.1, mat(accent), 400));
    g.add(tube([[-0.85, -0.95, 0], [-0.82, -1.12, 0.05], [-0.75, -1.22, 0.08]], 0.05, mat('#fbcfe8')));
    return g;
  },
  pancreas(accent) {
    const g = new THREE.Group();
    const gland = mat(accent);
    g.add(ellipsoid(0.38, [1, 1, 0.8], [-0.85, -0.25, 0], gland));
    g.add(tube([[-0.85, -0.2, 0], [-0.4, 0.0, 0], [0.3, 0.15, 0], [1.0, 0.35, 0]], 0.2, gland));
    g.add(tube([[-0.55, 0.38, 0.05], [-1.25, 0.32, 0], [-1.42, -0.3, 0], [-1.15, -0.82, 0], [-0.4, -0.78, 0.05]], 0.15, mat('#fda4af')));
    return g;
  },
};

/** Membangun placeholder skematis untuk organ tertentu. */
export function buildPlaceholder(organ) {
  const builder = builders[organ.id];
  const group = builder ? builder(organ.accent) : new THREE.Group();
  if (!builder) group.add(ellipsoid(0.9, [1, 1, 1], [0, 0, 0], mat(organ.accent)));
  // kerangka wireframe halus untuk gaya "hologram"
  const wire = new THREE.MeshBasicMaterial({ color: '#67e8f9', wireframe: true, transparent: true, opacity: 0.06 });
  group.children.filter((c) => c.isMesh).forEach((child) => {
    {
      const w = new THREE.Mesh(child.geometry, wire);
      w.position.copy(child.position);
      w.rotation.copy(child.rotation);
      w.scale.copy(child.scale).multiplyScalar(1.004);
      group.add(w);
    }
  });
  group.userData.isPlaceholder = true;
  return group;
}
