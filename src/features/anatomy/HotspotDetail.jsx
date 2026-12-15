import { MousePointerClick, Volume2, X } from 'lucide-react';

export default function HotspotDetail({ organ, hotspotId, onClose, onNarrate, onSelect }) {
  const index = organ.hotspots.findIndex((h) => h.id === hotspotId);
  const hs = organ.hotspots[index];

  if (!hs) {
    return (
      <div className="card-av p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <MousePointerClick className="h-4 w-4 text-pulse-300" aria-hidden="true" /> Hotspot interaktif
        </div>
        <p className="mt-1 text-sm text-slate-400">Klik titik bernomor pada model 3D, atau pilih bagian di bawah ini.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {organ.hotspots.map((h, i) => (
            <button key={h.id} type="button" onClick={() => onSelect(h.id)} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-pulse-400/40 hover:text-white">
              {i + 1}. {h.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card-av relative overflow-hidden p-5 ring-1 ring-pulse-400/30 animate-fade-up" aria-live="polite">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-pulse-400 to-tealx-400" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pulse-300">Bagian {index + 1} dari {organ.hotspots.length}</p>
          <h3 className="mt-1 text-xl font-semibold">{hs.name}</h3>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup detail bagian" className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white">
          <X className="h-5 w-5" />
        </button>
      </div>
      <dl className="mt-3 space-y-3 text-sm">
        <div>
          <dt className="font-semibold text-slate-200">Deskripsi</dt>
          <dd className="mt-0.5 text-slate-400">{hs.description}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-200">Fungsi</dt>
          <dd className="mt-0.5 text-slate-400">{hs.function}</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onNarrate} className="inline-flex items-center gap-1.5 rounded-lg bg-pulse-400/15 px-3 py-2 text-sm font-semibold text-pulse-200 hover:bg-pulse-400/25">
          <Volume2 className="h-4 w-4" aria-hidden="true" /> Dengarkan bagian ini
        </button>
        <button type="button" onClick={() => onSelect(organ.hotspots[(index + 1) % organ.hotspots.length].id)} className="rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/5">
          Bagian berikutnya →
        </button>
      </div>
    </div>
  );
}
