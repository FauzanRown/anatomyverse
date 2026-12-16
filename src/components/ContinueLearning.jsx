import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ScanLine, X } from 'lucide-react';
import { useProgress } from '../hooks/useProgress.js';
import { getOrgan, ORGANS } from '../data/organs/index.js';
import { organThumbnail } from '../config/assets.js';

const DISMISS_KEY = 'anatomyverse:continue-dismissed';

function timeAgo(ts) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'baru saja';
  if (m < 60) return `${m} menit lalu`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.round(h / 24);
  return `${d} hari lalu`;
}

/**
 * Widget mengambang "Lanjutkan belajar": mengingat organ terakhir yang dibuka
 * (disimpan di LocalStorage, tanpa login). Bisa ditutup untuk sesi ini.
 */
export default function ContinueLearning() {
  const { lastOrgan, visitedOrgans } = useProgress();
  const organ = lastOrgan ? getOrgan(lastOrgan.id) : null;
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!organ || dismissed) return undefined;
    const t = setTimeout(() => setShow(true), 900);
    return () => clearTimeout(t);
  }, [organ, dismissed]);

  if (!organ || dismissed || !show) return null;

  const close = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* abaikan */
    }
  };
  const done = visitedOrgans.length;
  const pct = Math.round((done / ORGANS.length) * 100);

  // Portal ke <body> agar posisi fixed tidak terpengaruh animasi/transform halaman.
  return createPortal(
    <aside
      aria-label="Lanjutkan belajar"
      className="slide-in-up fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 sm:inset-x-auto sm:left-5 sm:bottom-5 sm:w-[340px]"
    >
      <div className="relative overflow-hidden rounded-2xl border border-pulse-400/25 bg-ink-800/90 p-4 shadow-[0_20px_60px_-20px_rgba(34,211,238,0.45)] backdrop-blur-xl">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl" style={{ background: `${organ.accent}33` }} aria-hidden="true" />
        <button
          type="button"
          onClick={close}
          className="absolute right-2 top-2 z-10 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-pulse-400"
          aria-label="Tutup widget lanjutkan belajar"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="relative flex items-center gap-3 pr-6">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
            <img src={organThumbnail(organ.id)} alt="" className="h-14 w-14 object-contain" loading="lazy" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-pulse-300">Lanjutkan belajar</p>
            <p className="truncate text-base font-semibold text-white">
              {organ.name} <span className="font-normal text-slate-400">({organ.englishName})</span>
            </p>
            <p className="text-xs text-slate-400">Terakhir dibuka {timeAgo(lastOrgan.at)}</p>
          </div>
        </div>
        <div className="relative mt-3">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Progres eksplorasi</span>
            <span className="font-medium text-slate-200">
              {done}/{ORGANS.length} organ
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Organ yang sudah dipelajari">
            <div className="h-full rounded-full bg-gradient-to-r from-pulse-400 to-tealx-400" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="relative mt-3 grid grid-cols-2 gap-2">
          <Link
            to={`/organ/${organ.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-pulse-400 px-3 py-2 text-sm font-semibold text-ink-900 transition hover:bg-pulse-300"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Lanjutkan
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            to={`/ar/${organ.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/10"
          >
            <ScanLine className="h-4 w-4" aria-hidden="true" /> Scan AR
          </Link>
        </div>
      </div>
    </aside>,
    document.body,
  );
}
