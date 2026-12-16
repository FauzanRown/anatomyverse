import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, Camera, CameraOff, CheckCircle2, CircleDashed, FileDown, FileWarning, Layers, Tags, X, Info, Loader2, Maximize2, Minimize2,
  Pause, Play, Printer, RotateCcw, RotateCw, Rotate3d, ScanLine, SkipBack, Sun, Target, XCircle,
} from 'lucide-react';
import { AR_CONFIG, assetUrl } from '../config/assets.js';
import { getOrgan, ORGANS } from '../data/organs/index.js';
import { startArSession, preflightCamera } from '../features/ar-scanner/arSession.js';
import { useAssetStatus } from '../hooks/useAssetStatus.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { describeCameraError, getArSupport } from '../utils/device.js';
import { recordArDetection } from '../services/storage.js';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Notice } from '../components/ui/States.jsx';
import { cn } from '../utils/text.js';

const GUIDE = [
  { icon: Printer, text: 'Cetak gambar marker atau tampilkan di layar perangkat lain.' },
  { icon: Sun, text: 'Pastikan pencahayaan cukup terang dan marker tidak memantulkan cahaya.' },
  { icon: Target, text: 'Arahkan kamera hingga seluruh marker terlihat, jarak ±20–40 cm.' },
  { icon: Camera, text: 'Tahan perangkat stabil sampai status berubah menjadi "Terdeteksi".' },
];

