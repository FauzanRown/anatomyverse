import { useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Lightbulb, RotateCcw, Trophy, X, XCircle } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { getOrgan } from '../../data/organs/index.js';
import { QUIZ_PASS_THRESHOLD } from '../../data/quiz.js';
import { cn } from '../../utils/text.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizRunner({ title, questions, onFinish, onRestart, onExit, newBadges = [] }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // indeks opsi yang dipilih
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const q = questions[index];
  const chosen = answers[index];
  const answered = chosen !== undefined;
  const score = answers.filter((a, i) => a === questions[i].answer).length;

  const choose = (i) => {
    if (answered) return;
    const next = [...answers];
    next[index] = i;
    setAnswers(next);
  };

  const nextQuestion = () => {
    setShowHint(false);
    if (index + 1 < questions.length) setIndex(index + 1);
    else {
      setDone(true);
      onFinish?.(score, questions.length);
    }
  };

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    const passed = score / questions.length >= QUIZ_PASS_THRESHOLD;
    return (
      <div className="space-y-6 animate-fade-up">
        <div className="card-av relative overflow-hidden p-8 text-center">
          <div className="absolute -top-20 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-pulse-400/20 blur-3xl" aria-hidden="true" />
          <Trophy className={cn('relative mx-auto h-12 w-12', passed ? 'text-amber-300' : 'text-slate-400')} aria-hidden="true" />
          <h2 className="relative mt-4 text-2xl font-semibold">Skor akhir</h2>
          <p className="relative mt-2 font-display text-6xl font-bold text-white">
            {score}
            <span className="text-2xl text-slate-500">/{questions.length}</span>
          </p>
          <p className="relative mt-2 text-lg text-pulse-300">{pct}%</p>
          <p className="relative mt-3 text-slate-300">{pct === 100 ? 'Sempurna! Anda menguasai materi ini.' : passed ? 'Hebat! Pemahaman Anda sudah sangat baik.' : 'Terus belajar — baca kembali materinya lalu coba lagi.'}</p>
          {newBadges.length > 0 && (
            <div className="relative mt-5 inline-flex flex-wrap justify-center gap-2" aria-live="polite">
              {newBadges.map((b) => (
                <span key={b.id} className="rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-sm font-semibold text-amber-100">
                  🏅 Badge baru: {b.title}
                </span>
              ))}
            </div>
          )}
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={onRestart} icon={RotateCcw}>
              Ulangi kuis
            </Button>
            <Button onClick={onExit} variant="secondary">
              Pilih kuis lain
            </Button>
          </div>
        </div>

        <section aria-labelledby="review-title">
          <h3 id="review-title" className="text-lg font-semibold">Pembahasan jawaban</h3>
          <ol className="mt-4 space-y-3">
            {questions.map((qq, i) => {
              const ok = answers[i] === qq.answer;
              return (
                <li key={qq.id} className={cn('card-av p-5', ok ? 'ring-1 ring-emerald-400/20' : 'ring-1 ring-rose-400/20')}>
                  <div className="flex items-start gap-3">
                    {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-label="Benar" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-label="Salah" />}
                    <div className="flex-1">
                      <p className="font-semibold text-white">
                        {i + 1}. {qq.question}
                      </p>
                      {qq.clue && <p className="mt-1 text-sm italic text-slate-400">"{qq.clue}"</p>}
                      <p className="mt-2 text-sm">
                        <span className="text-slate-500">Jawaban Anda: </span>
                        <span className={ok ? 'text-emerald-300' : 'text-rose-300'}>{qq.options[answers[i]]}</span>
                        {!ok && (
                          <>
                            <span className="text-slate-500"> · Benar: </span>
                            <span className="text-emerald-300">{qq.options[qq.answer]}</span>
                          </>
                        )}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">{qq.explanation}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    );
  }

  const organ = getOrgan(q.organId);
  const progress = ((index + (answered ? 1 : 0)) / questions.length) * 100;
  return (
    <div className="card-av overflow-hidden">
      <div className="border-b border-white/10 p-5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <p className="font-semibold text-white">{title}</p>
          <button type="button" onClick={onExit} className="text-slate-400 hover:text-white">
            Keluar
          </button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Progres kuis" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index + (answered ? 1 : 0)}>
            <div className="h-full rounded-full bg-gradient-to-r from-pulse-400 to-tealx-400 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="font-mono text-xs text-slate-400">
            {index + 1}/{questions.length}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7" key={q.id}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pulse-300">{organ?.name}</p>
        <h2 className="mt-2 text-xl font-semibold leading-snug sm:text-2xl">{q.question}</h2>
        {q.clue && <p className="mt-3 rounded-xl border-l-4 border-pulse-400 bg-pulse-400/[0.06] p-4 text-slate-200">"{q.clue}"</p>}
        {q.hint && !answered && (
          <div className="mt-3">
            {showHint ? (
              <p className="text-sm text-slate-400">Petunjuk: {q.hint}</p>
            ) : (
              <button type="button" onClick={() => setShowHint(true)} className="inline-flex items-center gap-1.5 text-sm text-amber-200 hover:text-amber-100">
                <Lightbulb className="h-4 w-4" aria-hidden="true" /> Tampilkan petunjuk
              </button>
            )}
          </div>
        )}

        <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Pilihan jawaban">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.answer;
            const isChosen = i === chosen;
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={isChosen}
                disabled={answered}
                onClick={() => choose(i)}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition-all sm:text-base',
                  !answered && 'border-white/10 bg-white/[0.03] hover:border-pulse-400/40 hover:bg-pulse-400/[0.06]',
                  answered && isCorrect && 'border-emerald-400/50 bg-emerald-400/10',
                  answered && isChosen && !isCorrect && 'border-rose-400/50 bg-rose-400/10',
                  answered && !isCorrect && !isChosen && 'border-white/5 opacity-60',
                )}
              >
                <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold', answered && isCorrect ? 'bg-emerald-400 text-ink-950' : answered && isChosen ? 'bg-rose-400 text-ink-950' : 'bg-white/10 text-slate-300')}>
                  {answered && isCorrect ? <Check className="h-4 w-4" /> : answered && isChosen ? <X className="h-4 w-4" /> : LETTERS[i]}
                </span>
                <span className="text-slate-100">{opt}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div role="status" className={cn('mt-5 rounded-xl border p-4 animate-fade-up', chosen === q.answer ? 'border-emerald-400/30 bg-emerald-400/[0.08]' : 'border-rose-400/30 bg-rose-400/[0.08]')}>
            <p className={cn('font-semibold', chosen === q.answer ? 'text-emerald-200' : 'text-rose-200')}>{chosen === q.answer ? 'Benar!' : 'Kurang tepat.'}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{q.explanation}</p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">Skor sementara: {score}</p>
          <Button onClick={nextQuestion} disabled={!answered} iconRight={ArrowRight}>
            {index + 1 < questions.length ? 'Soal berikutnya' : 'Lihat hasil'}
          </Button>
        </div>
      </div>
    </div>
  );
}
