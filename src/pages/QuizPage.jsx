import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, ClipboardList, Puzzle, RotateCcw, Trash2 } from 'lucide-react';
import QuizRunner from '../features/quiz/QuizRunner.jsx';
import { buildMcqQuiz, buildPartsQuiz } from '../features/quiz/quizEngine.js';
import { getOrgan, ORGANS } from '../data/organs/index.js';
import { evaluateBadges } from '../services/badges.js';
import { loadState, recordQuizAttempt, resetProgress } from '../services/storage.js';
import { useProgress } from '../hooks/useProgress.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import Button from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/States.jsx';
import { cn } from '../utils/text.js';

const MODES = [
  { id: 'mcq', title: 'Kuis Pilihan Ganda', text: 'Soal konsep tentang struktur, fungsi, dan penyakit organ.', icon: ClipboardList },
  { id: 'parts', title: 'Tebak Bagian Organ', text: 'Tebak nama bagian organ berdasarkan fungsinya.', icon: Puzzle },
];

export default function QuizPage() {
  useDocumentTitle('Quiz & Badge');
  const [params] = useSearchParams();
  const initialOrgan = getOrgan(params.get('organ'))?.id ?? 'all';
  const [mode, setMode] = useState('mcq');
  const [organId, setOrganId] = useState(initialOrgan);
  const [session, setSession] = useState(null); // { questions, key }
  const [newBadges, setNewBadges] = useState([]);
  const progress = useProgress();
  const badges = useMemo(() => evaluateBadges(progress), [progress]);

  const start = () => {
    const questions = mode === 'mcq' ? buildMcqQuiz(organId) : buildPartsQuiz(organId);
    setNewBadges([]);
    setSession({ questions, key: Date.now() });
  };

  const finish = (score, total) => {
    const before = new Set(evaluateBadges(loadState()).filter((b) => b.earned).map((b) => b.id));
    const after = recordQuizAttempt({ mode, organId, score, total });
    setNewBadges(evaluateBadges(after).filter((b) => b.earned && !before.has(b.id)));
  };

  const title = `${MODES.find((m) => m.id === mode).title} · ${organId === 'all' ? 'Semua organ' : getOrgan(organId).name}`;

  if (session) {
    return (
      <div className="container-av max-w-3xl py-10">
        <QuizRunner
          key={session.key}
          title={title}
          questions={session.questions}
          onFinish={finish}
          onRestart={start}
          onExit={() => setSession(null)}
          newBadges={newBadges}
        />
      </div>
    );
  }

  return (
    <div className="container-av py-12">
      <header className="max-w-3xl">
        <span className="eyebrow">Quiz & Gamification</span>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Uji pemahaman anatomi Anda</h1>
        <p className="mt-4 text-slate-400">Skor dan badge tersimpan di perangkat ini (LocalStorage) — tanpa akun dan tanpa dikirim ke server.</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="card-av p-6" aria-labelledby="setup-title">
          <h2 id="setup-title" className="text-lg font-semibold">1. Pilih mode</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Mode kuis">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                onClick={() => setMode(m.id)}
                className={cn('rounded-2xl border p-4 text-left transition-all', mode === m.id ? 'border-pulse-400/50 bg-pulse-400/10' : 'border-white/10 bg-white/[0.02] hover:border-white/20')}
              >
                <m.icon className="h-6 w-6 text-pulse-300" aria-hidden="true" />
                <p className="mt-3 font-semibold text-white">{m.title}</p>
                <p className="mt-1 text-sm text-slate-400">{m.text}</p>
              </button>
            ))}
          </div>

          <h2 className="mt-8 text-lg font-semibold">2. Pilih organ</h2>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Organ">
            {[{ id: 'all', name: 'Semua organ (acak)' }, ...ORGANS].map((o) => {
              const best = progress.bestScores[`${mode}:${o.id}`];
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={organId === o.id}
                  onClick={() => setOrganId(o.id)}
                  className={cn('rounded-xl border px-3.5 py-2 text-sm font-medium transition-all', organId === o.id ? 'border-pulse-400/50 bg-pulse-400/15 text-white' : 'border-white/10 text-slate-300 hover:border-white/20')}
                >
                  {o.name}
                  {best !== undefined && <span className="ml-1.5 text-xs text-tealx-300">{best}%</span>}
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
            <p className="text-sm text-slate-400">
              {mode === 'mcq' ? (organId === 'all' ? '10 soal acak' : '5 soal') : organId === 'all' ? '8 soal acak' : '6 soal'} · feedback langsung · pembahasan di akhir
            </p>
            <Button onClick={start} size="lg">
              Mulai kuis
            </Button>
          </div>
        </section>

        <aside className="space-y-6">
          <section className="card-av p-6" aria-labelledby="badges-title">
            <div className="flex items-center justify-between">
              <h2 id="badges-title" className="text-lg font-semibold">Badge pencapaian</h2>
              <span className="text-sm text-slate-400">
                {badges.filter((b) => b.earned).length}/{badges.length}
              </span>
            </div>
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {badges.map((b) => {
                const Icon = b.icon ?? Award;
                return (
                  <li key={b.id} className={cn('flex flex-col items-center rounded-xl border p-3 text-center', b.earned ? 'border-amber-300/30 bg-amber-300/[0.06]' : 'border-white/5 opacity-50')} title={b.description}>
                    <span className={cn('grid h-10 w-10 place-items-center rounded-full', b.earned ? 'bg-gradient-to-br from-amber-300 to-orange-400 text-ink-950' : 'bg-white/10 text-slate-500')}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-2 text-xs font-semibold text-white">{b.title}</p>
                    <p className="mt-0.5 text-[10px] leading-tight text-slate-500">{b.description}</p>
                    <span className="sr-only">{b.earned ? 'sudah diraih' : 'belum diraih'}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card-av p-6" aria-labelledby="history-title">
            <h2 id="history-title" className="text-lg font-semibold">Riwayat skor</h2>
            {progress.quizAttempts.length === 0 ? (
              <EmptyState className="mt-4 border-0 bg-transparent py-6 shadow-none" title="Belum ada riwayat" message="Selesaikan kuis pertama Anda untuk melihat skor di sini." />
            ) : (
              <ul className="mt-4 divide-y divide-white/5">
                {progress.quizAttempts.slice(0, 6).map((a) => (
                  <li key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-slate-300">
                      {a.mode === 'mcq' ? 'Pilihan ganda' : 'Tebak bagian'} · {a.organId === 'all' ? 'Semua' : getOrgan(a.organId)?.name}
                      <span className="block text-xs text-slate-500">{new Date(a.date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    </span>
                    <span className={cn('font-mono font-semibold', a.pct >= 80 ? 'text-emerald-300' : 'text-slate-300')}>
                      {a.score}/{a.total}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Hapus seluruh progres, skor, dan badge di perangkat ini?')) resetProgress();
              }}
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-rose-300 hover:text-rose-200"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Reset semua progres
            </button>
          </section>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Organ yang dipelajari: {progress.visitedOrgans.length}/{ORGANS.length}
          </p>
        </aside>
      </div>
    </div>
  );
}
