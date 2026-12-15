import { Link } from 'react-router-dom';

export function LogoMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ee8fa" />
          <stop offset="1" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0b1733" stroke="rgba(255,255,255,0.08)" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="url(#logo-g)" strokeWidth="3" />
      <ellipse cx="32" cy="32" rx="26" ry="9" fill="none" stroke="url(#logo-g)" strokeWidth="2" opacity=".65" transform="rotate(-30 32 32)" />
      <path d="M32 22c-4 4-4 16 0 20m0-20c4 4 4 16 0 20" fill="none" stroke="#7ee8fa" strokeWidth="1.6" opacity=".8" />
      <circle cx="32" cy="32" r="4.5" fill="url(#logo-g)" />
    </svg>
  );
}

export default function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="group flex items-center gap-2.5" aria-label="AnatomyVerse — ke beranda">
      <LogoMark />
      <span className="font-display text-[17px] font-bold tracking-[0.14em] text-white">
        ANATOMY<span className="text-gradient">VERSE</span>
      </span>
    </Link>
  );
}
