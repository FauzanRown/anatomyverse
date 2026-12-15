import { Link } from 'react-router-dom';
import Logo from '../ui/Logo.jsx';
import { ORGANS } from '../../data/organs/index.js';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-ink-950/60">
      <div className="container-av grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Platform edukasi anatomi tubuh manusia berbasis 3D dan WebAR. Tanpa login, langsung belajar dari browser.
          </p>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-500">
            Konten bersifat edukatif dan tidak menggantikan diagnosis, saran, atau pengobatan dari tenaga kesehatan.
          </p>
        </div>
        <FooterCol title="Belajar">
          <FooterLink to="/explore">Explore Anatomy</FooterLink>
          <FooterLink to="/compare">Sehat vs Sakit</FooterLink>
          <FooterLink to="/quiz">Quiz & Badge</FooterLink>
          <FooterLink to="/ar">AR Scanner</FooterLink>
          <FooterLink to="/glossary">Glosarium</FooterLink>
        </FooterCol>
        <FooterCol title="Organ">
          {ORGANS.slice(0, 4).map((o) => (
            <FooterLink key={o.id} to={`/organ/${o.id}`}>{o.name}</FooterLink>
          ))}
        </FooterCol>
        <FooterCol title="Informasi">
          <FooterLink to="/about">Tentang AnatomyVerse</FooterLink>
          <FooterLink to="/about#guide">Panduan AR</FooterLink>
          <FooterLink to="/about#requirements">Persyaratan Perangkat</FooterLink>
          <FooterLink to="/about#references">Referensi Ilmiah</FooterLink>
        </FooterCol>
      </div>
      <div className="border-t border-white/5">
        <div className="container-av flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} AnatomyVerse. Proyek edukasi.</p>
          <p>Dibangun dengan React, Three.js & MindAR.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }) {
  return (
    <div>
      <h3 className="text-sm font-semibold tracking-wide text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <li>
      <Link to={to} className="text-sm text-slate-400 transition-colors hover:text-pulse-300">
        {children}
      </Link>
    </li>
  );
}
