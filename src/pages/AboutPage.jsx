import { useEffect, useState } from 'react';
import { BookMarked, Camera, CheckCircle2, Cpu, ExternalLink, FolderCog, Globe, Goal, HelpCircle, Loader2, Smartphone, Users, XCircle } from 'lucide-react';
import { ORGANS } from '../data/organs/index.js';
import { REFERENCES } from '../data/references.js';
import { TEAM, PROJECT_INFO } from '../data/team.js';
import { AR_CONFIG, assetUrl } from '../config/assets.js';
import { checkAsset } from '../services/assetService.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import Button from '../components/ui/Button.jsx';
import { Notice } from '../components/ui/States.jsx';

const GOALS = [
  'Membantu siswa dan mahasiswa memahami letak, bentuk, dan fungsi organ secara spasial.',
  'Menyediakan media belajar anatomi yang dapat diakses gratis dari browser tanpa instalasi dan tanpa akun.',
  'Menggabungkan pembelajaran visual (3D/AR), auditori (narasi), dan evaluasi (kuis) dalam satu platform.',
  'Meningkatkan literasi kesehatan melalui pengenalan penyakit, faktor risiko, dan pencegahan.',
];

const AR_STEPS = [
  'Buka halaman AR Scanner dari menu atau tombol "Scan AR" pada kartu organ.',
  'Unduh dan cetak kartu marker (PDF di halaman AR Scanner), atau tampilkan gambar marker di layar perangkat lain.',
  'Tekan "Start AR", lalu izinkan akses kamera ketika browser meminta.',
  'Arahkan kamera belakang ke marker hingga status berubah menjadi "Terdeteksi".',
  'Atur ukuran, rotasi, dan kemiringan model menggunakan panel kontrol di bagian bawah.',
  'Tekan "Stop kamera" untuk mematikan kamera atau "Kembali" untuk keluar.',
];

