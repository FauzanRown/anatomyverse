import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX, X } from 'lucide-react';
import OrganCard from '../features/anatomy/OrganCard.jsx';
import { ORGANS } from '../data/organs/index.js';
import { CATEGORIES } from '../data/categories.js';
import { EmptyState } from '../components/ui/States.jsx';
import Button from '../components/ui/Button.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useProgress } from '../hooks/useProgress.js';
import { cn } from '../utils/text.js';

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function ExplorerPage() {
  useDocumentTitle('Explore Anatomy');
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = params.get('kategori') ?? 'all';
  const progress = useProgress();

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return ORGANS.filter((o) => {
      if (category !== 'all' && !o.categories.includes(category)) return false;
      if (!q) return true;
      const haystack = normalize([o.name, o.englishName, o.latinName, o.system, o.shortDescription, ...o.hotspots.map((h) => h.name)].join(' '));
      return haystack.includes(q);
    });
  }, [query, category]);

  const counts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c.id, c.id === 'all' ? ORGANS.length : ORGANS.filter((o) => o.categories.includes(c.id)).length])),
    [],
  );

  return (
    <div className="container-av py-12">
      <header className="max-w-3xl">
        <span className="eyebrow">Anatomy Explorer</span>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Jelajahi organ tubuh manusia</h1>
        <p className="mt-4 text-slate-400">
          Pilih organ untuk membuka viewer 3D interaktif atau langsung memindainya dengan AR. {progress.visitedOrgans.length}/{ORGANS.length} organ sudah Anda pelajari.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <label htmlFor="organ-search" className="sr-only">
            Cari organ
          </label>
          <input
            id="organ-search"
            type="search"
            value={query}
            onChange={(e) => update('q', e.target.value)}
            placeholder="Cari organ, istilah, atau bagian… (mis. alveolus)"
            className="h-12 w-full rounded-xl border border-white/10 bg-ink-850 pl-12 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-pulse-400/60 focus:outline-none focus:ring-2 focus:ring-pulse-400/20"
          />
          {query && (
            <button type="button" onClick={() => update('q', '')} aria-label="Hapus pencarian" className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0" role="group" aria-label="Filter kategori">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => update('kategori', c.id)}
              aria-pressed={category === c.id}
              className={cn(
                'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all',
                category === c.id ? 'border-pulse-400/50 bg-pulse-400/15 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white',
              )}
            >
              {c.label} <span className="ml-1 text-xs text-slate-500">{counts[c.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-slate-500" aria-live="polite">
        Menampilkan {results.length} organ
      </p>

      {results.length > 0 ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((o) => (
            <OrganCard key={o.id} organ={o} visited={progress.visitedOrgans.includes(o.id)} />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-4"
          icon={SearchX}
          title="Organ tidak ditemukan"
          message={`Tidak ada organ yang cocok dengan "${query}"${category !== 'all' ? ' pada kategori ini' : ''}. Coba kata kunci lain seperti "jantung", "kidney", atau "alveolus".`}
          action={
            <Button variant="secondary" size="sm" onClick={() => setParams({}, { replace: true })}>
              Reset pencarian & filter
            </Button>
          }
        />
      )}
    </div>
  );
}
