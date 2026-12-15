/**
 * Halaman bantu untuk scripts/render-thumbnails.mjs (tidak ikut build produksi).
 * Merender model GLB asli dari public/models dengan latar transparan.
 * Parameter URL: ?organ=<id>&w=800&h=600&yaw=<derajat>&pitch=<derajat>&fit=<0..1>
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { prepareBody } from '/src/features/anatomy/three/bodyLook.js';
import { applyCondition } from './conditions.js';

const q = new URLSearchParams(location.search);
const organ = q.get('organ');
const W = Number(q.get('w') || 800);
const H = Number(q.get('h') || 600);
const yaw = THREE.MathUtils.degToRad(Number(q.get('yaw') || 0));
const pitch = THREE.MathUtils.degToRad(Number(q.get('pitch') || 8));
const fit = Number(q.get('fit') || 0.86);
const cond = q.get('cond') === '1';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2);
renderer.setSize(W, H);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

scene.add(new THREE.HemisphereLight('#e0f2fe', '#0b1733', 0.7));
const key = new THREE.DirectionalLight('#fff7ed', 3.0);
key.position.set(4, 5, 4);
scene.add(key);
const rim = new THREE.DirectionalLight('#22d3ee', 4.5);
rim.position.set(-5, 2, -3);
scene.add(rim);
const rim2 = new THREE.DirectionalLight('#2dd4bf', 2.5);
rim2.position.set(4, -1, -3);
scene.add(rim2);

const camera = new THREE.PerspectiveCamera(30, W / H, 0.01, 100);

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
loader.load(
  `/models/${organ}.glb`,
  (gltf) => {
    const model = gltf.scene;
    if (organ === 'body') {
      const { skinMaterial } = prepareBody(model);
      skinMaterial.uniforms.uScan.value = 0;
    }
    model.traverse((o) => {
      if (organ === 'body') return;
      // struktur dalam (katup, duktus, dll.) tidak terlihat dari luar — sembunyikan agar tidak menembus permukaan
      if (o.isMesh && o.userData?.layer === 'inner') o.visible = false;
      if (o.isMesh && o.material) {
        o.material = o.material.clone();
        o.material.roughness = Math.min(o.material.roughness ?? 1, 0.55);
      }
    });
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    const pivot = new THREE.Group();
    pivot.add(model);
    pivot.rotation.y = yaw;
    scene.add(pivot);
    pivot.updateMatrixWorld(true);

    // bingkai: jarak kamera sehingga kotak model mengisi `fit` dari bidang gambar
    const dir = new THREE.Vector3(0, Math.sin(pitch), Math.cos(pitch));
    camera.position.copy(dir.clone().multiplyScalar(10));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld(true);
    const pts = [];
    const b = new THREE.Box3().setFromObject(pivot);
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new THREE.Vector3(x, y, z));
    // ilustrasi kondisi diterapkan SETELAH bingkai dihitung dari model sehat, supaya ukuran sebanding
    if (cond) applyCondition(model, organ);
    let lo = 0.01, hi = 100;
    for (let i = 0; i < 40; i++) {
      const d = (lo + hi) / 2;
      camera.position.copy(dir).multiplyScalar(d);
      camera.updateMatrixWorld(true);
      const inside = pts.every((p) => {
        const v = p.clone().project(camera);
        return Math.abs(v.x) <= fit && Math.abs(v.y) <= fit && v.z < 1;
      });
      if (inside) hi = d; else lo = d;
    }
    camera.position.copy(dir).multiplyScalar(hi);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    window.__done = true;
  },
  undefined,
  (err) => {
    window.__error = String(err?.message || err);
  },
);
