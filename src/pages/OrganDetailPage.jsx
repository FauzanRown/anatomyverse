import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookA, BookOpen, ClipboardCheck, ExternalLink, GitCompareArrows, Lightbulb, ScanLine } from 'lucide-react';
import { getOrgan, ORGANS } from '../data/organs/index.js';
import { resolveReferences } from '../data/references.js';
import { buildHotspotTrack, buildNarrationTracks } from '../data/narration.js';
import OrganViewer from '../features/anatomy/OrganViewer.jsx';
import OrganInfoTabs from '../features/anatomy/OrganInfoTabs.jsx';
import HotspotDetail from '../features/anatomy/HotspotDetail.jsx';
import NarratorPanel from '../features/audio/NarratorPanel.jsx';
import { useNarrator } from '../features/audio/useNarrator.js';
import SimulationPlayer from '../features/simulation/SimulationPlayer.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Notice } from '../components/ui/States.jsx';
import { categoryLabel } from '../data/categories.js';
import { markOrganVisited } from '../services/storage.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useAssetStatus } from '../hooks/useAssetStatus.js';
import { assetUrl, MODEL_SOURCES } from '../config/assets.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function OrganDetailPage() {
  const { organId } = useParams();
  const organ = getOrgan(organId);
  if (!organ) return <NotFoundPage message={`Organ "${organId}" tidak ditemukan.`} />;
  return <OrganDetail key={organ.id} organ={organ} />;
}

