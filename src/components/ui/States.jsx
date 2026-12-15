import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { cn } from '../../utils/text.js';

export function Spinner({ className, label = 'Memuat…' }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-sm text-slate-300', className)}>
      <Loader2 className="h-5 w-5 animate-spin text-pulse-400" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function LoadingState({ label = 'Memuat konten…', className }) {
  return (
    <div className={cn('flex min-h-40 items-center justify-center', className)}>
      <Spinner label={label} />
    </div>
  );
}

export function EmptyState({ title, message, action, icon: Icon = Inbox, className }) {
  return (
    <div className={cn('card-av flex flex-col items-center gap-3 px-6 py-12 text-center', className)}>
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5">
        <Icon className="h-7 w-7 text-pulse-300" aria-hidden="true" />
      </span>
      <h3 className="text-lg font-semibold">{title}</h3>
      {message && <p className="max-w-md text-sm text-slate-400">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = 'Terjadi kesalahan', message, action, className }) {
  return (
    <div role="alert" className={cn('flex flex-col items-center gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-6 py-8 text-center', className)}>
      <AlertTriangle className="h-8 w-8 text-rose-300" aria-hidden="true" />
      <h3 className="text-lg font-semibold text-rose-50">{title}</h3>
      {message && <p className="max-w-md text-sm text-rose-100/80">{message}</p>}
      {action}
    </div>
  );
}

export function Notice({ tone = 'info', title, children, icon: Icon, className }) {
  const tones = {
    info: 'border-pulse-400/25 bg-pulse-400/[0.07] text-slate-200',
    warn: 'border-amber-400/30 bg-amber-400/[0.08] text-amber-50',
    danger: 'border-rose-400/30 bg-rose-500/10 text-rose-50',
    success: 'border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-50',
  };
  return (
    <div className={cn('flex gap-3 rounded-xl border p-4 text-sm', tones[tone], className)}>
      {Icon && <Icon className="mt-0.5 h-5 w-5 shrink-0 opacity-90" aria-hidden="true" />}
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
}
