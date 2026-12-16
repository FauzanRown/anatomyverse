import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, ScanLine } from 'lucide-react';
import OrganIllustration from '../../components/illustrations/OrganIllustration.jsx';
import Button from '../../components/ui/Button.jsx';
import { categoryLabel } from '../../data/categories.js';
import { organThumbnail } from '../../config/assets.js';
import { useTilt } from '../../hooks/useTilt.js';

export default function OrganCard({ organ, compact = false, visited = false }) {
  // Gambar render model 3D asli; bila file belum ada, kembali ke ilustrasi SVG.
  const [thumbFailed, setThumbFailed] = useState(false);
  const tilt = useTilt();
  return (
    <article
      {...tilt}
      className="card-av tilt-card group relative flex flex-col overflow-hidden transition-[border-color,box-shadow] duration-300 hover:border-pulse-400/30 hover:shadow-[0_20px_60px_-25px_rgba(34,211,238,0.45)]"
    >
      <span className="tilt-glare" aria-hidden="true" />
      <Link to={`/organ/${organ.id}`} className="relative block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div className="grid-bg relative aspect-[4/3] bg-gradient-to-br from-ink-800 to-ink-900">
          <div
            className="absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: `radial-gradient(60% 60% at 50% 55%, ${organ.accent}33, transparent 70%)` }}
          />
          <div className="absolute inset-x-[18%] bottom-[9%] h-[10%] rounded-[50%] blur-xl" style={{ background: `${organ.accent}40` }} />
          {thumbFailed ? (
            <OrganIllustration organ={organ} className="relative mx-auto h-full w-auto p-5 transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <img
              src={organThumbnail(organ.id)}
              alt=""
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              onError={() => setThumbFailed(true)}
              className="relative h-full w-full object-contain p-3 drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-[1.06] group-hover:-rotate-1"
            />
          )}
          <span className="absolute bottom-2.5 right-3 rounded-md bg-ink-950/60 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 backdrop-blur">Model 3D</span>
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
