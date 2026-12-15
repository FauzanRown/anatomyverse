import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { assetUrl, MODEL_NORMALIZED_SIZE } from '../../../config/assets.js';
import { checkAsset } from '../../../services/assetService.js';
import { buildPlaceholder } from './placeholderModels.js';
import { readHotspotParts } from './modelLook.js';

let loader = null;
function getLoader() {
  if (!loader) {
    loader = new GLTFLoader();
    // Dukungan model terkompresi Draco (decoder dibundel otomatis oleh Three.js r0.18x).
    loader.setDRACOLoader(new DRACOLoader());
    // Model hasil scripts/build-models.mjs memakai kompresi EXT_meshopt_compression.
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
  return loader;
}

/** Memusatkan model di origin dan menskalakan dimensi terbesarnya ke MODEL_NORMALIZED_SIZE. */
export function normalizeObject(object, size = MODEL_NORMALIZED_SIZE) {
  const box = new THREE.Box3().setFromObject(object);
  const dims = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const max = Math.max(dims.x, dims.y, dims.z) || 1;
  const wrapper = new THREE.Group();
  object.position.sub(center);
  wrapper.add(object);
  wrapper.scale.setScalar(size / max);
  return wrapper;
}

/**
 * Membaca node kosong bernama "hotspot_<id>" di dalam GLB dan mengembalikan posisinya
 * dalam ruang induk `root` (setelah normalisasi). Dengan begitu hotspot selalu menempel
 * pada model, apa pun ukuran/posisi aslinya. Hotspot tanpa node memakai posisi di data organ.
 */
export function readHotspotNodes(root) {
  const positions = {};
  const parent = root.parent;
  root.removeFromParent();
  root.updateMatrixWorld(true);
  root.traverse((node) => {
    // GLTFLoader membuang karakter ":" dari node.name; nama asli tersimpan di userData.name
    const name = node.userData?.name || node.name || '';
    const match = name.match(/^hotspot[_:](.+)$/);
    if (match) positions[match[1]] = node.getWorldPosition(new THREE.Vector3()).toArray();
  });
  if (parent) parent.add(root);
  return positions;
}

/**
 * Memuat model organ.
 * @returns {Promise<{object: THREE.Object3D, source: 'glb'|'placeholder', animations: THREE.AnimationClip[], error?: string}>}
 */
export async function loadOrganModel(organ, { onProgress } = {}) {
  const cfg = organ.assets.model;
  const url = assetUrl(cfg.src);
  const exists = await checkAsset(url);

  if (exists) {
    try {
      const gltf = await getLoader().loadAsync(url, (e) => {
        if (onProgress && e.total) onProgress(e.loaded / e.total);
      });
      const scene = gltf.scene;
      if (cfg.rotation) scene.rotation.set(...cfg.rotation);
      const root = normalizeObject(scene);
      root.scale.multiplyScalar(cfg.scale ?? 1);
      return { object: root, source: 'glb', animations: gltf.animations || [], clipsRoot: scene, hotspotPositions: readHotspotNodes(root), hotspotParts: readHotspotParts(root) };
    } catch (err) {
      return {
        object: buildPlaceholder(organ),
        source: 'placeholder',
        animations: [],
        error: `File ${cfg.src} ditemukan tetapi gagal dimuat (${err?.message || 'format tidak valid'}). Menampilkan placeholder skematis.`,
      };
    }
  }

  return { object: buildPlaceholder(organ), source: 'placeholder', animations: [] };
}

/** Membebaskan memori GPU dari sebuah objek 3D. */
export function disposeObject(root) {
  root?.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    const mats = Array.isArray(child.material) ? child.material : child.material ? [child.material] : [];
    mats.forEach((m) => {
      Object.values(m).forEach((v) => v && v.isTexture && v.dispose());
      m.dispose();
    });
  });
}
