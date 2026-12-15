import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { assetUrl, MODEL_NORMALIZED_SIZE } from '../../../config/assets.js';
import { checkAsset } from '../../../services/assetService.js';
import { buildPlaceholder } from './placeholderModels.js';

let loader = null;
function getLoader() {
  if (!loader) {
    loader = new GLTFLoader();
    // Dukungan model terkompresi Draco (decoder dibundel otomatis oleh Three.js r0.18x).
    loader.setDRACOLoader(new DRACOLoader());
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
      return { object: root, source: 'glb', animations: gltf.animations || [], clipsRoot: scene };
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
