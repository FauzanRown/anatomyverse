import * as THREE from 'three';
import { AR_CONFIG, assetUrl, MODEL_NORMALIZED_SIZE } from '../../config/assets.js';
import { getOrgan, MARKER_MAP } from '../../data/organs/index.js';
import { disposeObject, loadOrganModel } from '../anatomy/three/loadOrganModel.js';
import { applyLook, prepareModel, solidMeshes } from '../anatomy/three/modelLook.js';
import { getMotionCurve } from '../anatomy/three/organMotion.js';

/**
 * Membuat sesi WebAR MindAR + Three.js.
 * Semua marker di file targets.mind dilacak; setiap targetIndex dipetakan ke organ (MARKER_MAP).
 * Model organ dimuat secara malas saat marker-nya pertama kali terdeteksi.
 */
export async function startArSession({ container, onFound, onLost, onModelState, onLabels }) {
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
    const entry = { organ, anchor, holder, ar, spin: 0, state: 'idle', object: null, look: null, parts: {}, labels: [], solid: [], mixer: null, clips: [] };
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
          entry.look = prepareModel(res.object);
          entry.parts = res.hotspotParts ?? {};
          entry.labels = buildLabelAnchors(organ, res.object, holder);
          setupClips(entry, res);
          applyEntryLook(entry);
          entry.state = 'ready';
          onModelState?.(organ.id, {
            state: 'ready',
            source: res.source,
            error: res.error,
            clips: entry.clips.map(({ name, label, tempo }) => ({ name, label, tempo })),
          });
        });
      }
    };
    anchor.onTargetLost = () => onLost?.(organ.id);
    return entry;
  });

  /**
   * Klip animasi glTF yang tertanam di file GLB (scripts/add-animations.mjs), diputar dengan AnimationMixer.
   * Satu klip aktif per organ; anim.playing berlaku untuk organ yang sedang terlihat.
   */
  const anim = { playing: false, clip: {} }; // clip: { [organId]: name }
  function setupClips(entry, res) {
    if (!res.animations?.length || !res.clipsRoot) return;
    entry.mixer = new THREE.AnimationMixer(res.clipsRoot);
    entry.clips = res.animations.map((clip) => {
      const extras = clip.userData ?? {};
      const action = entry.mixer.clipAction(clip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      return { name: clip.name, label: extras.label || clip.name, tempo: extras.tempo || '', action, clip };
    });
    activateClip(entry, anim.clip[entry.organ.id] ?? entry.clips[0].name);
  }
  function activateClip(entry, name) {
    const target = entry.clips.find((c) => c.name === name) ?? entry.clips[0];
    entry.clips.forEach((c) => {
      if (c !== target) c.action.stop();
    });
    target.action.reset().play();
    target.action.paused = !anim.playing;
    entry.mixer.update(0);
    anim.clip[entry.organ.id] = target.name;
  }

  const look = { xray: false, selected: null }; // selected: { organId, hotspotId }
  function applyEntryLook(entry) {
    if (!entry.look) return;
    const hsId = look.selected?.organId === entry.organ.id ? look.selected.hotspotId : null;
    const parts = hsId ? entry.parts[hsId] ?? [] : [];
    applyLook(entry.look, { highlight: parts.length ? parts : null, xray: look.xray });
    entry.solid = solidMeshes(entry.look);
  }

  let stopped = false;
  await mindar.start();

  // Sesuaikan ulang tampilan kamera bila ukuran layar berubah (bilah alamat browser HP muncul/hilang,
  // HP diputar) atau resolusi kamera berubah setelah mulai — MindAR hanya menghitung saat window resize.
  const refit = () => {
    if (!stopped && mindar.video?.videoWidth) mindar.resize();
  };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(refit) : null;
  ro?.observe(container);
  mindar.video?.addEventListener('resize', refit);
  const refitTimers = [300, 1000, 2500].map((ms) => setTimeout(refit, ms));

  // proyeksi label hotspot ke koordinat layar container
  const tmp = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const rayDir = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  let frame = 0;
  let lastLabelOrgan = null;
  const occluded = new Map();
  function updateLabels() {
    if (!onLabels) return;
    const active = entries.find((e) => e.state === 'ready' && e.anchor.group.visible && e.labels.length);
    if (!active) {
      if (lastLabelOrgan !== null) onLabels(null, []);
      lastLabelOrgan = null;
      return;
    }
    const canvas = renderer.domElement.getBoundingClientRect();
    const box = container.getBoundingClientRect();
    const checkOcclusion = frame % 8 === 0;
    camera.getWorldPosition(camPos);
    const list = active.labels.map(({ id, node }) => {
      node.getWorldPosition(tmp);
      const world = tmp.clone();
      if (checkOcclusion) {
        rayDir.copy(world).sub(camPos);
        const dist = rayDir.length();
        raycaster.set(camPos, rayDir.normalize());
        const hit = raycaster.intersectObjects(active.solid, false)[0];
        occluded.set(`${active.organ.id}:${id}`, Boolean(hit && hit.distance < dist * 0.97));
      }
      tmp.project(camera);
      return {
        id,
        x: canvas.left - box.left + ((tmp.x + 1) / 2) * canvas.width,
        y: canvas.top - box.top + ((1 - tmp.y) / 2) * canvas.height,
        visible: tmp.z < 1 && Math.abs(tmp.x) <= 1.05 && Math.abs(tmp.y) <= 1.05,
        occluded: occluded.get(`${active.organ.id}:${id}`) ?? false,
      };
    });
    lastLabelOrgan = active.organ.id;
    onLabels(active.organ.id, list);
  }

  const timer = new THREE.Timer();
  renderer.setAnimationLoop(() => {
    timer.update();
      const dt = timer.getDelta();
    entries.forEach((e) => {
      if (e.mixer && anim.playing) e.mixer.update(dt);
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
    frame += 1;
    updateLabels();
  });

  function stop() {
    if (stopped) return;
    stopped = true;
    ro?.disconnect();
    refitTimers.forEach(clearTimeout);
    mindar.video?.removeEventListener('resize', refit);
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
    /** Menyorot bagian organ milik hotspot (null untuk melepas sorotan). */
    selectHotspot: (organId, hotspotId) => {
      look.selected = hotspotId ? { organId, hotspotId } : null;
      entries.forEach(applyEntryLook);
    },
    /** Daftar bagian (fma) yang dimiliki hotspot; kosong bila bagian tidak dipisahkan di model. */
    hotspotParts: (organId, hotspotId) => entries.find((e) => e.organ.id === organId)?.parts[hotspotId] ?? [],
    setXray: (v) => {
      look.xray = v;
      entries.forEach(applyEntryLook);
    },
    /** Memilih klip animasi organ (mis. "beat" atau "spin"). */
    setAnimation: (organId, name) => {
      anim.clip[organId] = name;
      const e = entries.find((x) => x.organ.id === organId);
      if (e?.mixer) activateClip(e, name);
    },
    setAnimationPlaying: (v) => {
      anim.playing = v;
      entries.forEach((e) => e.clips.forEach((c) => {
        c.action.paused = !v;
      }));
    },
    /** Mengembalikan pose awal klip aktif (berhenti di frame pertama). */
    resetAnimation: (organId) => {
      const e = entries.find((x) => x.organ.id === organId);
      if (!e?.mixer) return;
      const c = e.clips.find((x) => x.name === anim.clip[organId]);
      c?.action.reset();
      if (c) c.action.paused = !anim.playing;
      e.mixer.update(0);
    },
    /** Status klip aktif: nama, progres 0–1, dan keterangan tahap (untuk detak/napas). */
    animationState: (organId) => {
      const e = entries.find((x) => x.organ.id === organId);
      const c = e?.clips.find((x) => x.name === anim.clip[organId]);
      if (!c) return null;
      const p = (c.action.time % c.clip.duration) / c.clip.duration;
      const curve = c.name === 'spin' ? null : getMotionCurve(organId);
      return {
        name: c.name,
        progress: p,
        phase: curve ? curve.at(p).phase : `Model berputar ${Math.round(p * 360)}° — amati sisi depan, samping, dan belakang`,
      };
    },
    resetTransform: () => {
      Object.assign(user, { scale: 1, rotationY: 0, tiltX: 0, autoRotate: false });
      entries.forEach((e) => {
        e.spin = 0;
      });
    },
  };
}

/**
 * Titik jangkar label: node hotspot_<id> di dalam GLB, atau (untuk placeholder)
 * objek kosong di posisi hotspot dari data organ, yang berada di ruang `holder`.
 */
function buildLabelAnchors(organ, object, holder) {
  const nodes = {};
  object.traverse((node) => {
    const name = node.userData?.name || node.name || '';
    const match = name.match(/^hotspot[_:](.+)$/);
    if (match) nodes[match[1]] = node;
  });
  return organ.hotspots.map((hs) => {
    let node = nodes[hs.id];
    if (!node) {
      node = new THREE.Object3D();
      node.position.set(...hs.position);
      holder.add(node);
    }
    return { id: hs.id, node };
  });
}

/** Meminta izin kamera terlebih dahulu agar error dapat dijelaskan dengan tepat. */
export async function preflightCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment' } });
  stream.getTracks().forEach((t) => t.stop());
}
