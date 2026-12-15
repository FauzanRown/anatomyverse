import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookA, Search, SearchX, X } from 'lucide-react';
import { GLOSSARY, GLOSSARY_CATEGORIES } from '../data/glossary.js';
import { ORGANS, ORGAN_MAP } from '../data/organs/index.js';
import { EmptyState } from '../components/ui/States.jsx';
import Button from '../components/ui/Button.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { cn } from '../utils/text.js';

const normalize = (s) => (s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const SORTED = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, 'id'));
const CATEGORY_LABEL = Object.fromEntries(GLOSSARY_CATEGORIES.map((c) => [c.id, c.label]));

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all',
        active ? 'border-pulse-400/50 bg-pulse-400/15 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white',
      )}
    >
      {children}
    </button>
  );
}

export default function GlossaryPage() {
  useDocumentTitle('Glosarium Istilah Medis');
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = params.get('kategori') ?? 'all';
  const organ = ORGAN_MAP[params.get('organ')] ? params.get('organ') : 'all';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return SORTED.filter((g) => {
      if (category !== 'all' && g.category !== category) return false;
      if (organ !== 'all' && !g.organs.includes(organ)) return false;
      if (!q) return true;
      return normalize([g.term, g.en, g.la, g.definition].join(' ')).includes(q);
    });
  }, [query, category, organ]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const g of results) {
      const letter = normalize(g.term)[0].toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter).push(g);
    }
    return [...map.entries()];
  }, [results]);

  return (
    <div className="container-av py-12">
      <header className="max-w-3xl">
        <span className="eyebrow">Glosarium</span>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Kamus istilah anatomi</h1>
        <p className="mt-4 text-slate-400">
          {GLOSSARY.length} istilah dalam bahasa Indonesia, Inggris, dan Latin (Terminologia Anatomica). Cari dengan bahasa apa pun, misalnya
          &ldquo;jantung&rdquo;, &ldquo;heart&rdquo;, atau &ldquo;cor&rdquo;.
        </p>
      </header>

      <div className="mt-8 space-y-4">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <label htmlFor="glossary-search" className="sr-only">
            Cari istilah
          </label>
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(e) => update('q', e.target.value)}
            placeholder="Cari istilah… (mis. nefron, alveolus, ventriculus)"
            className="h-12 w-full rounded-xl border border-white/10 bg-ink-850 pl-12 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-pulse-400/60 focus:outline-none focus:ring-2 focus:ring-pulse-400/20"
          />
          {query && (
            <button type="button" onClick={() => update('q', '')} aria-label="Hapus pencarian" className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Filter kategori istilah">
          <Chip active={category === 'all'} onClick={() => update('kategori', 'all')}>Semua kategori</Chip>
          {GLOSSARY_CATEGORIES.map((c) => (
            <Chip key={c.id} active={category === c.id} onClick={() => update('kategori', c.id)}>
              {c.label}
            </Chip>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Filter organ">
          <Chip active={organ === 'all'} onClick={() => update('organ', 'all')}>Semua organ</Chip>
          {ORGANS.map((o) => (
            <Chip key={o.id} active={organ === o.id} onClick={() => update('organ', o.id)}>
              {o.name}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-slate-500" aria-live="polite">
        Menampilkan {results.length} istilah
      </p>

      {groups.length > 0 ? (
        <>
          <nav aria-label="Lompat ke huruf" className="mt-3 flex flex-wrap gap-1.5">
            {groups.map(([letter]) => (
              <a key={letter} href={`#huruf-${letter}`} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-sm font-semibold text-slate-300 hover:border-pulse-400/40 hover:text-white">
                {letter}
              </a>
            ))}
          </nav>
          <div className="mt-6 space-y-10">
            {groups.map(([letter, items]) => (
              <section key={letter} id={`huruf-${letter}`} aria-labelledby={`h-${letter}`} className="scroll-mt-24">
                <h2 id={`h-${letter}`} className="border-b border-white/10 pb-2 text-2xl font-bold text-pulse-300">
                  {letter}
                </h2>
                <dl className="mt-4 grid gap-4 md:grid-cols-2">
                  {items.map((g) => (
                    <div key={g.id} id={g.id} className="card-av p-5">
                      <dt>
                        <span className="text-lg font-semibold text-white">{g.term}</span>
                        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                          <span className="text-slate-300">
                            <span className="text-xs uppercase tracking-wide text-slate-500">EN </span>
                            {g.en}
                          </span>
                          {g.la && (
                            <span className="italic text-pulse-300">
                              <span className="text-xs not-italic uppercase tracking-wide text-slate-500">LA </span>
                              {g.la}
                            </span>
                          )}
                        </span>
                      </dt>
                      <dd className="mt-3 text-sm leading-relaxed text-slate-400">{g.definition}</dd>
                      <dd className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-400">{CATEGORY_LABEL[g.category]}</span>
                        {g.organs.map((id) => (
                          <Link key={id} to={`/organ/${id}`} className="rounded-full border border-pulse-400/25 px-2.5 py-1 text-pulse-300 hover:bg-pulse-400/10">
                            {ORGAN_MAP[id]?.name ?? id}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          className="mt-4"
          icon={SearchX}
          title="Istilah tidak ditemukan"
          message={`Tidak ada istilah yang cocok${query ? ` dengan "${query}"` : ''} pada filter ini. Coba kata lain atau reset filter.`}
          action={
            <Button variant="secondary" size="sm" onClick={() => setParams({}, { replace: true })}>
              Reset pencarian & filter
            </Button>
          }
        />
      )}

      <p className="mt-12 flex items-start gap-2 text-xs text-slate-500">
        <BookA className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Definisi bersifat edukasi umum, bukan diagnosis medis. Istilah Latin mengikuti Terminologia Anatomica; rujukan: OpenStax Anatomy &amp; Physiology 2e, Gray&apos;s Anatomy, MedlinePlus.
      </p>
    </div>
  );
}
