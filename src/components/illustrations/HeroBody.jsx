import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ORGAN_MAP } from '../../data/organs/index.js';

/**
 * Ilustrasi hero: siluet tubuh manusia bergaya hologram dengan organ yang dapat diklik.
 * Posisi organ disederhanakan untuk orientasi umum (bukan skala anatomi yang presisi).
 */
const ORGAN_SHAPES = [
  { id: 'brain', label: { x: 222, y: 52 }, anchor: { x: 172, y: 58 }, shape: <ellipse cx="150" cy="58" rx="27" ry="22" /> },
  { id: 'lungs', label: { x: 236, y: 178 }, anchor: { x: 188, y: 182 }, shape: <path d="M143 150 C125 146 104 168 103 205 C102 228 112 240 128 238 C140 236 145 226 145 212 Z M157 150 C175 146 196 168 197 205 C198 228 188 240 172 238 C166 237 160 232 160 224 C166 216 165 206 157 200 Z" /> },
  { id: 'heart', label: { x: 70, y: 214 }, anchor: { x: 150, y: 214 }, shape: <path d="M150 196 C140 190 128 196 131 210 C134 222 152 232 160 238 C168 228 178 216 174 204 C171 194 160 192 150 196 Z" /> },
  { id: 'liver', label: { x: 56, y: 262 }, anchor: { x: 112, y: 262 }, shape: <path d="M104 258 C108 246 140 242 168 248 C174 250 172 258 166 262 C152 272 136 284 120 288 C106 290 100 272 104 258 Z" /> },
  { id: 'stomach', label: { x: 240, y: 262 }, anchor: { x: 190, y: 270 }, shape: <path d="M168 252 C172 262 166 268 162 276 C156 292 164 306 182 306 C196 306 202 294 198 284 C196 276 190 276 186 280 C182 284 176 282 176 274 C176 266 180 258 176 250 Z" /> },
  { id: 'pancreas', label: { x: 240, y: 312 }, anchor: { x: 176, y: 306 }, shape: <path d="M128 306 C128 300 136 298 142 300 C154 304 168 298 182 296 C186 296 187 300 183 302 C170 306 156 314 142 315 C134 316 128 313 128 306 Z" /> },
  { id: 'kidneys', label: { x: 54, y: 322 }, anchor: { x: 114, y: 322 }, shape: <path d="M118 308 C108 308 106 322 108 332 C110 342 120 344 122 336 C123 330 119 326 121 320 C122 314 124 308 118 308 Z M182 308 C192 308 194 322 192 332 C190 342 180 344 178 336 C177 330 181 326 179 320 C178 314 176 308 182 308 Z" /> },
  { id: 'intestines', label: { x: 236, y: 360 }, anchor: { x: 186, y: 356 }, shape: <path d="M114 330 L114 372 C114 380 120 384 130 384 L170 384 C180 384 186 380 186 372 L186 330 C186 324 180 322 172 322 L128 322 C120 322 114 324 114 330 Z" /> },
];

