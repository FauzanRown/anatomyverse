import { useSearchParams } from 'react-router-dom';
import { AlertOctagon, ArrowRight, CheckCircle2, ShieldCheck, ShieldAlert, Stethoscope, TriangleAlert } from 'lucide-react';
import { getOrgan, ORGANS } from '../data/organs/index.js';
import { useState } from 'react';
import OrganIllustration from '../components/illustrations/OrganIllustration.jsx';
import { conditionImage, organThumbnail } from '../config/assets.js';
import { Notice } from '../components/ui/States.jsx';
import Button from '../components/ui/Button.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { cn } from '../utils/text.js';

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const organ = getOrgan(params.get('organ')) ?? ORGANS[0];
  const cmp = organ.comparison;
  useDocumentTitle(`Sehat vs Sakit — ${organ.name}`);

  return (
    <div className="container-av py-12">
      <header className="max-w-3xl">
        <span className="eyebrow">Healthy vs Unhealthy</span>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Organ sehat vs organ dengan gangguan</h1>
        <p className="mt-4 text-slate-400">Pahami perubahan struktur yang terjadi pada kondisi umum, faktor risikonya, dan cara pencegahannya.</p>
      </header>

      <Notice tone="warn" icon={Stethoscope} title="Catatan penting" className="mt-6">
        Konten ini merupakan materi edukasi dan <strong>bukan diagnosis medis</strong>. Gambar organ sehat berasal dari model 3D anatomi asli (BodyParts3D). Gambar organ dengan gangguan adalah <strong>ilustrasi</strong>: perubahan ditambahkan pada model yang sama, bukan foto atau citra pasien. Jika Anda memiliki keluhan, konsultasikan dengan dokter atau tenaga kesehatan.
      </Notice>

      <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Pilih organ">
        {ORGANS.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setParams({ organ: o.id }, { replace: true })}
            aria-pressed={o.id === organ.id}
            className={cn(
              'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all',
              o.id === organ.id ? 'border-pulse-400/50 bg-pulse-400/15 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white',
            )}
          >
            {o.name}
          </button>
        ))}
      </div>

      <h2 className="mt-8 text-2xl font-semibold">
        {organ.name}: <span className="text-gradient">{cmp.condition}</span>
      </h2>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <ComparisonCard tone="healthy" title={`${organ.name} sehat`} organ={organ} text={cmp.healthy} />
        <ComparisonCard tone="unhealthy" title={cmp.condition} organ={organ} text={cmp.unhealthy} note={cmp.visualNote} condition />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <ListCard icon={AlertOctagon} title="Perubahan struktur" items={cmp.structuralChanges} tone="rose" />
        <ListCard icon={TriangleAlert} title="Faktor risiko" items={cmp.riskFactors} tone="amber" />
        <ListCard icon={ShieldCheck} title="Pencegahan" items={cmp.prevention} tone="teal" />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button to={`/organ/${organ.id}`} iconRight={ArrowRight}>
          Pelajari {organ.name} dalam 3D
        </Button>
        <Button to={`/quiz?organ=${organ.id}`} variant="secondary">
          Kuis {organ.name}
        </Button>
      </div>
    </div>
  );
}

function ComparisonCard({ tone, title, organ, text, note, condition }) {
  const healthy = tone === 'healthy';
  const Icon = healthy ? ShieldCheck : ShieldAlert;
  const src = healthy ? organThumbnail(organ.id) : conditionImage(organ.id);
  const [failed, setFailed] = useState(null);
  const showImage = failed !== src;
  return (
    <article className={cn('card-av overflow-hidden', healthy ? 'ring-1 ring-emerald-400/20' : 'ring-1 ring-rose-400/20')}>
      <div className="grid-bg relative grid aspect-[16/10] place-items-center bg-gradient-to-b from-ink-800 to-ink-950">
        <span className={cn('absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', healthy ? 'bg-emerald-400/15 text-emerald-200' : 'bg-rose-400/15 text-rose-200')}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {healthy ? 'Sehat' : 'Gangguan'}
        </span>
        {showImage ? (
          <img
            key={src}
            src={src}
            alt={healthy ? `Model 3D ${organ.name} sehat` : `Ilustrasi ${title} pada model 3D ${organ.name}`}
            width={800}
            height={600}
            loading="lazy"
            onError={() => setFailed(src)}
            className="h-[92%] w-auto animate-fade-up object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)]"
          />
        ) : (
          <OrganIllustration organ={organ} condition={condition} className="h-[85%] w-auto" />
        )}
        <span className="absolute bottom-3 right-4 text-[11px] text-slate-400">
          {!showImage ? 'Ilustrasi konseptual' : healthy ? 'Model 3D asli · BodyParts3D' : 'Ilustrasi pada model 3D asli'}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{text}</p>
        {note && showImage && (
          <p className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-300">Yang tampak di gambar: </span>
            {note}
          </p>
        )}
      </div>
    </article>
  );
}

function ListCard({ icon: Icon, title, items, tone }) {
  const tones = { rose: 'text-rose-300 bg-rose-400/10', amber: 'text-amber-300 bg-amber-400/10', teal: 'text-tealx-300 bg-tealx-400/10' };
  return (
    <section className="card-av p-5">
      <h3 className="flex items-center gap-2 text-base font-semibold">
        <span className={cn('grid h-8 w-8 place-items-center rounded-lg', tones[tone])}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {items.map((it) => (
          <li key={it} className="flex gap-2 text-sm text-slate-300">
            <CheckCircle2 className={cn('mt-0.5 h-4 w-4 shrink-0', tones[tone].split(' ')[0])} aria-hidden="true" />
            {it}
          </li>
        ))}
      </ul>
    </section>
  );
}
