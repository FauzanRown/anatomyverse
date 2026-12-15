import { cn } from '../../utils/text.js';

const TONES = {
  cyan: 'border-pulse-400/30 bg-pulse-400/10 text-pulse-300',
  teal: 'border-tealx-400/30 bg-tealx-400/10 text-tealx-300',
  amber: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  rose: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
  green: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  slate: 'border-white/10 bg-white/5 text-slate-300',
};

export default function Badge({ tone = 'slate', className, children, icon: Icon }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold', TONES[tone], className)}>
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {children}
    </span>
  );
}