export default function ArScannerPage() {
  const { organId } = useParams();
  const focusOrgan = organId ? getOrgan(organId) : null;
  const navigate = useNavigate();
  useDocumentTitle(focusOrgan ? `AR Scanner — ${focusOrgan.name}` : 'AR Scanner');

  const [support] = useState(() => getArSupport());
  const targetsStatus = useAssetStatus(assetUrl(AR_CONFIG.targetsFile));
  const cardsStatus = useAssetStatus(assetUrl(AR_CONFIG.cardsFile));
  const selected = focusOrgan ?? ORGANS[0];
  const markerImageStatus = useAssetStatus(assetUrl(selected.assets.ar.markerImage));
  const modelStatus = useAssetStatus(assetUrl(selected.assets.model.src));

  const [phase, setPhase] = useState('intro'); // intro | starting | running | error
  const [error, setError] = useState(null);
  const [marker, setMarker] = useState({ status: 'searching', organId: null });
  const [models, setModels] = useState({});
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [xray, setXray] = useState(false);
  const [selectedHs, setSelectedHs] = useState(null); // { organId, id }
  const [animPlaying, setAnimPlaying] = useState(false);
  const [animClip, setAnimClip] = useState({}); // { [organId]: nama klip }
  const [animInfo, setAnimInfo] = useState(null); // { organId, name, progress, phase }
  const labelEls = useRef({});
  const showLabelsRef = useRef(true);

  const stageRef = useRef(null);
  const sessionRef = useRef(null);
  const cancelledRef = useRef(false);
  const lostTimer = useRef(null);
  const detectedOnce = useRef(false);

  const stopAr = useCallback(() => {
    cancelledRef.current = true;
    clearTimeout(lostTimer.current);
    sessionRef.current?.stop();
    sessionRef.current = null;
  }, []);

  // bersihkan kamera saat meninggalkan halaman / menutup tab
  useEffect(() => {
    const onHide = () => stopAr();
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      stopAr();
    };
  }, [stopAr]);

  // kunci scroll halaman di belakang tampilan AR layar penuh
  useEffect(() => {
    if (phase !== 'running' && phase !== 'starting') return undefined;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [phase]);

  const start = async () => {
    setError(null);
    setPhase('starting');
    cancelledRef.current = false;
    detectedOnce.current = false;
    setMarker({ status: 'searching', organId: null });
    setModels({});
    setSelectedHs(null);
    try {
      await preflightCamera();
    } catch (err) {
      setError(describeCameraError(err));
      setPhase('error');
      return;
    }
    if (cancelledRef.current) return;
    setPhase('running'); // render stage dulu agar container berukuran
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const session = await startArSession({
        container: stageRef.current,
        onFound: (id) => {
          clearTimeout(lostTimer.current);
          setMarker({ status: 'detected', organId: id });
          if (!detectedOnce.current) {
            detectedOnce.current = true;
            recordArDetection();
          }
        },
        onLost: (id) => {
          setMarker({ status: 'lost', organId: id });
          clearTimeout(lostTimer.current);
          lostTimer.current = setTimeout(() => setMarker({ status: 'searching', organId: null }), AR_CONFIG.lostToSearchingDelay);
        },
        onModelState: (id, s) => setModels((m) => ({ ...m, [id]: s })),
        onLabels: positionLabels,
      });
      if (cancelledRef.current) {
        session.stop();
        return;
      }
      sessionRef.current = session;
      session.setScale(scale);
      session.setRotationY(rotation);
      session.setTilt(tilt);
      session.setAutoRotate(autoRotate);
      session.setXray(xray);
      session.setAnimationPlaying(animPlaying);
      Object.entries(animClip).forEach(([id, name]) => session.setAnimation(id, name));
    } catch (err) {
      stopAr();
      stageRef.current?.replaceChildren();
      setError({
        code: 'mindar',
        title: 'AR gagal dimulai',
        message: `File marker ${AR_CONFIG.targetsFile} tidak dapat dimuat atau tidak valid. Pastikan file dibuat dengan MindAR Image Target Compiler. ${err?.message ? `(${err.message})` : ''}`,
      });
      setPhase('error');
    }
  };

  // marker organ lain terdeteksi → lepas sorotan bagian organ sebelumnya
  useEffect(() => {
    if (selectedHs && marker.status === 'detected' && marker.organId !== selectedHs.organId) {
      setSelectedHs(null);
      sessionRef.current?.selectHotspot(null, null);
    }
  }, [marker, selectedHs]);

  /** Dipanggil arSession setiap frame: memindahkan label langsung lewat DOM (tanpa re-render React). */
  function positionLabels(organId, list) {
    const seen = new Set();
    list.forEach((p) => {
      const key = `${organId}:${p.id}`;
      seen.add(key);
      const el = labelEls.current[key];
      if (!el) return;
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
      el.style.visibility = p.visible && showLabelsRef.current ? 'visible' : 'hidden';
      el.dataset.occluded = p.occluded ? 'true' : 'false';
    });
    Object.entries(labelEls.current).forEach(([key, el]) => {
      if (el && !seen.has(key)) el.style.visibility = 'hidden';
    });
  }

  const selectHotspot = (organId, id) => {
    const next = selectedHs?.organId === organId && selectedHs?.id === id ? null : { organId, id };
    setSelectedHs(next);
    apply((x) => x.selectHotspot(organId, next?.id ?? null));
  };
  const toggleLabels = () => {
    setShowLabels((v) => {
      showLabelsRef.current = !v;
      return !v;
    });
  };
  const toggleXray = () => {
    setXray((v) => {
      apply((x) => x.setXray(!v));
      return !v;
    });
  };

  const stop = () => {
    stopAr();
    stageRef.current?.replaceChildren();
    setPhase('intro');
    setMarker({ status: 'searching', organId: null });
  };

  const apply = (fn) => sessionRef.current && fn(sessionRef.current);
  const changeScale = (v) => {
    const s = Math.min(2.5, Math.max(0.4, Number(v.toFixed(2))));
    setScale(s);
    apply((x) => x.setScale(s));
  };
  const changeRotation = (deg) => {
    const r = ((deg % 360) + 360) % 360;
    setRotation(r);
    apply((x) => x.setRotationY(r));
  };
  const changeTilt = (deg) => {
    setTilt(deg);
    apply((x) => x.setTilt(deg));
  };
  const toggleAuto = () => {
    setAutoRotate((v) => {
      apply((x) => x.setAutoRotate(!v));
      return !v;
    });
  };
  const toggleAnim = () => {
    setAnimPlaying((v) => {
      apply((x) => x.setAnimationPlaying(!v));
      return !v;
    });
  };
  const chooseClip = (organId, name) => {
    setAnimClip((m) => ({ ...m, [organId]: name }));
    apply((x) => x.setAnimation(organId, name));
  };
  const resetAnim = (organId) => apply((x) => x.resetAnimation(organId));

  const resetTransform = () => {
    setScale(1);
    setRotation(0);
    setTilt(0);
    setAutoRotate(false);
    apply((x) => x.resetTransform());
  };

  const animOrganId = marker.status === 'detected' && models[marker.organId]?.clips?.length ? marker.organId : null;
  useEffect(() => {
    if (!animOrganId) {
      setAnimInfo(null);
      return undefined;
    }
    const read = () => {
      const st = sessionRef.current?.animationState(animOrganId);
      setAnimInfo(st ? { organId: animOrganId, ...st } : null);
    };
    read();
    if (!animPlaying) return undefined;
    const t = setInterval(read, 150);
    return () => clearInterval(t);
  }, [animOrganId, animPlaying, animClip]);

  const canStart = support.supported && targetsStatus === 'available';
  const detectedOrgan = marker.organId ? getOrgan(marker.organId) : null;
  const detectedModel = marker.organId ? models[marker.organId] : null;
  const selectedOrgan = selectedHs ? getOrgan(selectedHs.organId) : null;
  const selectedHotspot = selectedOrgan?.hotspots.find((h) => h.id === selectedHs.id) ?? null;
  const selectedHasParts = selectedHs ? (sessionRef.current?.hotspotParts(selectedHs.organId, selectedHs.id).length ?? 0) > 0 : false;

  /* ------------------------------------------------------------ RUNNING */
  if (phase === 'running' || phase === 'starting') {
    return (
      <div className="fixed inset-0 z-[60] bg-black">
        <div ref={stageRef} className="ar-stage absolute inset-0 overflow-hidden" />
        {phase === 'starting' && (
          <div className="absolute inset-0 grid place-items-center bg-ink-950/80">
            <p className="flex items-center gap-2 text-white" role="status">
              <Loader2 className="h-5 w-5 animate-spin text-pulse-400" /> Meminta izin kamera…
            </p>
          </div>
        )}

        {phase === 'running' && (
          <>
            {/* label hotspot yang mengikuti model AR */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-label="Label bagian organ">
              {ORGANS.filter((o) => models[o.id]?.state === 'ready').flatMap((o) =>
                o.hotspots.map((hs, i) => {
                  const key = `${o.id}:${hs.id}`;
                  const active = selectedHs?.organId === o.id && selectedHs?.id === hs.id;
                  return (
                    <button
                      key={key}
                      ref={(el) => {
                        labelEls.current[key] = el;
                      }}
                      type="button"
                      onClick={() => selectHotspot(o.id, hs.id)}
                      aria-pressed={active}
                      aria-label={`${i + 1}. ${hs.name}`}
                      className={cn('group pointer-events-auto absolute left-0 top-0 flex items-center gap-1 data-[occluded=true]:opacity-45', active ? 'z-20' : 'z-10')}
                      style={{ visibility: 'hidden' }}
                    >
                      <span className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-[10px] font-bold shadow-lg', active ? 'border-white bg-pulse-400 text-ink-950' : 'border-pulse-300 bg-ink-950/85 text-pulse-200')}>
                        {i + 1}
                      </span>
                      <span className={cn('max-w-[9.5rem] truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold shadow', active ? 'bg-pulse-400 text-ink-950' : 'bg-ink-950/80 text-white group-data-[occluded=true]:hidden')}>
                        {hs.name}
                      </span>
                    </button>
                  );
                }),
              )}
            </div>

            {/* bingkai panduan */}
            {marker.status !== 'detected' && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(62vw,320px)] w-[min(62vw,320px)] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
                {['left-0 top-0 border-l-4 border-t-4 rounded-tl-2xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-2xl', 'left-0 bottom-0 border-l-4 border-b-4 rounded-bl-2xl', 'right-0 bottom-0 border-r-4 border-b-4 rounded-br-2xl'].map((c) => (
                  <span key={c} className={cn('absolute h-10 w-10 border-pulse-300', c)} />
                ))}
                <span className="absolute inset-x-3 top-0 h-0.5 bg-pulse-300/80 shadow-[0_0_12px_#22d3ee] animate-scan" />
              </div>
            )}

            {/* bar atas */}
            <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 bg-gradient-to-b from-black/70 to-transparent p-3 pt-[max(12px,env(safe-area-inset-top))]">
              <button type="button" onClick={() => { stop(); navigate(focusOrgan ? `/organ/${focusOrgan.id}` : '/explore'); }} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-black/50 px-3 text-sm font-semibold text-white backdrop-blur">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali
              </button>
              <MarkerStatus status={marker.status} organ={detectedOrgan} />
              <button type="button" onClick={stop} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-500/80 px-3 text-sm font-semibold text-white backdrop-blur">
                <CameraOff className="h-4 w-4" aria-hidden="true" /> Stop kamera
              </button>
            </div>

            {/* panel bawah */}
            <div className="absolute inset-x-0 bottom-0 z-30 p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-ink-950/75 p-3 text-white backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-slate-200" aria-live="polite">
                    {marker.status === 'searching' && 'Arahkan kamera ke marker organ…'}
                    {marker.status === 'lost' && 'Marker hilang dari pandangan — arahkan kembali kamera.'}
                    {marker.status === 'detected' && detectedOrgan && (
                      <>
                        <strong>{detectedOrgan.name}</strong> terdeteksi.{' '}
                        {detectedModel?.state === 'loading' && 'Memuat model…'}
                      </>
                    )}
                  </p>
                  <button type="button" onClick={() => setPanelOpen((v) => !v)} aria-expanded={panelOpen} aria-label={panelOpen ? 'Sembunyikan kontrol' : 'Tampilkan kontrol'} className="grid h-8 w-8 place-items-center rounded-lg bg-white/10">
                    {panelOpen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                  </button>
                </div>
                {marker.status === 'detected' && detectedModel?.source === 'placeholder' && (
                  <p className="mt-2 rounded-lg bg-amber-400/15 px-2.5 py-1.5 text-xs text-amber-100">
                    Model GLB {detectedOrgan?.name} belum tersedia — yang tampil adalah placeholder skematis, bukan model anatomi akurat.
                  </p>
                )}
                {detectedModel?.error && <p className="mt-2 text-xs text-rose-200">{detectedModel.error}</p>}
                {selectedHotspot && (
                  <div className="mt-2 rounded-xl border border-pulse-400/30 bg-pulse-400/10 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{selectedHotspot.name}</p>
                      <button type="button" onClick={() => selectHotspot(selectedHs.organId, selectedHs.id)} aria-label="Tutup info bagian" className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-white/10">
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">{selectedHotspot.function}</p>
                    {!selectedHasParts && (
                      <p className="mt-1 text-[11px] text-slate-400">Bagian ini tidak dipisahkan pada model; lokasinya ditandai label.</p>
                    )}
                  </div>
                )}
                {animOrganId && (
                  <AnimationPanel
                    clips={models[animOrganId].clips}
                    active={animClip[animOrganId] ?? models[animOrganId].clips[0].name}
                    playing={animPlaying}
                    info={animInfo?.organId === animOrganId ? animInfo : null}
                    onToggle={toggleAnim}
                    onChoose={(name) => chooseClip(animOrganId, name)}
                    onReset={() => resetAnim(animOrganId)}
                  />
                )}
                {panelOpen && (
                  <div className="mt-3 grid gap-3">
                    <Range label="Ukuran" value={scale} min={0.4} max={2.5} step={0.05} display={`${scale.toFixed(2)}x`} onChange={changeScale} />
                    <Range label="Rotasi" value={rotation} min={0} max={359} step={1} display={`${Math.round(rotation)}°`} onChange={changeRotation} />
                    <Range label="Kemiringan" value={tilt} min={-60} max={60} step={1} display={`${tilt}°`} onChange={changeTilt} />
                    <div className="flex flex-wrap gap-2">
                      <SmallBtn onClick={() => changeRotation(rotation - 45)} icon={RotateCcw} label="Putar kiri 45°" />
                      <SmallBtn onClick={() => changeRotation(rotation + 45)} icon={RotateCw} label="Putar kanan 45°" />
                      <SmallBtn onClick={toggleAuto} icon={Rotate3d} label={autoRotate ? 'Rotasi otomatis: aktif' : 'Rotasi otomatis'} active={autoRotate} />
                      <SmallBtn onClick={resetTransform} icon={CircleDashed} label="Reset posisi" />
                      <SmallBtn onClick={toggleLabels} icon={Tags} label={showLabels ? 'Label: tampil' : 'Label: sembunyi'} active={showLabels} />
                      <SmallBtn onClick={toggleXray} icon={Layers} label={xray ? 'Transparan: aktif' : 'Transparan'} active={xray} />
                      {detectedOrgan && (
                        <Link to={`/organ/${detectedOrgan.id}`} onClick={stopAr} className="ml-auto inline-flex h-9 items-center rounded-lg bg-pulse-400 px-3 text-xs font-semibold text-ink-950">
                          Detail {detectedOrgan.name}
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  /* ------------------------------------------------------------ INTRO / ERROR */
  return (
    <div className="container-av py-10">
      <Link to={focusOrgan ? `/organ/${focusOrgan.id}` : '/explore'} className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="eyebrow">WebAR · MindAR Image Tracking</span>
          <h1 className="mt-4 text-4xl font-bold sm:text-5xl">AR Scanner{focusOrgan && <span className="text-gradient"> · {focusOrgan.name}</span>}</h1>
          <p className="mt-4 max-w-xl text-slate-400">
            Kamera hanya diaktifkan setelah Anda menekan <strong className="text-slate-200">Start AR</strong>. Pemindai melacak seluruh marker organ; ketika marker terdeteksi, model organ tampil di atasnya.
          </p>

          {phase === 'error' && error && (
            <div role="alert" className="mt-6 flex gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
              <div>
                <p className="font-semibold text-rose-50">{error.title}</p>
                <p className="mt-1 text-sm text-rose-100/80">{error.message}</p>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" icon={ScanLine} onClick={start} disabled={!canStart}>
              {phase === 'error' ? 'Coba lagi' : 'Start AR'}
            </Button>
            <Button size="lg" variant="secondary" to="/about#guide">
              Panduan lengkap
            </Button>
          </div>
          {!canStart && targetsStatus !== 'checking' && (
            <p className="mt-3 text-sm text-amber-200">Start AR dinonaktifkan sampai semua prasyarat bertanda merah di samping terpenuhi.</p>
          )}

          <section className="mt-10" aria-labelledby="scan-guide">
            <h2 id="scan-guide" className="text-lg font-semibold">Panduan scanning</h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">
              {GUIDE.map((g, i) => (
                <li key={g.text} className="card-av flex gap-3 p-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-pulse-400/15 text-pulse-300">
                    <g.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm text-slate-300">
                    <span className="font-semibold text-white">{i + 1}. </span>
                    {g.text}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="card-av p-5" aria-labelledby="checks-title">
            <h2 id="checks-title" className="text-base font-semibold">Pemeriksaan perangkat & aset</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <Check ok={support.secure} label="Koneksi aman (HTTPS atau localhost)" hint="Kamera hanya dapat diakses dari halaman HTTPS." />
              <Check ok={support.media} label="Browser mendukung akses kamera" hint="Gunakan Chrome, Edge, Safari, atau Firefox versi terbaru." />
              <Check ok={support.webgl} label="WebGL tersedia" hint="Aktifkan akselerasi hardware pada browser." />
              <Check ok={targetsStatus === 'checking' ? null : targetsStatus === 'available'} label={`File marker ${AR_CONFIG.targetsFile}`} hint="Belum ada file marker hasil kompilasi MindAR." />
              <Check
                ok={modelStatus === 'checking' ? null : modelStatus === 'available'}
                warnOnly
                label={`Model GLB ${selected.name} (${selected.assets.model.src})`}
                hint="Belum tersedia — AR akan menampilkan placeholder skematis berlabel."
              />
            </ul>
          </section>

          {targetsStatus === 'missing' && (
            <Notice tone="warn" icon={FileWarning} title="Aset marker AR belum tersedia">
              AR tidak dijalankan karena file marker belum ada. Langkah menyiapkannya:
              <ol className="mt-2 list-decimal space-y-1 pl-4">
                <li>Siapkan gambar marker (kaya detail & kontras) untuk tiap organ.</li>
                <li>Kompilasi semua gambar sekaligus di MindAR Image Target Compiler, dengan urutan sesuai tabel di bawah, atau jalankan <code className="rounded bg-black/30 px-1">npm run markers</code>.</li>
                <li>Simpan hasilnya sebagai <code className="rounded bg-black/30 px-1">public{AR_CONFIG.targetsFile}</code>.</li>
              </ol>
            </Notice>
          )}

          <section className="card-av p-5" aria-labelledby="marker-title">
            <div className="flex items-center justify-between gap-2">
              <h2 id="marker-title" className="text-base font-semibold">Marker {selected.name}</h2>
              <Badge tone="cyan">{selected.assets.ar.markerId}</Badge>
            </div>
            <div className="mt-4 grid aspect-square place-items-center overflow-hidden rounded-xl border border-dashed border-white/15 bg-white">
              {markerImageStatus === 'available' ? (
                <img src={assetUrl(selected.assets.ar.markerImage)} alt={`Gambar marker AR untuk ${selected.name}`} className="h-full w-full object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-600">
                  <Info className="h-6 w-6" aria-hidden="true" />
                  <p className="text-sm">
                    {markerImageStatus === 'checking' ? 'Memeriksa gambar marker…' : `Gambar marker belum tersedia: public${selected.assets.ar.markerImage}`}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {cardsStatus === 'available' && (
                <a href={assetUrl(AR_CONFIG.cardsFile)} download className="inline-flex items-center gap-1.5 text-sm font-semibold text-pulse-300 hover:text-pulse-200">
                  <FileDown className="h-4 w-4" aria-hidden="true" /> Unduh kartu marker 8 organ (PDF, A4)
                </a>
              )}
              {markerImageStatus === 'available' && (
                <a href={assetUrl(selected.assets.ar.markerImage)} download className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 hover:text-white">
                  <Printer className="h-4 w-4" aria-hidden="true" /> Unduh gambar marker {selected.name} saja (PNG)
                </a>
              )}
              {cardsStatus === 'available' && (
                <p className="text-xs leading-relaxed text-slate-400">
                  Setiap kartu berisi marker dan QR code yang langsung membuka AR organ tersebut. Cetak dengan skala 100%.
                </p>
              )}
            </div>
            <label htmlFor="marker-organ" className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Lihat marker organ lain
            </label>
            <select
              id="marker-organ"
              value={selected.id}
              onChange={(e) => navigate(`/ar/${e.target.value}`, { replace: true })}
              className="mt-2 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white"
            >
              {ORGANS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} ({o.englishName})
                </option>
              ))}
            </select>
          </section>

        </aside>
      </div>
    </div>
  );
}

function MarkerStatus({ status, organ }) {
  const map = {
    searching: { label: 'Mencari marker', cls: 'bg-slate-800/80 text-slate-100', icon: Loader2, spin: true },
    detected: { label: organ ? `Terdeteksi: ${organ.name}` : 'Terdeteksi', cls: 'bg-emerald-500/85 text-white', icon: CheckCircle2 },
    lost: { label: 'Marker hilang', cls: 'bg-amber-500/85 text-ink-950', icon: AlertTriangle },
  };
  const s = map[status];
  return (
    <span role="status" className={cn('inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold backdrop-blur sm:text-sm', s.cls)}>
      <s.icon className={cn('h-4 w-4', s.spin && 'animate-spin')} aria-hidden="true" />
      {s.label}
    </span>
  );
}

function Check({ ok, label, hint, warnOnly }) {
  const Icon = ok === null ? Loader2 : ok ? CheckCircle2 : warnOnly ? AlertTriangle : XCircle;
  const color = ok === null ? 'text-slate-400 animate-spin' : ok ? 'text-emerald-400' : warnOnly ? 'text-amber-300' : 'text-rose-400';
  return (
    <li className="flex gap-2.5">
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', color)} aria-hidden="true" />
      <div>
        <p className="text-slate-200">
          {label}
          <span className="sr-only">: {ok === null ? 'sedang diperiksa' : ok ? 'terpenuhi' : 'belum terpenuhi'}</span>
        </p>
        {ok === false && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
    </li>
  );
}

function Range({ label, value, min, max, step, display, onChange }) {
  const id = `range-${label}`;
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="w-20 shrink-0 text-xs text-slate-300">
        {label}
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-1.5 flex-1 cursor-pointer accent-cyan-400" />
      <span className="w-12 text-right font-mono text-xs text-pulse-200">{display}</span>
    </div>
  );
}

/** Kontrol klip animasi glTF di AR: pilih animasi, Play/Pause, ulang, dan keterangan tahap. */
function AnimationPanel({ clips, active, playing, info, onToggle, onChoose, onReset }) {
  const clip = clips.find((c) => c.name === active) ?? clips[0];
  const illustrative = clip.name !== 'spin';
  return (
    <div className="mt-2 rounded-xl border border-white/10 bg-white/5 p-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-300">Animasi</span>
        <div className="flex gap-1 rounded-lg bg-black/30 p-0.5" role="radiogroup" aria-label="Pilih animasi">
          {clips.map((c) => (
            <button
              key={c.name}
              type="button"
              role="radio"
              aria-checked={c.name === clip.name}
              onClick={() => onChoose(c.name)}
              className={cn('h-8 rounded-md px-2.5 text-xs font-semibold', c.name === clip.name ? 'bg-pulse-400 text-ink-950' : 'text-white hover:bg-white/10')}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-1.5">
          <button type="button" onClick={onReset} aria-label="Ulang animasi dari awal" className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 hover:bg-white/15">
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={playing}
            className={cn('inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold', playing ? 'bg-white/15 text-white' : 'bg-pulse-400 text-ink-950')}
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>
      {info && (
        <div className="mt-2">
          <div className="h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div className="h-full bg-pulse-400" style={{ width: `${Math.round(info.progress * 100)}%` }} />
          </div>
          <p className="mt-1.5 text-xs leading-snug text-slate-200" aria-live="polite">
            {illustrative && <span className="mr-1 font-semibold uppercase tracking-wide text-amber-200">Ilustrasi ·</span>}
            {playing ? info.phase : `Dijeda — tekan Play untuk memutar ${clip.label.toLowerCase()}${clip.tempo ? ` (${clip.tempo})` : ''}.`}
          </p>
        </div>
      )}
    </div>
  );
}

function SmallBtn({ onClick, icon: Icon, label, active }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active ?? undefined} className={cn('inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold', active ? 'bg-pulse-400/25 text-pulse-100' : 'bg-white/10 text-white hover:bg-white/15')}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
