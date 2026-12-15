import { useId } from 'react';

/**
 * Ilustrasi vektor bergaya (bukan citra medis) untuk setiap organ.
 * `condition` (opsional) menampilkan penanda konseptual dari data `comparison.visual`.
 */
const SHAPES = {
  heart: (f, s) => (
    <>
      <path d="M60 36 L60 74" stroke="#60a5fa" strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M86 70 C80 50 76 36 72 26" stroke="#3b82f6" strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M104 66 C100 40 112 24 130 26 C146 28 148 46 144 62" stroke="#e11d48" strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M100 60 C70 40 34 58 40 100 C45 140 90 165 112 182 C132 160 166 130 162 95 C158 62 126 50 100 60 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M92 66 C98 92 96 122 112 178" stroke={s} strokeWidth="1.6" fill="none" opacity=".55" />
      <path d="M78 80 C82 100 88 120 94 132 M128 76 C126 98 122 114 116 130" stroke="#fecdd3" strokeWidth="2.2" fill="none" opacity=".75" strokeLinecap="round" />
      <ellipse cx="68" cy="86" rx="22" ry="18" fill="#ffffff" opacity=".08" />
    </>
  ),
  lungs: (f, s) => (
    <>
      <rect x="95" y="18" width="10" height="52" rx="5" fill="#e2e8f0" opacity=".9" />
      <path d="M100 68 L78 92 M100 68 L122 92" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" />
      <path d="M92 60 C70 55 40 85 36 130 C33 160 45 178 70 175 C88 172 94 160 94 140 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M108 60 C130 55 160 85 164 130 C167 160 155 178 130 175 C118 173 110 165 112 150 C120 140 118 128 108 122 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M78 92 L66 110 M78 92 L80 120 M66 110 L54 124 M66 110 L68 136 M122 92 L134 112 M122 92 L120 120 M134 112 L146 128 M134 112 L132 140" stroke="#f1f5f9" strokeWidth="2.4" strokeLinecap="round" opacity=".6" />
      <path d="M40 120 C55 118 75 112 92 104 M110 110 C130 116 148 120 162 120" stroke={s} strokeWidth="1.4" opacity=".5" fill="none" />
    </>
  ),
  kidneys: (f, s) => (
    <>
      <path d="M70 50 C40 50 30 90 38 120 C45 150 75 155 82 130 C86 115 74 105 78 90 C82 75 92 50 70 50 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M130 50 C160 50 170 90 162 120 C155 150 125 155 118 130 C114 115 126 105 122 90 C118 75 108 50 130 50 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M76 108 C86 130 92 160 96 192 M124 108 C114 130 108 160 104 192" stroke="#fde68a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M52 78 C60 84 64 92 66 100 M50 110 C58 108 66 108 72 106 M148 78 C140 84 136 92 134 100 M150 110 C142 108 134 108 128 106" stroke="#ede9fe" strokeWidth="2" opacity=".6" fill="none" strokeLinecap="round" />
      <path d="M100 40 L100 180" stroke="#e11d48" strokeWidth="6" opacity=".55" strokeLinecap="round" />
      <path d="M100 96 L80 98 M100 96 L120 98" stroke="#e11d48" strokeWidth="3.5" opacity=".7" />
    </>
  ),
  liver: (f, s) => (
    <>
      <path d="M30 80 C40 50 110 40 170 55 C185 60 180 80 165 90 C140 110 110 140 80 150 C50 155 25 120 30 80 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M120 50 C115 80 110 110 104 136" stroke={s} strokeWidth="2" fill="none" opacity=".7" />
      <ellipse cx="94" cy="146" rx="9" ry="14" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.5" transform="rotate(-20 94 146)" />
      <path d="M52 92 C64 98 74 108 82 122 M140 66 C150 70 158 74 164 80" stroke="#fffbeb" strokeWidth="2" opacity=".45" fill="none" strokeLinecap="round" />
    </>
  ),
  brain: (f, s) => (
    <>
      <path d="M40 110 C30 70 70 35 110 40 C150 40 175 70 170 105 C168 130 150 140 130 138 C115 150 90 150 75 140 C55 140 42 130 40 110 Z" fill={f} stroke={s} strokeWidth="2" />
      <ellipse cx="136" cy="146" rx="24" ry="14" fill={f} stroke={s} strokeWidth="2" opacity=".95" />
      <path d="M116 142 C114 156 112 168 110 182" stroke={s} strokeWidth="10" strokeLinecap="round" opacity=".85" />
      <path d="M60 80 C70 70 80 76 88 66 M96 56 C104 66 116 60 124 70 M134 62 C140 74 152 76 156 90 M54 106 C66 98 80 104 92 96 M100 86 C110 96 124 92 134 102 M70 124 C82 116 96 122 108 114 M120 118 C132 112 146 116 156 108" stroke="#fdf4ff" strokeWidth="2.2" fill="none" opacity=".55" strokeLinecap="round" />
      <path d="M92 50 C96 80 98 100 96 130" stroke={s} strokeWidth="1.6" fill="none" opacity=".5" />
    </>
  ),
  stomach: (f, s) => (
    <>
      <path d="M80 10 C80 20 78 28 75 32" stroke="#fdba74" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M75 30 C80 50 70 60 60 80 C45 115 60 160 105 165 C145 168 170 140 160 115 C155 100 140 100 130 110 C120 120 105 120 100 100 C95 80 105 55 95 30 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M160 118 C172 124 178 134 178 152" stroke="#fca5a5" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M70 90 C84 96 92 110 92 128 M64 116 C78 126 90 140 110 148 M80 64 C86 74 88 84 86 96" stroke="#fff7ed" strokeWidth="2" opacity=".5" fill="none" strokeLinecap="round" />
    </>
  ),
  intestines: (f, s) => (
    <>
      <path d="M50 170 L50 60 C50 45 60 40 75 40 L125 40 C140 40 150 45 150 60 L150 160 C150 175 140 180 112 182 L104 196" stroke="#f9a8d4" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M50 170 L50 60 C50 45 60 40 75 40 L125 40 C140 40 150 45 150 60 L150 160" stroke="#fdf2f8" strokeWidth="1.5" strokeDasharray="2 9" fill="none" opacity=".6" />
      <path d="M72 70 C130 60 130 92 76 90 C34 100 132 112 80 120 C40 130 132 140 90 150 C66 156 60 166 52 172" stroke={f} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M72 70 C130 60 130 92 76 90 C34 100 132 112 80 120 C40 130 132 140 90 150" stroke={s} strokeWidth="1.2" fill="none" opacity=".5" />
      <path d="M48 176 C46 184 48 190 52 194" stroke="#fbcfe8" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  pancreas: (f, s) => (
    <>
      <path d="M40 70 C14 80 14 140 46 152 C60 156 70 150 74 144" stroke="#fda4af" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M30 110 C30 90 55 85 70 92 C100 105 140 80 175 75 C185 74 188 86 178 90 C145 100 110 125 75 128 C50 132 30 128 30 110 Z" fill={f} stroke={s} strokeWidth="2" />
      <path d="M44 112 C80 112 120 96 174 82" stroke="#fef9c3" strokeWidth="2" strokeDasharray="4 4" fill="none" opacity=".8" />
      <circle cx="120" cy="98" r="3" fill="#fff" opacity=".7" />
      <circle cx="146" cy="88" r="2.5" fill="#fff" opacity=".7" />
      <circle cx="92" cy="110" r="2.5" fill="#fff" opacity=".7" />
    </>
  ),
};

function Mark({ m }) {
  switch (m.type) {
    case 'plaque':
      return <circle cx={m.x} cy={m.y} r={m.r} fill="#fde68a" stroke="#f59e0b" strokeWidth="1.5" />;
    case 'spot':
      return <circle cx={m.x} cy={m.y} r={m.r} fill="#0f172a" opacity=".7" stroke="#475569" />;
    case 'nodule':
      return <circle cx={m.x} cy={m.y} r={m.r} fill="#fcd34d" opacity=".85" stroke="#92400e" strokeWidth="1.2" />;
    case 'lesion':
      return <circle cx={m.x} cy={m.y} r={m.r} fill="#1e1b4b" opacity=".75" stroke="#a855f7" strokeDasharray="3 3" strokeWidth="1.5" />;
    case 'ulcer':
      return (
        <g>
          <circle cx={m.x} cy={m.y} r={m.r + 3} fill="#ef4444" opacity=".35" />
          <circle cx={m.x} cy={m.y} r={m.r} fill="#7f1d1d" stroke="#fecaca" strokeWidth="1" />
        </g>
      );
    case 'polyp':
      return <circle cx={m.x} cy={m.y} r={m.r} fill="#be123c" stroke="#fecdd3" strokeWidth="1.2" />;
    case 'scar':
    default:
      return <path d={`M${m.x - m.r} ${m.y} l${m.r / 2} -${m.r / 1.5} l${m.r / 2} ${m.r * 1.3} l${m.r / 2} -${m.r * 1.3} l${m.r / 2} ${m.r / 1.5}`} stroke="#e2e8f0" strokeWidth="2" fill="none" opacity=".85" />;
  }
}

export default function OrganIllustration({ organ, condition = false, className = 'h-full w-full', title }) {
  const uid = useId().replace(/:/g, '');
  const visual = organ.comparison?.visual;
  const accent = organ.accent;
  const tint = condition && visual?.tint ? visual.tint : accent;
  const shrink = condition && visual?.shrink ? visual.shrink : 1;
  const draw = SHAPES[organ.id];
  const label = title ?? `Ilustrasi ${condition ? 'kondisi gangguan' : ''} ${organ.name}`.replace(/\s+/g, ' ');

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id={`fill-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tint} stopOpacity="0.95" />
          <stop offset="1" stopColor={tint} stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={accent} stopOpacity="0.35" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill={`url(#glow-${uid})`} />
      <g transform={`translate(${100 - 100 * shrink} ${100 - 100 * shrink}) scale(${shrink})`}>
        {draw ? draw(`url(#fill-${uid})`, condition ? '#cbd5e1' : '#a5f3fc') : <circle cx="100" cy="100" r="60" fill={`url(#fill-${uid})`} />}
        {condition && visual?.marks?.map((m, i) => <Mark key={i} m={m} />)}
      </g>
    </svg>
  );
}
