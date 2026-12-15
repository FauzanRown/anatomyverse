import * as THREE from 'three';
import { AR_CONFIG, assetUrl, MODEL_NORMALIZED_SIZE } from '../../config/assets.js';
import { getOrgan, MARKER_MAP } from '../../data/organs/index.js';
import { disposeObject, loadOrganModel } from '../anatomy/three/loadOrganModel.js';

/**
 * Membuat sesi WebAR MindAR + Three.js.
 * Semua marker di file targets.mind dilacak; setiap targetIndex dipetakan ke organ (MARKER_MAP).
 * Model organ dimuat secara malas saat marker-nya pertama kali terdeteksi.
 */
export async function startArSession({ container, onFound, onLost, onModelState }) {
  // MindAR (± beberapa MB termasuk TensorFlow.js) hanya diunduh saat AR benar-benar dimulai.
  const { MindARThree } = await import('mind-ar/dist/mindar-image-three.prod.js');

  const mindar = new MindARThree({
    container,
    imageTargetSrc: assetUrl(AR_CONFIG.targetsFile),
    maxTrack: AR_CONFIG.maxTrack,
    filterMinCF: AR_CONFIG.filterMinCF,
    filterBeta: AR_CONFIG.filterBeta,
    uiLoading: 'no',
    uiScanning: 'no',
    uiError: 'no',
  });

  const { renderer, scene, camera } = mindar;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.HemisphereLight('#ffffff', '#334155', 2));
  const dir = new THREE.DirectionalLight('#ffffff', 2);
  dir.position.set(0.5, 1, 1);
  scene.add(dir);

  const user = { scale: 1, rotationY: 0, tiltX: 0, autoRotate: false };
  const entries = MARKER_MAP.map((m) => {
    const organ = getOrgan(m.organId);
    const ar = organ.assets.ar;
    const anchor = mindar.addAnchor(m.targetIndex);
    const holder = new THREE.Group();
    anchor.group.add(holder);
    const entry = { organ, anchor, holder, ar, spin: 0, state: 'idle', object: null };
    anchor.onTargetFound = () => {
      onFound?.(organ.id);
      if (entry.state === 'idle') {
        entry.state = 'loading';
        onModelState?.(organ.id, { state: 'loading' });
        loadOrganModel(organ).then((res) => {
          if (entry.state === 'disposed') {
            disposeObject(res.object);
            return;
          }
          entry.object = res.object;
          holder.add(res.object);
          entry.state = 'ready';
          onModelState?.(organ.id, { state: 'ready', source: res.source, error: res.error });
        });
      }
    };
    anchor.onTargetLost = () => onLost?.(organ.id);
    return entry;
  });

  let stopped = false;
  await mindar.start();

  const timer = new THREE.Timer();
  renderer.setAnimationLoop(() => {
    timer.update();
      const dt = timer.getDelta();
    entries.forEach((e) => {
      if (user.autoRotate) e.spin += dt * 0.8;
      const base = e.ar.rotation ?? [0, 0, 0];
      // rotasi bawaan: model berdiri tegak di atas marker (sumbu Y model ↔ normal marker)
      e.holder.rotation.set(Math.PI / 2 + base[0] + user.tiltX, base[1] + user.rotationY + e.spin, base[2], 'XYZ');
      const s = (e.ar.scale ?? 0.4) * user.scale;
      e.holder.scale.setScalar(s);
      // angkat model setengah tingginya agar berdiri di atas permukaan marker (+ offset dari konfigurasi)
      const offset = e.ar.position ?? [0, 0, 0];
      e.holder.position.set(offset[0], offset[1], offset[2] + (MODEL_NORMALIZED_SIZE / 2) * s);
    });
    renderer.render(scene, camera);
  });

  function stop() {
    if (stopped) return;
    stopped = true;
    renderer.setAnimationLoop(null);
    try {
      mindar.stop();
    } catch {
      /* video belum sempat dimulai */
    }
    // pastikan seluruh track kamera benar-benar berhenti
    container.querySelectorAll('video').forEach((v) => {
      v.srcObject?.getTracks?.().forEach((t) => t.stop());
      v.srcObject = null;
      v.remove();
    });
    mindar.resize = () => {};
    entries.forEach((e) => {
      e.state = 'disposed';
      disposeObject(e.object);
    });
    renderer.dispose();
    renderer.forceContextLoss?.();
    renderer.domElement.remove();
    mindar.cssRenderer?.domElement?.remove();
  }

  return {
    stop,
    setScale: (s) => {
      user.scale = s;
    },
    setRotationY: (deg) => {
      user.rotationY = THREE.MathUtils.degToRad(deg);
    },
    setTilt: (deg) => {
      user.tiltX = THREE.MathUtils.degToRad(deg);
    },
    setAutoRotate: (v) => {
      user.autoRotate = v;
    },
    resetTransform: () => {
      Object.assign(user, { scale: 1, rotationY: 0, tiltX: 0, autoRotate: false });
      entries.forEach((e) => {
        e.spin = 0;
      });
    },
  };
}

/** Meminta izin kamera terlebih dahulu agar error dapat dijelaskan dengan tepat. */
export async function preflightCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment' } });
  stream.getTracks().forEach((t) => t.stop());
}
