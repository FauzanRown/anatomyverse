import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Crosshair, Eye, EyeOff, Info, Layers, Pause, Play, RefreshCw, RotateCcw, Rotate3d, Scissors, SkipBack, ZoomIn, ZoomOut } from 'lucide-react';
import { disposeObject, loadOrganModel } from './three/loadOrganModel.js';
import { applyLook, makeCutPlane, prepareModel, solidMeshes } from './three/modelLook.js';
import { createOrganMotion } from './three/organMotion.js';
import { hasWebGL } from '../../utils/device.js';
import { cn } from '../../utils/text.js';
import { Spinner } from '../../components/ui/States.jsx';
import Badge from '../../components/ui/Badge.jsx';

const CAMERA_START = new THREE.Vector3(0, 0.3, 5.2);
const CUT_AXES = [
  ['z', 'Depan'],
  ['x', 'Samping'],
  ['y', 'Atas'],
];

/**
 * Viewer 3D organ berbasis Three.js.
 * - Memuat GLB dari konfigurasi organ; bila belum ada, menampilkan placeholder skematis berlabel.
 * - Hotspot berupa tombol HTML yang diproyeksikan dari koordinat 3D (dapat diakses keyboard).
 * - Tambahkan ?debug=hotspots pada URL untuk menampilkan koordinat titik yang diklik (membantu menyusun hotspot).
 */