export default function AboutPage() {
  useDocumentTitle('About & Guide');
  return (
    <div className="container-av py-12">
      <header className="max-w-3xl">
        <span className="eyebrow">About & Guide</span>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Tentang AnatomyVerse</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-300">
          AnatomyVerse adalah platform edukasi anatomi tubuh manusia berbasis WebAR. Pengguna dapat menjelajahi organ dalam bentuk 3D, membaca dan mendengarkan materi, melihat simulasi ilustratif, serta menguji pemahaman — semuanya langsung dari browser tanpa login.
        </p>
      </header>

      <nav aria-label="Daftar isi" className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4">
        {[['goals', 'Tujuan'], ['guide', 'Cara menggunakan AR'], ['requirements', 'Persyaratan'], ['assets', 'Status aset'], ['references', 'Referensi'], ['team', 'Tim']].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="shrink-0 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300 hover:border-pulse-400/40 hover:text-white">
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Section id="goals" icon={Goal} title="Tujuan aplikasi">
          <ul className="space-y-3">
            {GOALS.map((g) => (
              <li key={g} className="flex gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tealx-400" aria-hidden="true" /> {g}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="guide" icon={Camera} title="Cara menggunakan AR">
          <ol className="space-y-3">
            {AR_STEPS.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm text-slate-300">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pulse-400/15 text-xs font-bold text-pulse-300">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <Button to="/ar" size="sm" className="mt-5">
            Buka AR Scanner
          </Button>
        </Section>

        <Section id="requirements" icon={Smartphone} title="Persyaratan perangkat & browser" className="lg:col-span-2">
          <div className="grid gap-4 md:grid-cols-3">
            <Req icon={Globe} title="Browser">
              Chrome / Edge 90+, Safari iOS 15+, Firefox 90+. Web Speech API (narasi sintesis) paling baik di Chrome, Edge, dan Safari.
            </Req>
            <Req icon={Camera} title="Kamera & koneksi">
              Kamera belakang untuk AR. Halaman harus dibuka melalui <strong>HTTPS</strong> (atau localhost) agar browser mengizinkan akses kamera.
            </Req>
            <Req icon={Cpu} title="Perangkat">
              Mendukung WebGL. Disarankan RAM ≥ 3 GB untuk AR. Viewer 3D berjalan di desktop, tablet, dan smartphone.
            </Req>
          </div>
        </Section>

        <AssetStatusSection />

        <Section id="references" icon={BookMarked} title="Referensi ilmiah" className="lg:col-span-2">
          <ol className="grid gap-3 md:grid-cols-2">
            {Object.entries(REFERENCES).map(([id, r]) => (
              <li key={id} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-sm text-slate-400">
                {r.author} <em className="text-slate-200">{r.title}</em>. {r.publisher}.
                {r.url && (
                  <a href={r.url} target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center gap-0.5 text-pulse-300 hover:underline">
                    Tautan <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    <span className="sr-only">(membuka tab baru)</span>
                  </a>
                )}
              </li>
            ))}
          </ol>
          <Notice tone="info" icon={HelpCircle} className="mt-5">
            Konten AnatomyVerse disusun untuk tujuan edukasi umum dan tidak menggantikan konsultasi, diagnosis, atau pengobatan oleh tenaga kesehatan. Disarankan konten ditinjau oleh reviewer medis sebelum digunakan secara formal.
          </Notice>
        </Section>

        <Section id="team" icon={Users} title="Tim pengembang" className="lg:col-span-2">
          <p className="mb-4 text-sm text-slate-500">
            Data di bawah adalah placeholder — ubah di <code className="rounded bg-white/10 px-1">src/data/team.js</code>.
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((m) => (
              <li key={m.name} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-pulse-400/30 to-tealx-400/20 font-display text-lg font-bold text-white">{m.initials}</span>
                <p className="mt-3 font-semibold text-white">{m.name}</p>
                <p className="text-sm text-slate-400">{m.role}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-5 grid gap-2 text-sm text-slate-400 sm:grid-cols-3">
            <div><dt className="text-slate-500">Institusi</dt><dd className="text-slate-200">Universitas Ahmad Dahlan</dd></div>
            <div><dt className="text-slate-500">Pembimbing / reviewer</dt><dd className="text-slate-200">{PROJECT_INFO.advisor}</dd></div>
            <div><dt className="text-slate-500">Kontak</dt><dd className="text-slate-200">{PROJECT_INFO.contact}</dd></div>
          </dl>
        </Section>
      </div>
    </div>
  );
}

function AssetStatusSection() {
  const [rows, setRows] = useState(null);
  const [targets, setTargets] = useState(null);

  useEffect(() => {
    let alive = true;
    checkAsset(assetUrl(AR_CONFIG.targetsFile)).then((ok) => alive && setTargets(ok));
    Promise.all(
      ORGANS.map(async (o) => ({
        organ: o,
        model: await checkAsset(assetUrl(o.assets.model.src)),
        marker: await checkAsset(assetUrl(o.assets.ar.markerImage)),
        audio: await checkAsset(assetUrl(`${o.assets.audio.basePath}/overview.mp3`)),
      })),
    ).then((r) => alive && setRows(r));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Section id="assets" icon={FolderCog} title="Status aset & konfigurasi konten" className="lg:col-span-2">
      <p className="text-sm text-slate-400">
        Konten organ, hotspot, dan path aset diatur di <code className="rounded bg-white/10 px-1">src/data/organs/*.js</code>; konfigurasi umum di <code className="rounded bg-white/10 px-1">src/config/assets.js</code>. Tabel ini memeriksa file yang benar-benar tersedia di server.
      </p>
      <p className="mt-3 flex items-center gap-2 text-sm text-slate-300">
        <StatusIcon ok={targets} /> File marker gabungan <code className="rounded bg-white/10 px-1">{AR_CONFIG.targetsFile}</code>
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="sr-only">Status ketersediaan aset per organ</caption>
          <thead className="text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-2 pr-3">Organ</th>
              <th className="py-2 pr-3">Model GLB</th>
              <th className="py-2 pr-3">Gambar marker</th>
              <th className="py-2 pr-3">Audio rekaman (overview)</th>
              <th className="py-2">Hotspot</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-300">
            {(rows ?? ORGANS.map((organ) => ({ organ }))).map((r) => (
              <tr key={r.organ.id}>
                <td className="py-2.5 pr-3 font-medium text-white">{r.organ.name}</td>
                <td className="py-2.5 pr-3"><StatusCell ok={r.model} path={r.organ.assets.model.src} fallback="placeholder" /></td>
                <td className="py-2.5 pr-3"><StatusCell ok={r.marker} path={r.organ.assets.ar.markerImage} /></td>
                <td className="py-2.5 pr-3"><StatusCell ok={r.audio} path={`${r.organ.assets.audio.basePath}/overview.mp3`} fallback="Web Speech" /></td>
                <td className="py-2.5">{r.organ.hotspots.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function StatusIcon({ ok }) {
  if (ok === null || ok === undefined) return <Loader2 className="h-4 w-4 animate-spin text-slate-500" aria-label="Memeriksa" />;
  return ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-label="Tersedia" /> : <XCircle className="h-4 w-4 text-rose-400" aria-label="Belum tersedia" />;
}

function StatusCell({ ok, path, fallback }) {
  return (
    <span className="flex items-center gap-2" title={path}>
      <StatusIcon ok={ok} />
      <span className="text-xs">{ok === undefined ? '…' : ok ? 'Tersedia' : fallback ? `Belum (fallback: ${fallback})` : 'Belum tersedia'}</span>
    </span>
  );
}

function Section({ id, icon: Icon, title, children, className }) {
  return (
    <section id={id} className={`card-av min-w-0 scroll-mt-24 p-6 sm:p-7 ${className ?? ''}`} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="flex items-center gap-2.5 text-xl font-semibold">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-pulse-400/15 text-pulse-300">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Req({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
      <p className="flex items-center gap-2 font-semibold text-white">
        <Icon className="h-4 w-4 text-pulse-300" aria-hidden="true" /> {title}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{children}</p>
    </div>
  );
}
