import { Link } from 'react-router-dom';
import { Box, ScanLine } from 'lucide-react';
import OrganIllustration from '../../components/illustrations/OrganIllustration.jsx';
import Button from '../../components/ui/Button.jsx';
import { categoryLabel } from '../../data/categories.js';

export default function OrganCard({ organ, compact = false, visited = false }) {
  return (
    <article className="card-av group relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-pulse-400/30 hover:shadow-[0_20px_60px_-25px_rgba(34,211,238,0.45)]">
      <Link to={`/organ/${organ.id}`} className="relative block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div className="grid-bg relative aspect-[4/3] bg-gradient-to-br from-ink-800 to-ink-900">
          <div
            className="absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: `radial-gradient(60% 60% at 50% 55%, ${organ.accent}33, transparent 70%)` }}
          />
          <OrganIllustration organ={organ} className="relative mx-auto h-full w-auto p-5 transition-transform duration-500 group-hover:scale-105" />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {organ.categories.map((c) => (
            <span key={c} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {categoryLabel(c)}
            </span>
          ))}
          {visited && <span className="rounded-md bg-tealx-400/10 px-2 py-0.5 text-[11px] font-semibold text-tealx-300">Sudah dipelajari</span>}
        </div>
        <h3 className="mt-3 text-xl font-semibold">
          <Link to={`/organ/${organ.id}`} className="hover:text-pulse-300">
            {organ.name}
          </Link>{' '}
          <span className="text-sm font-normal text-slate-400">({organ.englishName})</span>
        </h3>
        {!compact && <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{organ.shortDescription}</p>}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button to={`/organ/${organ.id}`} size="sm" icon={Box} aria-label={`Explore 3D ${organ.name}`}>
            Explore 3D
          </Button>
          <Button to={`/ar/${organ.id}`} size="sm" variant="secondary" icon={ScanLine} aria-label={`Scan AR ${organ.name}`}>
            Scan AR
          </Button>
        </div>
      </div>
    </article>
  );
}
