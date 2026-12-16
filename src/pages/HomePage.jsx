import { ArrowRight, CheckCircle2, Hand, Layers3, MousePointerClick, ScanLine, Smartphone } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import HeroModel from '../features/anatomy/HeroModel.jsx';
import MarkerCardsPromo from '../features/ar-scanner/MarkerCardsPromo.jsx';
import LearningShowcase from '../features/home/LearningShowcase.jsx';
import { ORGANS } from '../data/organs/index.js';
import { useInView } from '../hooks/useInView.js';
import { cn } from '../utils/text.js';
import Reveal from '../components/ui/Reveal.jsx';
import ContinueLearning from '../components/ContinueLearning.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const TOTAL_HOTSPOTS = ORGANS.reduce((n, o) => n + o.hotspots.length, 0);

const STEPS = [
  { icon: MousePointerClick, title: 'Pilih organ', text: 'Buka Explore Anatomy dan pilih organ yang ingin dipelajari — jantung, paru-paru, ginjal, dan lainnya.' },
  { icon: Smartphone, title: 'Scan marker', text: 'Tekan Scan AR, izinkan kamera, lalu arahkan ke gambar marker yang sudah dicetak atau ditampilkan di layar lain.' },
  { icon: Hand, title: 'Eksplorasi organ', text: 'Putar dan perbesar organ, sentuh hotspot, dengarkan narasi, lalu uji pemahaman lewat kuis.' },
];

export default function HomePage() {
  useDocumentTitle(null);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden" aria-labelledby="hero-title">
        <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]" aria-hidden="true" />
        <div className="container-av relative grid grid-cols-1 items-center gap-10 pb-16 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pb-24 lg:pt-16">
          <div className="animate-fade-up">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-pulse-400 shadow-[0_0_10px_#22d3ee]" /> WebAR · 3D · Edukasi Anatomi
            </span>
            <h1 id="hero-title" className="mt-6 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl xl:text-7xl">
              Explore The <span className="text-gradient">Human Body</span> in 3D
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              AnatomyVerse adalah platform belajar anatomi interaktif berbasis Augmented Reality. Jelajahi organ tubuh manusia dalam 3D, sentuh setiap bagiannya, dengarkan narasi, dan bawa organ ke dunia nyata.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to="/organ/heart" size="lg" iconRight={ArrowRight}>
                Start Exploring
              </Button>
              <Button to="/explore" size="lg" variant="secondary" icon={Layers3}>
                Explore Anatomy
              </Button>
            </div>
            <dl className="mt-10 grid max-w-sm grid-cols-2 gap-4">
              {[
                [String(ORGANS.length), 'Organ utama'],
                [String(TOTAL_HOTSPOTS), 'Hotspot interaktif'],
              ].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <dt className="text-xs text-slate-400">{l}</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-full bg-pulse-400/10 blur-3xl" aria-hidden="true" />
            <HeroModel />
          </div>
        </div>
      </section>

      {/* INTRO */}
      <Reveal as="section" className="container-av py-16" aria-labelledby="intro-title">
        <div className="card-av grid gap-10 overflow-hidden p-8 sm:p-10 lg:grid-cols-2">
          <div>
            <span className="eyebrow">Tentang aplikasi</span>
            <h2 id="intro-title" className="mt-4 text-3xl font-semibold sm:text-4xl">
              Belajar anatomi dari sudut pandang yang belum pernah Anda lihat
            </h2>
          </div>
          <div className="space-y-4 text-slate-300">
            <p className="leading-relaxed">
              Gambar dua dimensi di buku sering membuat letak dan hubungan antar-organ sulit dibayangkan. AnatomyVerse menghadirkan organ dalam ruang tiga dimensi yang bisa diputar dari segala arah, lengkap dengan materi berbahasa Indonesia dan istilah medis bahasa Inggris.
            </p>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {['Materi terstruktur per organ', 'Referensi sumber medis', 'Progres tersimpan lokal', 'Responsif untuk ponsel & tablet'].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-tealx-400" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      {/* CARA BELAJAR */}
      <section className="container-av py-16" aria-labelledby="learn-title">
        <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Cara belajar"
            title="Satu organ, banyak cara belajar"
            id="learn-title"
            description="Visual, spasial, auditori, dan praktik — setiap fitur saling melengkapi. Coba langsung dari sini."
          />
          <Button to="/explore" variant="secondary" iconRight={ArrowRight}>
            Lihat {ORGANS.length} organ
          </Button>
        </Reveal>
        <Reveal delay={120} threshold={0.08}>
          <LearningShowcase />
        </Reveal>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="section-band scroll-mt-20 py-20" aria-labelledby="how-title">
        <div className="container-av">
          <Reveal>
            <SectionHeading eyebrow="How it works" title="Tiga langkah menuju AR" id="how-title" description="Siapkan marker sekali, lalu gunakan kapan saja." />
          </Reveal>
          <HowSteps />
          <Reveal delay={200} className="mt-10 flex justify-center gap-3">
            <Button to="/about#guide" variant="secondary">
              Baca panduan AR
            </Button>
            <Button to="/ar" icon={ScanLine}>
              Coba AR Scanner
            </Button>
          </Reveal>
        </div>
      </section>

      <Reveal threshold={0.1}>
        <MarkerCardsPromo />
      </Reveal>

      {/* CTA */}
      <Reveal as="section" className="container-av py-16" aria-labelledby="cta-title">
        <div className="relative overflow-hidden rounded-3xl border border-pulse-400/20 bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 p-10 text-center sm:p-14">
          <div className="grid-bg absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-pulse-400/20 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <h2 id="cta-title" className="mx-auto max-w-2xl text-3xl font-semibold sm:text-4xl">
              Siap menjelajahi tubuh manusia dari dalam?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-300">Tidak perlu akun. Pilih organ pertama Anda dan mulai belajar sekarang.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/explore" size="lg" iconRight={ArrowRight}>
                Mulai Belajar
              </Button>
              <Button to="/quiz" size="lg" variant="secondary">
                Uji Pengetahuan
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
      <ContinueLearning />
    </>
  );
}

/** Tiga langkah dengan animasi: muncul berurutan saat terlihat, cahaya berjalan di garis, ikon menyala bergantian. */
function HowSteps() {
  const [ref, inView] = useInView();
  return (
    <ol ref={ref} className="relative mt-14 grid gap-6 md:grid-cols-3">
      <div className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-pulse-400/40 to-transparent md:block" aria-hidden="true">
        {inView && <span className="step-comet" />}
      </div>
      {STEPS.map((s, i) => (
        <li
          key={s.title}
          className={cn('relative text-center', inView ? 'animate-fade-up' : 'opacity-0')}
          style={{ animationDelay: inView ? `${i * 150}ms` : undefined }}
        >
          <span
            className={cn(
              'relative mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-pulse-400/30 bg-ink-850 text-pulse-300 shadow-[0_0_30px_-8px_rgba(34,211,238,0.6)]',
              inView && 'step-pulse',
            )}
            style={{ animationDelay: `${i * 1.44}s` }}
          >
            <s.icon className="h-7 w-7" aria-hidden="true" />
            <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-gradient-to-r from-pulse-400 to-tealx-400 text-xs font-bold text-ink-950">{i + 1}</span>
          </span>
          <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-400">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
