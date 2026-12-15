import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Cog, HeartPulse, Layers } from 'lucide-react';
import { getOrgan } from '../../data/organs/index.js';
import { cn } from '../../utils/text.js';

export const INFO_TABS = [
  { id: 'structure', label: 'Anatomy Structure', icon: Layers },
  { id: 'function', label: 'Function', icon: Activity },
  { id: 'how-it-works', label: 'How It Works', icon: Cog },
  { id: 'diseases', label: 'Diseases', icon: HeartPulse },
];

/** Tab informasi organ dengan pola ARIA tabs (panah kiri/kanan untuk berpindah). */
export default function OrganInfoTabs({ organ, activeTab, onTabChange }) {
  const refs = useRef({});
  const c = organ.content;

  const onKeyDown = (e, index) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % INFO_TABS.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + INFO_TABS.length) % INFO_TABS.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = INFO_TABS.length - 1;
    onTabChange(INFO_TABS[next].id);
    refs.current[INFO_TABS[next].id]?.focus();
  };

  return (
    <div className="card-av overflow-hidden">
      <div role="tablist" aria-label="Informasi organ" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-white/10 p-2">
        {INFO_TABS.map((tab, i) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[tab.id] = el;
              }}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all',
                selected ? 'bg-gradient-to-r from-pulse-400/20 to-tealx-400/10 text-white ring-1 ring-pulse-400/40' : 'text-slate-400 hover:bg-white/5 hover:text-white',
              )}
            >
              <tab.icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} tabIndex={0} className="p-5 sm:p-6 animate-fade-up" key={activeTab}>
        {activeTab === 'structure' && (
          <div className="space-y-5">
            <Block title="Lokasi organ">{c.location}</Block>
            <Block title="Struktur anatomi">{c.structure}</Block>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-pulse-300">Bagian-bagian organ</h4>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {c.parts.map((p) => (
                  <li key={p.name} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <p className="text-sm font-semibold text-white">{p.name}</p>
                    <p className="mt-1 text-sm text-slate-400">{p.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'function' && (
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-pulse-300">Fungsi utama</h4>
            <ul className="mt-3 space-y-2.5">
              {c.functions.map((f, i) => (
                <li key={f.title} className="flex gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-pulse-400/15 text-xs font-bold text-pulse-300">{i + 1}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{f.title}</p>
                    <p className="mt-0.5 text-sm text-slate-400">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'how-it-works' && (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-pulse-300">Mekanisme kerja</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{c.mechanism.intro}</p>
              <ol className="relative mt-4 space-y-4 border-l border-pulse-400/25 pl-6">
                {c.mechanism.steps.map((s, i) => (
                  <li key={s.title} className="relative">
                    <span className="absolute -left-[33px] grid h-5 w-5 place-items-center rounded-full bg-ink-900 text-[10px] font-bold text-pulse-300 ring-2 ring-pulse-400/50">{i + 1}</span>
                    <p className="text-sm font-semibold text-white">{s.title}</p>
                    <p className="mt-0.5 text-sm text-slate-400">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-pulse-300">Hubungan dengan organ lain</h4>
              <ul className="mt-3 grid gap-2">
                {c.relations.map((r) => {
                  const other = getOrgan(r.organId);
                  return (
                    <li key={r.organId}>
                      <Link to={`/organ/${r.organId}`} className="group flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3 hover:border-pulse-400/30">
                        <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: other?.accent }} />
                        <span className="flex-1 text-sm text-slate-300">
                          <span className="font-semibold text-white">{other?.name}: </span>
                          {r.text}
                        </span>
                        <ArrowRight className="mt-0.5 h-4 w-4 text-slate-500 group-hover:text-pulse-300" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'diseases' && (
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-pulse-300">Gangguan & penyakit terkait</h4>
            <ul className="grid gap-2.5">
              {c.diseases.map((dz) => (
                <li key={dz.name} className="rounded-xl border border-white/5 bg-white/[0.03] p-3.5">
                  <p className="text-sm font-semibold text-white">{dz.name}</p>
                  <p className="mt-1 text-sm text-slate-400">{dz.description}</p>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">Informasi ini untuk edukasi, bukan diagnosis. Konsultasikan keluhan kesehatan kepada tenaga kesehatan.</p>
            <Link to={`/compare?organ=${organ.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-pulse-300 hover:text-pulse-200">
              Bandingkan organ sehat vs {organ.comparison.condition.toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function Block({ title, children }) {
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-pulse-300">{title}</h4>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{children}</p>
    </div>
  );
}