export default function OrganViewer({ organ, selectedHotspotId, onSelectHotspot, className }) {
  const mountRef = useRef(null);
  const ctxRef = useRef(null);
  const hotspotEls = useRef({});
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [source, setSource] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [clipCount, setClipCount] = useState(0);
  const [animPlaying, setAnimPlaying] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [debugPoint, setDebugPoint] = useState(null);
  const [xray, setXray] = useState(false);
  const [cut, setCut] = useState(false);
  const [cutAxis, setCutAxis] = useState('z');
  const [cutAmount, setCutAmount] = useState(0.5);
  const [hotspotParts, setHotspotParts] = useState({});
  const [hasInner, setHasInner] = useState(false);
  const [motionInfo, setMotionInfo] = useState(null); // { title, tempo } bila organ punya animasi ilustratif
  const [motionPlaying, setMotionPlaying] = useState(false);
  const phaseRef = useRef(null);
  const debug = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === 'hotspots';

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    if (!hasWebGL()) {
      setStatus('error');
      setLoadError('Browser atau perangkat ini tidak mendukung WebGL sehingga model 3D tidak dapat ditampilkan.');
      return undefined;
    }

    let disposed = false;
    setStatus('loading');
    setLoadError(null);
    setProgress(0);
    setClipCount(0);
    setAnimPlaying(false);
    setHotspotParts({});
    setHasInner(false);
    setMotionInfo(null);
    setMotionPlaying(false);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.localClippingEnabled = true; // untuk mode potongan
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.copy(CAMERA_START);

    scene.add(new THREE.HemisphereLight('#e0f2fe', '#0b1733', 1.4));
    const key = new THREE.DirectionalLight('#ffffff', 2.2);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#22d3ee', 1.6);
    rim.position.set(-4, 2, -4);
    scene.add(rim);
    const fill = new THREE.PointLight('#2dd4bf', 6, 12);
    fill.position.set(-2, -2, 3);
    scene.add(fill);

    // platform hologram
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 1.42, 96),
      new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -1.55;
    scene.add(ring);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.35, 64),
      new THREE.MeshBasicMaterial({ color: '#0e7490', transparent: true, opacity: 0.08, side: THREE.DoubleSide }),
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -1.56;
    scene.add(disc);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.2;
    controls.maxDistance = 10;
    controls.enablePan = true;
    controls.autoRotateSpeed = 1.2;
    controls.saveState();

    const ctx = { renderer, scene, camera, controls, model: null, mixer: null, actions: [], meshes: [], solid: [], look: null, clip: null, motion: null, motionPlaying: false, motionTime: 0, frame: 0, raf: 0 };
    ctxRef.current = ctx;

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    const timer = new THREE.Timer();
    const raycaster = new THREE.Raycaster();
    const tmp = new THREE.Vector3();
    const camDir = new THREE.Vector3();

    const updateHotspots = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      const checkOcclusion = ctx.frame % 8 === 0 && ctx.meshes.length > 0;
      const blockers = ctx.look ? ctx.solid : ctx.meshes;
      organ.hotspots.forEach((hs) => {
        const el = hotspotEls.current[hs.id];
        if (!el) return;
        tmp.set(...(ctx.hotspotPositions?.[hs.id] ?? hs.position));
        const world = tmp.clone();
        tmp.project(camera);
        const visible = tmp.z < 1 && Math.abs(tmp.x) <= 1.1 && Math.abs(tmp.y) <= 1.1;
        const x = ((tmp.x + 1) / 2) * w;
        const y = ((1 - tmp.y) / 2) * h;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        el.style.visibility = visible ? 'visible' : 'hidden';
        if (checkOcclusion) {
          camDir.copy(world).sub(camera.position);
          const dist = camDir.length();
          raycaster.set(camera.position, camDir.normalize());
          // abaikan permukaan yang sudah terpotong oleh bidang potong
          const hit = raycaster.intersectObjects(blockers, false).find((h) => !ctx.clip || ctx.clip.distanceToPoint(h.point) >= 0);
          const clipped = ctx.clip && ctx.clip.distanceToPoint(world) < 0;
          el.dataset.occluded = clipped || (hit && hit.distance < dist - 0.12) ? 'true' : 'false';
        }
      });
    };

    const loop = () => {
      ctx.raf = requestAnimationFrame(loop);
      timer.update();
      const dt = timer.getDelta();
      ctx.frame += 1;
      controls.update();
      if (ctx.mixer) ctx.mixer.update(dt);
      if (ctx.motion && ctx.motionPlaying) {
        ctx.motionTime += dt;
        const phase = ctx.motion.update(ctx.motionTime);
        if (phaseRef.current && phaseRef.current.textContent !== phase) phaseRef.current.textContent = phase;
      }
      ring.rotation.z += dt * 0.15;
      renderer.render(scene, camera);
      updateHotspots();
    };
    loop();

    loadOrganModel(organ, { onProgress: (p) => !disposed && setProgress(p) }).then((res) => {
      if (disposed) {
        disposeObject(res.object);
        return;
      }
      ctx.model = res.object;
      // GLB dapat menyertakan node "hotspot_<id>" yang menggantikan posisi hotspot di data organ
      ctx.hotspotPositions = res.hotspotPositions ?? null;
      scene.add(res.object);
      res.object.updateMatrixWorld(true);
      res.object.traverse((c) => {
        if (c.isMesh && !c.material?.wireframe) ctx.meshes.push(c);
      });
      ctx.look = prepareModel(res.object);
      ctx.solid = solidMeshes(ctx.look);
      setHotspotParts(res.hotspotParts ?? {});
      setHasInner(ctx.look.hasInner);
      // animasi ilustratif hanya untuk model asli (bukan placeholder)
      if (res.source === 'glb') {
        ctx.motion = createOrganMotion(organ.id, res.object);
        if (ctx.motion) setMotionInfo({ title: ctx.motion.title, tempo: ctx.motion.tempo });
      }
      if (res.animations.length) {
        ctx.mixer = new THREE.AnimationMixer(res.clipsRoot || res.object);
        ctx.actions = res.animations.map((clip) => ctx.mixer.clipAction(clip));
        setClipCount(res.animations.length);
      }
      setSource(res.source);
      setLoadError(res.error ?? null);
      setStatus('ready');
    });

    // klik pada model saat mode debug → tampilkan koordinat
    let down = null;
    const onDown = (e) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e) => {
      if (!debug || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(ctx.meshes, false)[0];
      if (hit) {
        const p = hit.point.toArray().map((v) => Number(v.toFixed(2)));
        setDebugPoint(p);
        // eslint-disable-next-line no-console
        console.info('[AnatomyVerse] koordinat hotspot:', JSON.stringify(p));
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    return () => {
      disposed = true;
      cancelAnimationFrame(ctx.raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      ctx.mixer?.stopAllAction();
      disposeObject(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      ctxRef.current = null;
    };
  }, [organ, reloadKey, debug]);

  useEffect(() => {
    if (ctxRef.current) ctxRef.current.controls.autoRotate = autoRotate;
  }, [autoRotate, status]);

  // sorot bagian hotspot terpilih, mode transparan, dan potongan
  const selectedParts = selectedHotspotId ? hotspotParts[selectedHotspotId] ?? [] : [];
  const partsKey = selectedParts.join(',');
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx?.look || status !== 'ready') return;
    ctx.clip = cut ? makeCutPlane(ctx.look, cutAxis, cutAmount) : null;
    applyLook(ctx.look, { highlight: partsKey ? partsKey.split(',') : null, xray, clip: ctx.clip });
    ctx.solid = solidMeshes(ctx.look);
    ctx.frame = 7; // perbarui status keterhalangan hotspot pada frame berikutnya
  }, [partsKey, xray, cut, cutAxis, cutAmount, status]);

  const resetCamera = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.controls.reset();
    setAutoRotate(false);
  }, []);

  const zoom = useCallback((factor) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { camera, controls } = ctx;
    const offset = camera.position.clone().sub(controls.target);
    const len = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(offset.setLength(len));
  }, []);

  const toggleAnimation = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx?.actions.length) return;
    setAnimPlaying((playing) => {
      ctx.actions.forEach((a) => {
        if (playing) a.paused = true;
        else {
          a.paused = false;
          a.play();
        }
      });
      return !playing;
    });
  }, []);

  const toggleMotion = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx?.motion) return;
    ctx.motionPlaying = !ctx.motionPlaying;
    setMotionPlaying(ctx.motionPlaying);
  }, []);

  const resetMotion = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx?.motion) return;
    ctx.motionPlaying = false;
    ctx.motionTime = 0;
    ctx.motion.reset();
    if (phaseRef.current) phaseRef.current.textContent = 'Tekan Putar untuk memulai animasi.';
    setMotionPlaying(false);
  }, []);

  const resetAnimation = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx?.actions.length) return;
    ctx.actions.forEach((a) => {
      a.reset();
      a.paused = true;
      a.play();
    });
    ctx.mixer.update(0);
    setAnimPlaying(false);
  }, []);

  return (
    <div className={cn('relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-ink-800/80 to-ink-950', className)}>
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div ref={mountRef} className="absolute inset-0" />

      {/* hotspot overlay */}
      {status === 'ready' && showHotspots && (
        <div className="pointer-events-none absolute inset-0" aria-label="Hotspot bagian organ">
          {organ.hotspots.map((hs, i) => {
            const active = hs.id === selectedHotspotId;
            return (
              <button
                key={hs.id}
                ref={(el) => {
                  hotspotEls.current[hs.id] = el;
                }}
                type="button"
                onClick={() => onSelectHotspot?.(active ? null : hs.id)}
                aria-pressed={active}
                aria-label={`Hotspot ${i + 1}: ${hs.name}`}
                className="group pointer-events-auto absolute left-0 top-0 data-[occluded=true]:opacity-40"
                style={{ visibility: 'hidden' }}
              >
                <span className="relative flex h-8 w-8 items-center justify-center">
                  <span className={cn('absolute inset-0 rounded-full animate-pulse-ring', active ? 'bg-white/50' : 'bg-pulse-400/40')} />
                  <span
                    className={cn(
                      'relative grid h-7 w-7 place-items-center rounded-full border-2 text-[11px] font-bold shadow-lg transition-all',
                      active ? 'scale-110 border-white bg-pulse-400 text-ink-950' : 'border-pulse-300 bg-ink-900/90 text-pulse-200 group-hover:bg-pulse-400 group-hover:text-ink-950',
                    )}
                  >
                    {i + 1}
                  </span>
                </span>
                <span className="pointer-events-none absolute left-9 top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-ink-950/90 px-2.5 py-1 text-xs font-medium text-white group-hover:block group-focus-visible:block">
                  {hs.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* status */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
        {status === 'ready' && source === 'glb' && <Badge tone="green">Model 3D anatomi (GLB)</Badge>}
        {status === 'ready' && source === 'placeholder' && (
          <Badge tone="amber" icon={Info}>
            Placeholder skematis — bukan model anatomi akurat
          </Badge>
        )}
        {debug && <Badge tone="rose">Mode debug hotspot</Badge>}
      </div>
      {status === 'ready' && source === 'glb' && selectedHotspotId && selectedParts.length === 0 && (
        <p className={cn('pointer-events-none absolute left-3 top-12 max-w-[calc(100%-1.5rem)] rounded-lg bg-ink-950/85 px-3 py-1.5 text-[11px] leading-snug text-slate-300 sm:max-w-[52%]', (cut || xray) && 'hidden sm:block')}>
          Bagian ini tidak dipisahkan sebagai mesh tersendiri pada model; lokasinya ditandai titik hotspot.
        </p>
      )}

      {status === 'loading' && (
        <div className="absolute inset-0 grid place-items-center bg-ink-950/40">
          <div className="glass flex flex-col items-center gap-3 rounded-2xl px-6 py-5">
            <Spinner label={progress > 0 ? `Memuat model 3D… ${Math.round(progress * 100)}%` : 'Memuat model 3D…'} />
            <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-pulse-400 to-tealx-400 transition-all" style={{ width: `${Math.max(8, progress * 100)}%` }} />
            </div>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 grid place-items-center p-6">
          <div role="alert" className="max-w-sm rounded-2xl border border-rose-400/30 bg-rose-500/10 p-5 text-center">
            <p className="font-semibold text-rose-50">Viewer 3D tidak dapat ditampilkan</p>
            <p className="mt-1 text-sm text-rose-100/80">{loadError}</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-sm text-white hover:bg-white/10">
              <RefreshCw className="h-4 w-4" /> Coba lagi
            </button>
          </div>
        </div>
      )}

      {status === 'ready' && loadError && (
        <div role="alert" className="absolute inset-x-3 top-12 rounded-xl border border-rose-400/30 bg-rose-500/15 p-3 text-xs text-rose-50">
          {loadError}{' '}
          <button type="button" className="font-semibold underline" onClick={() => setReloadKey((k) => k + 1)}>
            Muat ulang
          </button>
        </div>
      )}

      {debug && debugPoint && (
        <div className="absolute bottom-20 left-3 rounded-lg bg-ink-950/90 px-3 py-2 font-mono text-xs text-pulse-200">
          position: [{debugPoint.join(', ')}]
        </div>
      )}

      {status === 'ready' && (cut || xray) && (
        <div className="glass absolute right-3 top-12 w-[min(232px,calc(100%-1.5rem))] rounded-xl p-2.5 text-xs sm:top-3 sm:p-3 text-slate-200">
          {xray && (
            <p className="leading-relaxed text-slate-300">
              <strong className="text-white">Mode transparan.</strong>
              <span className="hidden sm:inline">{' '}
              {hasInner ? 'Permukaan luar dibuat tembus pandang sehingga struktur dalam terlihat.' : 'Permukaan dibuat tembus pandang. Model ini tidak memiliki struktur dalam terpisah.'}
              </span>
            </p>
          )}
          {cut && (
            <div className={cn(xray && 'mt-2 border-t border-white/10 pt-2 sm:mt-3 sm:pt-3')}>
              <p className="hidden font-semibold text-white sm:block">Potongan</p>
              <div className="flex gap-1 sm:mt-2" role="group" aria-label="Arah potongan">
                {CUT_AXES.map(([axis, label]) => (
                  <button
                    key={axis}
                    type="button"
                    onClick={() => setCutAxis(axis)}
                    aria-pressed={cutAxis === axis}
                    className={cn('flex-1 rounded-lg px-2 py-1.5 font-medium transition-colors', cutAxis === axis ? 'bg-pulse-400 text-ink-950' : 'bg-white/5 text-slate-300 hover:bg-white/10')}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label htmlFor="cut-amount" className="mt-2 flex sm:mt-3 items-center justify-between text-slate-400">
                <span>Kedalaman</span>
                <span className="font-mono text-slate-200">{Math.round(cutAmount * 100)}%</span>
              </label>
              <input
                id="cut-amount"
                type="range"
                min={0}
                max={0.95}
                step={0.01}
                value={cutAmount}
                onChange={(e) => setCutAmount(Number(e.target.value))}
                className="mt-1 w-full accent-cyan-400"
              />
            </div>
          )}
        </div>
      )}

      {/* toolbar */}
      <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
        {status === 'ready' && motionInfo && motionPlaying && (
          <div className="pointer-events-none w-full rounded-xl border border-amber-300/25 bg-ink-950/85 px-3 py-1.5 text-center sm:mx-auto sm:max-w-md">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-200">Ilustrasi · bukan simulasi fisiologis</p>
            <p ref={phaseRef} className="mt-0.5 text-[11px] leading-snug text-slate-100 sm:text-xs" />
          </div>
        )}
        <div className="glass flex items-center gap-1 rounded-xl p-1">
          <ToolButton onClick={resetCamera} label="Reset kamera" icon={RotateCcw} disabled={status !== 'ready'} />
          <ToolButton onClick={() => zoom(0.8)} label="Perbesar" icon={ZoomIn} disabled={status !== 'ready'} />
          <ToolButton onClick={() => zoom(1.25)} label="Perkecil" icon={ZoomOut} disabled={status !== 'ready'} />
          <ToolButton onClick={() => setAutoRotate((v) => !v)} label={autoRotate ? 'Hentikan rotasi otomatis' : 'Rotasi otomatis'} icon={Rotate3d} active={autoRotate} disabled={status !== 'ready'} />
          <ToolButton onClick={() => setShowHotspots((v) => !v)} label={showHotspots ? 'Sembunyikan hotspot' : 'Tampilkan hotspot'} icon={showHotspots ? Eye : EyeOff} active={showHotspots} disabled={status !== 'ready'} />
          <span className="mx-0.5 h-6 w-px bg-white/10" aria-hidden="true" />
          <ToolButton onClick={() => setXray((v) => !v)} label={xray ? 'Matikan mode transparan' : 'Mode transparan (lihat bagian dalam)'} icon={Layers} active={xray} disabled={status !== 'ready'} />
          <ToolButton onClick={() => setCut((v) => !v)} label={cut ? 'Matikan potongan' : 'Mode potongan'} icon={Scissors} active={cut} disabled={status !== 'ready'} />
        </div>
        {motionInfo ? (
          <div className="glass flex items-center gap-1 rounded-xl p-1" aria-label={`Kontrol animasi ${motionInfo.title}`}>
            <span className="px-2 text-xs text-slate-300">
              {motionInfo.title} <span className="hidden text-slate-500 sm:inline">({motionInfo.tempo})</span>
            </span>
            <ToolButton onClick={toggleMotion} label={motionPlaying ? `Jeda animasi ${motionInfo.title.toLowerCase()}` : `Putar animasi ${motionInfo.title.toLowerCase()}`} icon={motionPlaying ? Pause : Play} active={motionPlaying} />
            <ToolButton onClick={resetMotion} label="Reset animasi" icon={SkipBack} />
          </div>
        ) : clipCount > 0 ? (
          <div className="glass flex items-center gap-1 rounded-xl p-1" aria-label="Kontrol animasi model">
            <span className="px-2 text-xs text-slate-300">Animasi model</span>
            <ToolButton onClick={toggleAnimation} label={animPlaying ? 'Jeda animasi' : 'Putar animasi'} icon={animPlaying ? Pause : Play} active={animPlaying} />
            <ToolButton onClick={resetAnimation} label="Reset animasi" icon={SkipBack} />
          </div>
        ) : (
          status === 'ready' && (
            <p className="glass hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs text-slate-400 xl:flex">
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" /> Seret: putar · scroll/pinch: zoom · klik kanan: geser
            </p>
          )
        )}
      </div>
    </div>
  );
}

function ToolButton({ onClick, label, icon: Icon, active, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active ?? undefined}
      className={cn(
        'grid h-9 w-9 place-items-center rounded-lg transition-colors disabled:opacity-40',
        active ? 'bg-pulse-400/20 text-pulse-200' : 'text-slate-300 hover:bg-white/10 hover:text-white',
      )}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}