export default function HeroBody() {
  const [active, setActive] = useState('heart');
  const navigate = useNavigate();
  const activeOrgan = ORGAN_MAP[active];

  return (
    <div className="relative mx-auto aspect-[300/560] w-full max-w-[420px]">
      {/* orbit dekoratif */}
      <div className="pointer-events-none absolute inset-[6%] rounded-full border border-pulse-400/10 animate-spin-slow" aria-hidden="true">
        <span className="absolute -top-1 left-1/2 h-2 w-2 rounded-full bg-pulse-400 shadow-[0_0_12px_#22d3ee]" />
      </div>
      <div className="pointer-events-none absolute inset-[18%] rounded-full border border-dashed border-tealx-400/10" aria-hidden="true" />

      <svg viewBox="0 30 300 560" className="relative h-full w-full animate-float" role="group" aria-label="Ilustrasi tubuh manusia — pilih organ untuk menjelajah">
        <defs>
          <linearGradient id="hero-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0.30" />
            <stop offset="1" stopColor="#14b8a6" stopOpacity="0.05" />
          </linearGradient>
          <filter id="hero-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="hero-scan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#67e8f9" stopOpacity="0" />
            <stop offset="0.5" stopColor="#67e8f9" stopOpacity="0.9" />
            <stop offset="1" stopColor="#67e8f9" stopOpacity="0" />
          </linearGradient>
          <pattern id="hero-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0 L0 0 0 10" fill="none" stroke="#67e8f9" strokeWidth="0.3" opacity="0.35" />
          </pattern>
        </defs>

        {/* siluet tubuh */}
        <g opacity="0.9" fill="url(#hero-body)" stroke="none">
          <g style={{ filter: 'drop-shadow(0 0 1.5px rgba(103,232,249,0.9))' }}>
            <ellipse cx="150" cy="64" rx="36" ry="44" />
            <rect x="134" y="96" width="32" height="40" rx="10" />
            <path d="M150 128 C190 128 222 134 232 152 C238 170 226 200 218 230 C212 262 206 300 208 340 L214 380 C190 396 110 396 86 380 L92 340 C94 300 88 262 82 230 C74 200 62 170 68 152 C78 134 110 128 150 128 Z" />
            <path d="M72 160 C58 220 50 270 46 330 L40 392" stroke="url(#hero-body)" strokeWidth="26" strokeLinecap="round" fill="none" />
            <path d="M228 160 C242 220 250 270 254 330 L260 392" stroke="url(#hero-body)" strokeWidth="26" strokeLinecap="round" fill="none" />
            <path d="M124 378 C120 450 118 520 116 600" stroke="url(#hero-body)" strokeWidth="40" strokeLinecap="round" fill="none" />
            <path d="M176 378 C180 450 182 520 184 600" stroke="url(#hero-body)" strokeWidth="40" strokeLinecap="round" fill="none" />
          </g>
          <ellipse cx="150" cy="64" rx="36" ry="44" fill="url(#hero-grid)" />
          <path d="M150 128 C190 128 222 134 232 152 C238 170 226 200 218 230 C212 262 206 300 208 340 L214 380 C190 396 110 396 86 380 L92 340 C94 300 88 262 82 230 C74 200 62 170 68 152 C78 134 110 128 150 128 Z" fill="url(#hero-grid)" />
        </g>

        {/* garis pindai */}
        <g aria-hidden="true" pointerEvents="none">
          <rect x="40" y="40" width="220" height="2" fill="url(#hero-scan)">
            <animate attributeName="y" values="40;600;40" dur="7s" repeatCount="indefinite" />
          </rect>
        </g>

        {/* organ interaktif */}
        {ORGAN_SHAPES.map((o) => {
          const organ = ORGAN_MAP[o.id];
          const isActive = active === o.id;
          return (
            <g
              key={o.id}
              role="link"
              tabIndex={0}
              aria-label={`${organ.name} (${organ.englishName}) — buka 3D Explorer`}
              className="cursor-pointer outline-none"
              onMouseEnter={() => setActive(o.id)}
              onFocus={() => setActive(o.id)}
              onClick={() => navigate(`/organ/${o.id}`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/organ/${o.id}`);
                }
              }}
            >
              <g
                fill={organ.accent}
                fillOpacity={isActive ? 0.95 : 0.55}
                stroke={isActive ? '#ffffff' : organ.accent}
                strokeWidth={isActive ? 1.5 : 0.8}
                filter={isActive ? 'url(#hero-glow)' : undefined}
                style={{ transition: 'all .25s ease' }}
              >
                {o.shape}
              </g>
              {isActive && (
                <g pointerEvents="none">
                  <line x1={o.anchor.x} y1={o.anchor.y} x2={o.label.x} y2={o.label.y} stroke="#67e8f9" strokeWidth="0.8" strokeDasharray="2 2" />
                  <circle cx={o.anchor.x} cy={o.anchor.y} r="2.5" fill="#67e8f9" />
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* label organ aktif */}
      <div className="glass pointer-events-none absolute bottom-[8%] left-1/2 w-[78%] -translate-x-1/2 rounded-2xl px-4 py-3 text-center" aria-live="polite">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-pulse-300">{activeOrgan.system}</p>
        <p className="mt-0.5 font-display text-lg font-semibold text-white">
          {activeOrgan.name} <span className="text-sm font-normal text-slate-400">({activeOrgan.englishName})</span>
        </p>
        <p className="mt-0.5 text-xs text-slate-400">Klik organ untuk membuka 3D Explorer</p>
      </div>
    </div>
  );
}
