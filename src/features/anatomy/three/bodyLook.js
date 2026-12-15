/**
 * Tampilan "hologram" untuk model tubuh utuh (public/models/body.glb):
 * kulit tembus pandang bercahaya di tepi (efek fresnel) + garis pindai,
 * organ di dalamnya dengan warna atlas. Dipakai oleh hero Home dan skrip thumbnail.
 */
import * as THREE from 'three';

export const BODY_MODEL_URL = 'models/body.glb';

/** Material kulit: tepi bercahaya cyan, bagian tengah hampir transparan. */
export function createSkinMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color('#38d9f5') },
      uTime: { value: 0 },
      uMinY: { value: -1 },
      uMaxY: { value: 1 },
      uScan: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      varying float vY;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vY = wp.y;
        vec4 mv = viewMatrix * wp;
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uMinY;
      uniform float uMaxY;
      uniform float uScan;
      varying vec3 vN;
      varying vec3 vV;
      varying float vY;
      void main() {
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float rim = pow(f, 2.4);
        float t = fract(uTime * 0.12);
        float scanY = mix(uMaxY + 0.1, uMinY - 0.1, t);
        float band = exp(-pow((vY - scanY) * 45.0, 2.0)) * uScan;
        float lines = 0.5 + 0.5 * sin(vY * 220.0);
        float a = 0.025 + rim * 0.55 + band * 0.12 + lines * 0.012;
        gl_FragColor = vec4(uColor * (0.25 + rim * 1.1 + band * 0.6), a);
      }
    `,
  });
}

/**
 * Menyiapkan model tubuh: mengganti material kulit, mengelompokkan mesh organ.
 * @returns {{ skin: THREE.Mesh[], organs: Map<string, THREE.Mesh[]>, skinMaterial: THREE.ShaderMaterial }}
 */
export function prepareBody(root) {
  const skinMaterial = createSkinMaterial();
  const skin = [];
  const organs = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData?.layer === 'skin') {
      o.material = skinMaterial;
      o.renderOrder = 10;
      skin.push(o);
      return;
    }
    let organ = null;
    for (let p = o; p && !organ; p = p.parent) organ = p.userData?.organ ?? null;
    if (!organ) return;
    o.material = o.material.clone();
    o.material.roughness = 0.5;
    o.userData.organ = organ;
    o.userData.baseColor = o.material.color.clone();
    if (!organs.has(organ)) organs.set(organ, []);
    organs.get(organ).push(o);
  });
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  skinMaterial.uniforms.uMinY.value = box.min.y;
  skinMaterial.uniforms.uMaxY.value = box.max.y;
  return { skin, organs, skinMaterial };
}

/**
 * Menyorot satu organ: organ terpilih padat & bercahaya, organ lain tembus pandang
 * supaya organ terpilih tetap terlihat (misalnya jantung di antara paru-paru).
 * @param {number} glow 0..1 kekuatan cahaya (untuk efek denyut)
 */
export function highlightOrgan(organs, selectedId, accent, glow = 0.6, hoverId = null) {
  const accentColor = new THREE.Color(accent || '#22d3ee');
  organs.forEach((meshes, id) => {
    const selected = id === selectedId;
    const hovered = id === hoverId && !selected;
    for (const m of meshes) {
      const mat = m.material;
      const dim = selectedId && !selected;
      if (mat.transparent !== dim) mat.needsUpdate = true;
      mat.transparent = dim;
      mat.opacity = dim ? (hovered ? 0.6 : 0.32) : 1;
      mat.depthWrite = !dim;
      m.renderOrder = dim ? 5 : 0;
      mat.color.copy(m.userData.baseColor);
      if (selected) {
        mat.emissive.copy(accentColor);
        mat.emissiveIntensity = 0.25 + glow * 0.55;
      } else if (hovered) {
        mat.emissive.set('#22d3ee');
        mat.emissiveIntensity = 0.35;
      } else {
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
      }
    }
  });
}