function OrganDetail({ organ }) {
  useDocumentTitle(`${organ.name} (${organ.englishName})`);
  const [hotspotId, setHotspotId] = useState(null);
  const [tab, setTab] = useState('structure');
  const narrator = useNarrator();
  const tracks = useMemo(() => buildNarrationTracks(organ), [organ]);
  const hotspot = organ.hotspots.find((h) => h.id === hotspotId);
  const hotspotTrack = useMemo(() => (hotspot ? buildHotspotTrack(organ, hotspot) : null), [organ, hotspot]);
  const modelStatus = useAssetStatus(assetUrl(organ.assets.model.src));
  const refs = resolveReferences(organ.references);
  const index = ORGANS.findIndex((o) => o.id === organ.id);
  const prev = ORGANS[(index - 1 + ORGANS.length) % ORGANS.length];
  const next = ORGANS[(index + 1) % ORGANS.length];

  useEffect(() => {
    markOrganVisited(organ.id);
  }, [organ.id]);

  return (
    <div className="container-av py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-400">
        <Link to="/explore" className="inline-flex items-center gap-1 hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Explore Anatomy
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-200" aria-current="page">{organ.name}</span>
      </nav>

      <header className="mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="cyan">{organ.system}</Badge>
            {organ.categories.map((c) => (
              <Badge key={c}>{categoryLabel(c)}</Badge>
            ))}
          </div>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
            {organ.name} <span className="text-2xl font-medium text-slate-400 sm:text-3xl">({organ.englishName})</span>
          </h1>
          <p className="mt-2 text-sm italic text-slate-500">Latin: {organ.latinName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button to={`/ar/${organ.id}`} icon={ScanLine}>
            Masuk AR Scanner
          </Button>
          <Button to={`/glossary?organ=${organ.id}`} variant="secondary" icon={BookA}>
            Glosarium
          </Button>
          <Button to={`/quiz?organ=${organ.id}`} variant="secondary" icon={ClipboardCheck}>
            Kuis {organ.name}
          </Button>
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start">
          <OrganViewer organ={organ} selectedHotspotId={hotspotId} onSelectHotspot={setHotspotId} className="h-[420px] sm:h-[520px] lg:h-[580px]" />
          {modelStatus === 'available' && MODEL_SOURCES[organ.assets.model.source] && (
            <ModelCredit credit={MODEL_SOURCES[organ.assets.model.source]} />
          )}
          {modelStatus === 'missing' && (
            <Notice tone="warn" icon={Lightbulb} title="Model GLB belum tersedia">
              Viewer menampilkan <strong>placeholder skematis</strong> yang hanya menunjukkan tata letak umum, bukan bentuk anatomi sebenarnya. Tambahkan file <code className="break-all rounded bg-black/30 px-1">public{organ.assets.model.src}</code> untuk menampilkan model 3D asli. Panduan ada di README.
            </Notice>
          )}
          <HotspotDetail
            organ={organ}
            hotspotId={hotspotId}
            onClose={() => setHotspotId(null)}
            onSelect={setHotspotId}
            onNarrate={() => hotspotTrack && narrator.play(hotspotTrack)}
          />
        </div>

        <div className="min-w-0 space-y-6">
          <section className="card-av p-6" aria-labelledby="definition-title">
            <h2 id="definition-title" className="flex items-center gap-2 text-lg font-semibold">
              <BookOpen className="h-5 w-5 text-pulse-300" aria-hidden="true" /> Pengertian
            </h2>
            <p className="mt-3 leading-relaxed text-slate-300">{organ.content.definition}</p>
          </section>

          <NarratorPanel narrator={narrator} tracks={tracks} extraTrack={hotspotTrack} />

          <OrganInfoTabs organ={organ} activeTab={tab} onTabChange={setTab} />

          <section className="card-av p-6" aria-labelledby="facts-title">
            <h2 id="facts-title" className="flex items-center gap-2 text-lg font-semibold">
              <Lightbulb className="h-5 w-5 text-amber-300" aria-hidden="true" /> Fakta menarik
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {organ.content.facts.map((f) => (
                <li key={f} className="rounded-xl border border-amber-300/10 bg-amber-300/[0.04] p-4 text-sm leading-relaxed text-slate-300">
                  {f}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {organ.simulation && <SimulationPlayer simulationId={organ.simulation} className="mt-10" />}

      <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="card-av flex flex-col justify-between gap-4 p-6">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <GitCompareArrows className="h-5 w-5 text-pulse-300" aria-hidden="true" /> Healthy vs Unhealthy
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Bandingkan {organ.name.toLowerCase()} sehat dengan kondisi <strong className="text-slate-200">{organ.comparison.condition}</strong>, beserta faktor risiko dan pencegahannya.
            </p>
          </div>
          <Button to={`/compare?organ=${organ.id}`} variant="secondary" className="self-start">
            Lihat perbandingan
          </Button>
        </div>
        <section className="card-av p-6" aria-labelledby="refs-title">
          <h2 id="refs-title" className="text-lg font-semibold">Referensi sumber medis</h2>
          <ol className="mt-3 space-y-2 text-sm text-slate-400">
            {refs.map((r, i) => (
              <li key={r.id} className="flex gap-2">
                <span className="text-slate-500">[{i + 1}]</span>
                <span>
                  {r.author} <em className="text-slate-300">{r.title}</em>. {r.publisher}.{' '}
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-pulse-300 hover:underline">
                      Tautan <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">(membuka tab baru)</span>
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </section>

      <nav className="mt-10 grid gap-4 sm:grid-cols-2" aria-label="Organ lain">
        <Link to={`/organ/${prev.id}`} className="card-av group p-5 hover:border-pulse-400/30">
          <p className="text-xs text-slate-500">← Organ sebelumnya</p>
          <p className="mt-1 font-display text-lg font-semibold text-white group-hover:text-pulse-300">{prev.name}</p>
        </Link>
        <Link to={`/organ/${next.id}`} className="card-av group p-5 text-right hover:border-pulse-400/30">
          <p className="text-xs text-slate-500">Organ berikutnya →</p>
          <p className="mt-1 font-display text-lg font-semibold text-white group-hover:text-pulse-300">{next.name}</p>
        </Link>
      </nav>
    </div>
  );
}

/** Atribusi sumber model 3D (wajib untuk lisensi CC BY-SA). */
function ModelCredit({ credit }) {
  return (
    <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-slate-400">
      Model 3D:{' '}
      <a href={credit.url} target="_blank" rel="noreferrer" className="font-semibold text-pulse-300 underline-offset-2 hover:underline">
        {credit.name}
      </a>
      , © {credit.holder}, lisensi{' '}
      <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="text-pulse-300 underline-offset-2 hover:underline">
        {credit.license}
      </a>
      . {credit.note}
    </p>
  );
}
