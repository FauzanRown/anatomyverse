/**
 * Viewer 3D ringan untuk hero di halaman Home: tubuh manusia utuh (kulit hologram)
 * dengan 8 organ di posisi aslinya.
 * - Dimuat secara dinamis (import()) setelah halaman tampil, jadi Three.js tidak memperlambat render awal.
 * - Seret horizontal untuk memutar; gulir vertikal di HP tetap menggulir halaman (touch-action: pan-y).
 * - Ketuk/klik organ untuk memilihnya (onPick); organ terpilih menyala, organ lain tembus pandang.
 * - Rotasi otomatis pelan (nonaktif bila pengguna memilih "reduce motion").
 * - Berhenti merender saat tidak terlihat di layar atau tab disembunyikan.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { assetUrl } from '../../../config/assets.js';
import { disposeObject } from './loadOrganModel.js';
import { BODY_MODEL_URL, highlightOrgan, prepareBody } from './bodyLook.js';

export function createHeroViewer(container, { onStateChange, onPick } = {}) {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight('#e0f2fe', '#0b1733', 1.6));
  const key = new THREE.DirectionalLight('#ffffff', 2.4);
  key.position.set(2, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#22d3ee', 2.0);
  rim.position.set(-3, 1, -3);
  scene.add(rim);

  const pivot = new THREE.Group();
  scene.add(pivot);

  // --- status model ---
  let body = null; // { root, organs, skinMaterial, height }
  let selected = null; // { id, accent }
  let hover = null;
  let disposed = false;

  // --- interaksi seret & pilih ---
  let yaw = 0.35;
  let pitch = 0;
  let velocity = 0;
  let dragging = null;
  let lastInteraction = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const pickAt = (clientX, clientY) => {
    if (!body) return null;
    const r = canvas.getBoundingClientRect();
    pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const meshes = [];
    body.organs.forEach((list) => meshes.push(...list));
    const hit = raycaster.intersectObjects(meshes, false)[0];
    return hit?.object.userData.organ ?? null;
  };

  const onDown = (e) => {
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false, decided: e.pointerType !== 'touch' };
    canvas.style.cursor = 'grabbing';
  };
  const onMove = (e) => {
    if (!dragging) {
      // hover (mouse saja): tandai organ di bawah kursor
      if (e.pointerType === 'mouse') {
        const id = pickAt(e.clientX, e.clientY);
        if (id !== hover) {
          hover = id;
          canvas.style.cursor = id ? 'pointer' : 'grab';
        }
      }
      return;
    }
    if (dragging.id !== e.pointerId) return;
    const dx = e.clientX - dragging.x;
    const dy = e.clientY - dragging.y;
    if (Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY) > 6) dragging.moved = true;
    if (!dragging.decided) {
      // di layar sentuh: hanya ambil alih bila gerakan dominan horizontal
      if (Math.abs(e.clientX - dragging.startX) > 8) dragging.decided = true;
      else return;
    }
    canvas.setPointerCapture?.(e.pointerId);
    yaw += dx * 0.01;
    velocity = dx * 0.01;
    if (e.pointerType !== 'touch') pitch = THREE.MathUtils.clamp(pitch + dy * 0.004, -0.3, 0.3);
    dragging.x = e.clientX;
    dragging.y = e.clientY;
    lastInteraction = performance.now();
  };
  const onUp = (e) => {
    if (dragging?.id !== e.pointerId) return;
    const wasClick = !dragging.moved;
    dragging = null;
    canvas.style.cursor = hover ? 'pointer' : 'grab';
    if (wasClick && e.target === canvas) {
      const id = pickAt(e.clientX, e.clientY);
      if (id) {
        lastInteraction = performance.now();
        onPick?.(id);
      }
    }
  };
  const onLeave = () => {
    hover = null;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  // --- ukuran & kamera ---
  const frameCamera = () => {
    if (!body) return;
    // jarak kamera supaya seluruh tinggi tubuh (plus sedikit ruang) masuk bingkai
    const h = body.height * 1.08;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    let dist = h / 2 / Math.tan(vFov / 2);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    dist = Math.max(dist, (body.width * 1.3) / 2 / Math.tan(hFov / 2));
    camera.position.set(0, body.height * 0.04, dist);
    camera.lookAt(0, 0, 0);
  };
  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    frameCamera();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  io.observe(container);
  const onVisibility = () => document.visibilityState === 'visible' && start();
  document.addEventListener('visibilitychange', onVisibility);

  // --- loop render ---
  let raf = 0;
  let last = performance.now();
  function frame(now) {
    raf = 0;
    if (!visible || document.visibilityState === 'hidden' || disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!dragging) {
      velocity *= 0.92;
      yaw += velocity;
      if (!reduceMotion && now - lastInteraction > 2500) yaw += dt * 0.3;
      pitch *= 0.96;
    }
    pivot.rotation.set(pitch, yaw, 0);
    if (body) {
      body.skinMaterial.uniforms.uTime.value = reduceMotion ? 0 : now / 1000;
      body.skinMaterial.uniforms.uScan.value = reduceMotion ? 0 : 1;
      const glow = reduceMotion ? 0.6 : 0.5 + 0.5 * Math.sin(now / 380);
      highlightOrgan(body.organs, selected?.id, selected?.accent, glow, hover);
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (!raf && !disposed) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  // --- memuat model tubuh ---
  onStateChange?.('loading');
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load(
    assetUrl(BODY_MODEL_URL),
    (gltf) => {
      if (disposed) {
        disposeObject(gltf.scene);
        return;
      }
      const root = gltf.scene;
      const prepared = prepareBody(root);
      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      root.position.sub(center);
      pivot.add(root);
      body = { root, ...prepared, height: size.y, width: Math.max(size.x, size.z) };
      frameCamera();
      start();
      onStateChange?.('ready');
    },
    undefined,
    (err) => !disposed && onStateChange?.('error', err),
  );

  return {
    /** Pilih organ yang disorot (organ dari data, atau null). */
    select(organ) {
      selected = organ ? { id: organ.id, accent: organ.accent } : null;
      lastInteraction = performance.now();
      start();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (body) {
        disposeObject(body.root);
        body.skinMaterial.dispose();
      }
      renderer.dispose();
      canvas.remove();
    },
  };
}
