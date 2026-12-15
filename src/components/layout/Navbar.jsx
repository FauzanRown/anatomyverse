import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ScanLine, X } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import Button from '../ui/Button.jsx';
import { NAV_LINKS } from './navLinks.js';
import { cn } from '../../utils/text.js';

function linkClass({ isActive }) {
  return cn(
    'relative whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'text-white' : 'text-slate-400 hover:text-white',
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const renderLink = (l, mobile = false) => {
    const cls = mobile
      ? 'block rounded-xl px-4 py-3 text-base font-medium text-slate-200 hover:bg-white/5'
      : undefined;
    if (l.hash) {
      const active = location.pathname === '/' && location.hash === '#how-it-works';
      return (
        <Link key={l.to} to={l.to} className={cls ?? linkClass({ isActive: active })}>
          {l.label}
        </Link>
      );
    }
    return (
      <NavLink
        key={l.to}
        to={l.to}
        end={l.end}
        className={mobile ? ({ isActive }) => cn(cls, isActive && 'bg-pulse-400/10 text-pulse-300') : (p) => cn(linkClass({ isActive: p.isActive && !(l.end && location.hash) }))}
      >
        {({ isActive }) => (
          <>
            {l.label}
            {!mobile && isActive && !(l.end && location.hash) && (
              <span className="absolute inset-x-3 -bottom-[3px] h-0.5 rounded-full bg-gradient-to-r from-pulse-400 to-tealx-400" />
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        scrolled ? 'border-b border-white/10 bg-ink-900/80 backdrop-blur-xl' : 'border-b border-transparent',
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-pulse-400 focus:px-3 focus:py-2 focus:text-ink-950">
        Lewati ke konten utama
      </a>
      <nav className="container-av flex h-16 items-center justify-between gap-4" aria-label="Navigasi utama">
        <Logo />
        <div className="hidden items-center gap-1 xl:flex">{NAV_LINKS.map((l) => renderLink(l))}</div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <Button to="/ar" size="sm" icon={ScanLine}>
              AR Scanner
            </Button>
          </div>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white xl:hidden"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 bg-ink-950/95 backdrop-blur-xl xl:hidden animate-fade-up">
          <div className="container-av flex flex-col gap-1 py-6">
            {NAV_LINKS.map((l) => renderLink(l, true))}
            <Button to="/ar" icon={ScanLine} className="mt-4 w-full">
              Buka AR Scanner
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
