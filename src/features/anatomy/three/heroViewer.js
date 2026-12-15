/**
 * Viewer 3D ringan untuk hero di halaman Home.
 * - Dimuat secara dinamis (import()) setelah halaman tampil, jadi Three.js tidak memperlambat render awal.
 * - Seret horizontal untuk memutar model; gulir vertikal di HP tetap menggulir halaman (touch-action: pan-y).
 * - Rotasi otomatis pelan (nonaktif bila pengguna memilih "reduce motion").
 * - Berhenti merender saat tidak terlihat di layar atau tab disembunyikan.
 */
import * as THREE from 'three';
import { loadOrganModel, disposeObject } from './loadOrganModel.js';

export function createHeroViewer(container, { onStateChange } = {}) {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.35, 5.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight('#e0f2fe', '#0b1733', 1.3));
  const key = new THREE.DirectionalLight('#ffffff', 2.3);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#22d3ee', 2.4);
  rim.position.set(-4, 2, -4);
  scene.add(rim);
  const fill = new THREE.PointLight('#2dd4bf', 5, 12);
  fill.position.set(-2, -2, 3);
  scene.add(fill);

  const pivot = new THREE.Group();
  scene.add(pivot);

  // --- interaksi seret ---
  let yaw = -0.35;
  let pitch = 0;
  let velocity = 0;
  let dragging = null;
  let lastInteraction = 0;
  const onDown = (e) => {
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, decided: e.pointerType !== 'touch' };
    canvas.style.cursor = 'grabbing';
  };
  const onMove = (e) => {
    if (!dragging || dragging.id !== e.pointerId) return;
    const dx = e.clientX - dragging.x;
    const dy = e.clientY - dragging.y;
    if (!dragging.decided) {
      // di layar sentuh: hanya ambil alih bila gerakan dominan horizontal
      if (Math.abs(e.clientX - dragging.startX) > 8) dragging.decided = true;
      else return;
    }
    canvas.setPointerCapture?.(e.pointerId);
    yaw += dx * 0.01;
    velocity = dx * 0.01;
    if (e.pointerType !== 'touch') pitch = THREE.MathUtils.clamp(pitch + dy * 0.006, -0.5, 0.5);
    dragging.x = e.clientX;
    dragging.y = e.clientY;
    lastInteraction = performance.now();
  };
  const onUp = (e) => {
    if (dragging?.id === e.pointerId) dragging = null;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  // --- ukuran & visibilitas ---
  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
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
    if (!visible || document.visibilityState === 'hidden') return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!dragging) {
      velocity *= 0.92;
      yaw += velocity;
      if (!reduceMotion && now - lastInteraction > 1500) yaw += dt * 0.35;
      pitch *= 0.96;
    }
    pivot.rotation.set(pitch, yaw, 0);
    if (current) current.position.y = reduceMotion ? 0 : Math.sin(now / 1400) * 0.04;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (!raf && !disposed) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  // --- model ---
  const cache = new Map();
  let current = null;
  let token = 0;
  let disposed = false;

  async function setOrgan(organ) {
    const my = ++token;
    onStateChange?.('loading');
    try {
      let entry = cache.get(organ.id);
      if (!entry) {
        entry = await loadOrganModel(organ);
        cache.set(organ.id, entry);
      }
      if (disposed || my !== token) return;
      if (entry.source !== 'glb') throw new Error('model belum tersedia');
      if (current) pivot.remove(current);
      current = entry.object;
      pivot.add(current);
      start();
      onStateChange?.('ready');
    } catch (err) {
      if (my === token) onStateChange?.('error', err);
    }
  }

  return {
    setOrgan,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      cache.forEach((e) => disposeObject(e.object));
      renderer.dispose();
      canvas.remove();
    },
  };
}
