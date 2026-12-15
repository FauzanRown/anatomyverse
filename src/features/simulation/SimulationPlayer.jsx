import { useCallback, useEffect, useRef, useState } from 'react';
import { Info, Pause, Play, RotateCcw } from 'lucide-react';
import { recordSimulation } from '../../services/storage.js';
import { cn } from '../../utils/text.js';
import { SIMULATIONS } from './simulations.jsx';

/**
 * Pemutar simulasi ilustratif berbasis tahapan.
 * Setiap simulasi mendefinisikan `stages` (durasi & keterangan) dan `render({ stageIndex, t })`.
 */
export default function SimulationPlayer({ simulationId, className }) {
  const sim = SIMULATIONS[simulationId];
  const totalMs = sim.stages.reduce((n, s) => n + s.duration, 0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const elapsedRef = useRef(0);

  const tick = useCallback(
    (now) => {
      const dt = lastRef.current ? now - lastRef.current : 0;
      lastRef.current = now;
      elapsedRef.current = (elapsedRef.current + dt) % totalMs;
      setElapsed(elapsedRef.current);
      rafRef.current = requestAnimationFrame(tick);
    },
    [totalMs],
  );

  useEffect(() => {
    if (!playing) return undefined;
    lastRef.current = 0;
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, tick]);

  useEffect(() => {
    // reset saat ganti simulasi
    setPlaying(false);
    elapsedRef.current = 0;
    setElapsed(0);
  }, [simulationId]);

  const play = () => {
    recordSimulation(simulationId);
    setPlaying(true);
  };
  const reset = () => {
    setPlaying(false);
    elapsedRef.current = 0;
    setElapsed(0);
  };
  const jumpTo = (i) => {
    const start = sim.stages.slice(0, i).reduce((n, s) => n + s.duration, 0);
    elapsedRef.current = start;
    setElapsed(start);
  };

  let acc = 0;
  let stageIndex = 0;
  for (let i = 0; i < sim.stages.length; i += 1) {
    if (elapsed < acc + sim.stages[i].duration) {
      stageIndex = i;
      break;
    }
    acc += sim.stages[i].duration;
  }
  const stage = sim.stages[stageIndex];
  const t = Math.min(1, Math.max(0, (elapsed - acc) / stage.duration));

  return (
    <section className={cn('card-av overflow-hidden', className)} aria-labelledby={`sim-${simulationId}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pulse-300">Animation & Simulation</p>
          <h3 id={`sim-${simulationId}`} className="mt-1 text-xl font-semibold">{sim.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          {playing ? (
            <SimButton onClick={() => setPlaying(false)} icon={Pause} label="Pause" />
          ) : (
            <SimButton onClick={play} icon={Play} label="Play" primary />
          )}
          <SimButton onClick={reset} icon={RotateCcw} label="Reset" />
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative bg-ink-950/60 p-4">
          <div className="grid-bg absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative">{sim.render({ stageIndex, t, playing })}</div>
          <p className="relative mt-2 flex items-center gap-1.5 text-[11px] text-amber-200/90">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Ilustrasi edukatif sederhana (diperlambat) — bukan simulasi fisiologis yang akurat.
          </p>
        </div>
        <div className="flex flex-col p-5">
          <ol className="space-y-2" aria-label="Tahapan simulasi">
            {sim.stages.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-current={i === stageIndex ? 'step' : undefined}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all',
                    i === stageIndex ? 'border-pulse-400/40 bg-pulse-400/10' : 'border-white/5 bg-white/[0.02] hover:border-white/15',
                  )}
                >
                  <span className={cn('mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold', i === stageIndex ? 'bg-pulse-400 text-ink-950' : 'bg-white/10 text-slate-300')}>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{s.label}</span>
                    {i === stageIndex && <span className="mt-1 block text-sm leading-relaxed text-slate-300">{s.caption}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Progres siklus" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((elapsed / totalMs) * 100)}>
            <div className="h-full bg-gradient-to-r from-pulse-400 to-tealx-400" style={{ width: `${(elapsed / totalMs) * 100}%` }} />
          </div>
          <p className="sr-only" aria-live="polite">
            Tahap {stageIndex + 1}: {stage.label}
          </p>
        </div>
      </div>
    </section>
  );
}

function SimButton({ onClick, icon: Icon, label, primary }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-all',
        primary ? 'bg-gradient-to-r from-pulse-400 to-tealx-400 text-ink-950 hover:brightness-110' : 'border border-white/10 bg-white/5 text-white hover:bg-white/10',
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
