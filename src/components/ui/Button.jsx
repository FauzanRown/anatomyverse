import { Link } from 'react-router-dom';
import { cn } from '../../utils/text.js';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-pulse-400 to-tealx-400 text-ink-950 shadow-[0_8px_30px_-8px_rgba(34,211,238,0.6)] hover:brightness-110 hover:shadow-[0_10px_40px_-6px_rgba(34,211,238,0.7)]',
  secondary: 'border border-white/15 bg-white/5 text-white hover:border-pulse-400/50 hover:bg-pulse-400/10',
  ghost: 'text-slate-300 hover:bg-white/5 hover:text-white',
  danger: 'border border-rose-400/40 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-13 px-7 text-base gap-2.5 rounded-xl',
  icon: 'h-10 w-10 rounded-xl justify-center',
};

/**
 * Tombol serbaguna. Gunakan `to` untuk navigasi internal, `href` untuk tautan eksternal,
 * atau `onClick` untuk aksi. Tombol hanya-ikon WAJIB memberi `aria-label`.
 */
export default function Button({ to, href, variant = 'primary', size = 'md', className, children, icon: Icon, iconRight: IconRight, ...props }) {
  const classes = cn(
    'inline-flex items-center justify-center font-semibold whitespace-nowrap transition-all duration-200 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98]',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  const content = (
    <>
      {Icon && <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'} aria-hidden="true" />}
      {children}
      {IconRight && <IconRight className="h-4 w-4" aria-hidden="true" />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} target="_blank" rel="noreferrer" {...props}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  );
}
