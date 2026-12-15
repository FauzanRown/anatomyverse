import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Hand, Loader2, ScanLine } from 'lucide-react';
import { ORGANS } from '../../data/organs/index.js';
import { assetUrl } from '../../config/assets.js';
import { cn } from '../../utils/text.js';
import HeroBeams from './HeroBeams.jsx';

/** Tunda pemuatan Three.js sampai halaman selesai tampil (dan browser sedang senggang). */
function whenIdle(cb) {
  const run = () => (window.requestIdleCallback ? window.requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 600));
  if (document.readyState === 'complete') return run();
  window.addEventListener('load', run, { once: true });
  return undefined;
}

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Pratinjau tubuh manusia 3D di hero: kulit hologram + 8 organ pada posisi aslinya
 * (model BodyParts3D). Gambar render tampil seketika; viewer Three.js menyusul setelah
 * halaman dimuat, lalu menggantikan gambar begitu model siap. Organ dipilih lewat tombol
 * atau dengan mengetuk organnya langsung di model.
 */
export default function HeroModel() {
  const [organ, setOrgan] = useState(ORGANS[0]);
  const [state, setState] = useState('image'); // image | loading | ready | error
  const mountRef = useRef(null);
  const viewerRef = useRef(null);
  const organRef = useRef(organ);
  organRef.current = organ;

  useEffect(() => {
    if (!supportsWebGL()) return undefined;
    let cancelled = false;
    whenIdle(async () => {
      if (cancelled || !mountRef.current) return;
      try {
        const { createHeroViewer } = await import('./three/heroViewer.js');
        if (cancelled || !mountRef.current) return;
        viewerRef.current = createHeroViewer(mountRef.current, {
          onStateChange: (s) => !cancelled && setState(s),
          onPick: (id) => {
            const o = ORGANS.find((x) => x.id === id);
            if (o && !cancelled) {
              setOrgan(o);
              viewerRef.current?.select(o);
            }
          },
        });
        viewerRef.current.select(organRef.current);
      } catch {
        if (!cancelled) setState('error');
      }
    });
    return () => {
      cancelled = true;
      viewerRef.current?.dispose();
      viewerRef.current = null;
    };
  }, []);

  const choose = (o) => {
    setOrgan(o);
    viewerRef.current?.select(o);
  };

  const showCanvas = state === 'ready';

  return (
    <figure className="relative mx-auto w-full max-w-[520px]" aria-label={`Model 3D tubuh manusia, organ terpilih: ${organ.name}`}>
      <div className="relative mx-auto aspect-[4/5] max-h-[68vh] w-full sm:aspect-[5/6]">
        {/* platform hologram */}
        <div className="absolute inset-x-[24%] bottom-[1%] h-[10%] rounded-[50%] border border-pulse-400/30 bg-pulse-400/[0.06] shadow-[0_0_60px_-10px_rgba(34,211,238,0.5)]" aria-hidden="true" />
        <div className="absolute inset-x-[31%] bottom-[3%] h-[6%] rounded-[50%] border border-pulse-400/20" aria-hidden="true" />
        <div className="absolute inset-0 rounded-full blur-3xl" style={{ background: `radial-gradient(45% 45% at 50% 50%, ${organ.accent}30, transparent 70%)` }} aria-hidden="true" />

        <HeroBeams />

        {/* gambar render: tampil seketika & menjadi cadangan bila WebGL tidak tersedia */}
        <img
          src={assetUrl('images/body.webp')}
          alt="Model 3D tubuh manusia dengan organ dalam"
          width={600}
          height={900}
          fetchPriority="high"
          className={cn(
            'absolute inset-0 m-auto h-full w-full object-contain transition-opacity duration-500',
            showCanvas ? 'opacity-0' : 'opacity-100 animate-fade-up',
          )}
        />
        <div ref={mountRef} className={cn('absolute inset-0 transition-opacity duration-700', showCanvas ? 'opacity-100' : 'opacity-0')} />

        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/10 bg-ink-900/70 px-3 py-1.5 text-xs text-slate-300 backdrop-blur">
          {state === 'loading' ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-pulse-300" aria-hidden="true" /> Memuat model 3D…
            </>
          ) : showCanvas ? (
            <>
              <Hand className="h-3.5 w-3.5 text-pulse-300" aria-hidden="true" /> Seret untuk memutar · ketuk organ
            </>
          ) : (
            <>Model 3D tubuh manusia</>
          )}
        </div>
      </div>

      <figcaption className="mt-2 flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1">
          <span className="font-display text-xl font-semibold text-white">{organ.name}</span>
          <span className="text-sm text-slate-400">({organ.englishName})</span>
          <span className="ml-1 flex items-center gap-3">
            <Link to={`/organ/${organ.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-pulse-300 hover:text-white">
              Explore 3D <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link to={`/ar/${organ.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-300 hover:text-white">
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" /> Scan AR
            </Link>
          </span>
        </div>
        <div className="no-scrollbar -mx-4 flex max-w-full gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0" role="group" aria-label="Pilih organ untuk pratinjau 3D">
          {ORGANS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => choose(o)}
              aria-pressed={o.id === organ.id}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                o.id === organ.id ? 'border-pulse-400/50 bg-pulse-400/15 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white',
              )}
            >
              {o.name}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">Model tubuh &amp; organ: BodyParts3D (DBCLS, CC BY-SA 2.1 JP) · satu donor pria dewasa</p>
      </figcaption>
    </figure>
  );
}
