import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AudioLines, BookA, Box, ClipboardCheck, GitCompareArrows, Layers, ScanLine, Search, Wind } from 'lucide-react';
import { getOrgan } from '../../data/organs/index.js';
import { GLOSSARY } from '../../data/glossary.js';
import { assetUrl, conditionImage, organThumbnail } from '../../config/assets.js';
import { evaluateBadges } from '../../services/badges.js';
import { useProgress } from '../../hooks/useProgress.js';
import { cn } from '../../utils/text.js';

const heart = getOrgan('heart');
const lungs = getOrgan('lungs');
const liver = getOrgan('liver');

function Tile({ className, icon: Icon, eyebrow, title, text, to, cta, children }) {
  return (
    <article className={cn('card-av group relative flex flex-col overflow-hidden p-6 transition-all duration-300 hover:border-pulse-400/30', className)}>
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-pulse-300">
        <Icon className="h-4 w-4" aria-hidden="true" /> {eyebrow}
      </div>
      <h3 className="mt-3 text-xl font-semibold text-white">{title}</h3>
      {text && <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>}
      <div className="relative mt-5 flex-1">{children}</div>
      {to && (
        <Link to={to} className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-pulse-300 hover:text-white">
          {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

/** Label bernomor dekoratif, meniru hotspot di 3D Explorer. */
function FakeHotspot({ n, label, className }) {
  return (
    <span className={cn('absolute flex items-center gap-1.5', className)} aria-hidden="true">
      <span className="relative grid h-7 w-7 place-items-center rounded-full border-2 border-pulse-300 bg-ink-900/90 text-xs font-bold text-white">
        <span className="absolute inset-0 animate-pulse-ring rounded-full border border-pulse-300/60" />
        {n}
      </span>
      <span className="rounded-md bg-ink-900/90 px-2 py-1 text-xs font-medium text-white shadow-lg">{label}</span>
    </span>
  );
}

const SAMPLE_IDS = ['alveolus', 'nefron', 'serebelum', 'pulau-langerhans', 'vili-usus', 'katup-mitral'];
function sampleTerm() {
  const pool = GLOSSARY.filter((g) => SAMPLE_IDS.includes(g.id) && g.la);
  const list = pool.length ? pool : GLOSSARY.filter((g) => g.la);
  return list[Math.floor(Math.random() * list.length)];
}

function GlossarySearch() {
  const [sample] = useState(sampleTerm);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const go = (term) => navigate(`/glossary${term ? `?q=${encodeURIComponent(term)}` : ''}`);
  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(q.trim());
        }}
        className="relative"
      >
        <label htmlFor="home-glossary" className="sr-only">
          Cari istilah di glosarium
        </label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <input
          id="home-glossary"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari: nefron, alveolus, cor…"
          className="h-11 w-full rounded-xl border border-white/10 bg-ink-900 pl-10 pr-20 text-sm text-white placeholder:text-slate-500 focus:border-pulse-400/60 focus:outline-none focus:ring-2 focus:ring-pulse-400/20"
        />
        <button type="submit" className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-lg bg-pulse-400/15 px-3 text-xs font-semibold text-pulse-300 hover:bg-pulse-400/25">
          Cari
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {['Alveolus', 'Nefron', 'Insulin', 'Serebelum'].map((t) => (
          <button key={t} type="button" onClick={() => go(t)} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400 hover:border-pulse-400/40 hover:text-white">
            {t}
          </button>
        ))}
      </div>
      {sample && (
        <Link to={`/glossary?q=${encodeURIComponent(sample.term)}`} className="mt-4 block rounded-xl border border-white/10 bg-ink-900/60 p-4 transition-colors hover:border-pulse-400/30">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Contoh istilah</span>
          <span className="mt-1 block font-display text-lg font-semibold text-white">{sample.term}</span>
          <span className="mt-0.5 block text-xs text-slate-400">
            EN {sample.en} · <i className="text-pulse-300">{sample.la}</i>
          </span>
          <span className="mt-2 line-clamp-2 block text-sm leading-relaxed text-slate-400">{sample.definition}</span>
        </Link>
      )}
    </div>
  );
}

/** Bagian Home: setiap fitur belajar ditampilkan dengan cuplikan visual yang bisa langsung dicoba. */
export default function LearningShowcase() {
  const progress = useProgress();
  const badges = evaluateBadges(progress);
  const earned = badges.filter((b) => b.earned).length;
  const best = progress.quizAttempts.reduce((m, a) => Math.max(m, a.pct ?? 0), 0);

  return (
    <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {/* 3D & hotspot */}
      <Tile
        className="md:col-span-2"
        icon={Box}
        eyebrow="3D Explorer"
        title="Kenali setiap bagian, langsung di model 3D"
        text="Putar dan perbesar model anatomi asli. Klik nomor untuk menyorot bagian organ, baca fungsinya, atau buka mode transparan dan potongan untuk melihat ke dalam."
        to={`/organ/${heart.id}`}
        cta="Buka 3D Explorer"
      >
        <div className="relative mx-auto aspect-[4/3] max-w-xl overflow-hidden rounded-2xl border border-white/5 bg-[radial-gradient(60%_70%_at_50%_45%,rgba(251,113,133,0.14),transparent_70%)] sm:aspect-[16/8]">
          <img src={organThumbnail(heart.id)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain p-3" />
          <FakeHotspot n={5} label="Aorta" className="left-[54%] top-[12%]" />
          <FakeHotspot n={3} label="Ventrikel Kiri" className="left-[56%] top-[62%]" />
          <FakeHotspot n={1} label="Atrium Kanan" className="left-[14%] top-[48%]" />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-ink-900/80 px-2.5 py-1.5 text-xs text-slate-300">
            <Layers className="h-3.5 w-3.5 text-pulse-300" aria-hidden="true" /> Transparan · Potongan
          </span>
        </div>
      </Tile>

      {/* AR */}
      <Tile icon={ScanLine} eyebrow="WebAR" title="Organ muncul di atas kartu" text="Cetak kartu marker, scan QR-nya, lalu arahkan kamera HP." to="/ar" cta="Buka AR Scanner">
        <div className="relative mx-auto mt-4 aspect-[4/3] max-w-xs">
          <img src={assetUrl('/images/marker-card-preview.webp')} alt="" loading="lazy" className="absolute inset-x-0 bottom-0 w-full rotate-[-6deg] rounded-xl shadow-2xl brightness-75" />
          <img src={organThumbnail(heart.id)} alt="" loading="lazy" className="absolute left-[8%] top-[-14%] w-[46%] animate-float drop-shadow-[0_24px_25px_rgba(0,0,0,0.7)]" />
        </div>
      </Tile>

      {/* animasi */}
      <Tile icon={Wind} eyebrow="Animasi" title="Paru mengembang, jantung berdenyut" to={`/organ/${lungs.id}`} cta="Putar animasi">
        <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-gradient-to-b from-sky-400/10 to-transparent">
          <img src={organThumbnail(lungs.id)} alt="" loading="lazy" className="h-[88%] w-auto origin-top animate-breathe object-contain" />
          <span className="absolute right-3 top-3 rounded-md bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">Ilustrasi</span>
        </div>
      </Tile>

      {/* sehat vs sakit */}
      <Tile icon={GitCompareArrows} eyebrow="Sehat vs Sakit" title="Lihat perubahan akibat penyakit" to={`/compare?organ=${liver.id}`} cta="Bandingkan">
        <div className="grid aspect-[4/3] grid-cols-2 gap-2">
          {[false, true].map((cond) => (
            <div key={String(cond)} className={cn('relative grid place-items-center rounded-2xl bg-ink-900/60 ring-1', cond ? 'ring-rose-400/25' : 'ring-emerald-400/25')}>
              <img src={cond ? conditionImage(liver.id) : organThumbnail(liver.id)} alt={cond ? 'Ilustrasi sirosis pada model 3D hati' : 'Model 3D hati sehat'} width={800} height={600} loading="lazy" className="w-[115%] max-w-none -translate-y-3 object-contain" />
              <span className={cn('absolute bottom-2 rounded-full px-2 py-0.5 text-[11px] font-semibold', cond ? 'bg-rose-400/15 text-rose-200' : 'bg-emerald-400/15 text-emerald-200')}>
                {cond ? 'Sirosis' : 'Sehat'}
              </span>
            </div>
          ))}
        </div>
      </Tile>

      {/* glosarium */}
      <Tile icon={BookA} eyebrow="Glosarium" title={`${GLOSSARY.length} istilah medis`} text="Indonesia, Inggris, dan Latin dalam satu pencarian." to="/glossary" cta="Buka glosarium">
        <GlossarySearch />
      </Tile>

      {/* narasi */}
      <Tile icon={AudioLines} eyebrow="Narasi suara" title="Dengarkan, sambil membaca subtitle" text="Kecepatan 0.75×, 1×, atau 1.25×. Transkrip selalu tersedia." to="/organ/brain" cta="Coba narasi">
        <div className="flex h-24 items-center justify-center gap-1.5 rounded-2xl bg-ink-900/60" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <span key={i} className="w-1.5 origin-center animate-eq rounded-full bg-gradient-to-t from-pulse-500 to-tealx-300" style={{ height: `${30 + ((i * 37) % 60)}%`, animationDelay: `${(i % 7) * -0.15}s` }} />
          ))}
        </div>
      </Tile>

      {/* kuis & badge */}
      <Tile
        className="md:col-span-2"
        icon={ClipboardCheck}
        eyebrow="Kuis & badge"
        title="Uji pemahaman, kumpulkan badge"
        text="Pilihan ganda per organ dan mode Tebak Bagian Organ, lengkap dengan pembahasan. Progres tersimpan di perangkat Anda tanpa login."
        to="/quiz"
        cta={progress.quizAttempts.length ? 'Lanjutkan kuis' : 'Mulai kuis'}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <dl className="grid flex-none grid-cols-3 gap-3 sm:w-72">
            {[
              [`${earned}/${badges.length}`, 'Badge'],
              [String(progress.quizAttempts.length), 'Kuis'],
              [progress.quizAttempts.length ? `${best}%` : '–', 'Terbaik'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <dt className="text-[11px] text-slate-400">{l}</dt>
                <dd className="mt-0.5 font-display text-xl font-bold text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <ul className="flex flex-wrap gap-2" aria-label="Badge">
            {badges.map((b) => (
              <li
                key={b.id}
                title={`${b.title}${b.earned ? ' (diraih)' : ''}: ${b.description}`}
                className={cn(
                  'grid h-11 w-11 place-items-center rounded-xl border',
                  b.earned ? 'border-amber-300/40 bg-gradient-to-br from-amber-300/25 to-rose-400/15 text-amber-200' : 'border-white/10 bg-white/[0.02] text-slate-600',
                )}
              >
                <b.icon className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">
                  {b.title} {b.earned ? '(diraih)' : '(belum diraih)'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Tile>
    </div>
  );
}
