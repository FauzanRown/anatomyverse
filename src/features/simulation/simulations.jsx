/**
 * Definisi simulasi ilustratif. Setiap simulasi: { title, stages[], render({stageIndex, t}) }.
 * Visual bersifat skematis untuk menjelaskan urutan proses, bukan pemodelan fisiologis.
 */

const ease = (x) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, x))) / 2;
const pulse = (x) => Math.sin(Math.PI * Math.min(1, Math.max(0, x)));

/** Interpolasi titik di sepanjang polyline. */
function along(points, s) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const len = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    segs.push(len);
    total += len;
  }
  let d = Math.min(1, Math.max(0, s)) * total;
  for (let i = 0; i < segs.length; i += 1) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? d / segs[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    d -= segs[i];
  }
  return points[points.length - 1];
}

function Particles({ path, count, t, color, r = 4, speed = 1 }) {
  return Array.from({ length: count }).map((_, i) => {
    const s = (i / count + t * speed) % 1;
    const [x, y] = along(path, s);
    return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.9} />;
  });
}

const pts = (str) => str.split(' ').map((p) => p.split(',').map(Number));
const d = (points) => `M${points.map((p) => p.join(' ')).join(' L')}`;

/* ------------------------------------------------------------------ JANTUNG */
const HEART_BLUE = {
  vein: pts('115,4 115,86'),
  av: pts('115,86 115,220'),
  out: pts('115,220 182,196 195,162 195,6'),
};
const HEART_RED = {
  vein: pts('305,4 305,86'),
  av: pts('305,86 305,220'),
  out: pts('305,220 238,196 225,162 225,6'),
};

function Valve({ x1, x2, y, open, label, labelX, anchor = 'middle' }) {
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={open ? '#34d399' : '#94a3b8'} strokeWidth="4" strokeDasharray={open ? '6 10' : 'none'} strokeLinecap="round" />
      {label && (
        <text x={labelX ?? (x1 + x2) / 2} y={y - 6} fontSize="9" fill={open ? '#6ee7b7' : '#94a3b8'} textAnchor={anchor}>
          {label} {open ? '(buka)' : '(tutup)'}
        </text>
      )}
    </g>
  );
}

function Chamber({ x, y, w, h, scale, fill, label }) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      <rect x={x} y={y} width={w} height={h} rx="22" fill={fill} fillOpacity="0.28" stroke={fill} strokeWidth="2" />
      <text x={cx} y={cy + 4} fontSize="11" fill="#e2e8f0" textAnchor="middle" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

const heartSim = {
  title: 'Siklus Jantung & Aliran Darah',
  stages: [
    { id: 'diastole', label: 'Diastol — pengisian', duration: 2200, caption: 'Seluruh ruang jantung relaksasi. Darah dari vena kava (biru) dan vena pulmonalis (merah) mengisi atrium lalu mengalir ke ventrikel melalui katup trikuspid dan mitral yang terbuka.' },
    { id: 'atrial-systole', label: 'Sistol atrium', duration: 1200, caption: 'Nodus SA memicu kontraksi atrium untuk mendorong sisa darah ke ventrikel.' },
    { id: 'ventricular-systole', label: 'Sistol ventrikel', duration: 2000, caption: 'Ventrikel berkontraksi: katup trikuspid & mitral menutup, katup pulmonal & aorta membuka. Darah biru ke paru-paru, darah merah ke aorta.' },
    { id: 'relaxation', label: 'Relaksasi ventrikel', duration: 1200, caption: 'Ventrikel relaksasi, katup pulmonal & aorta menutup untuk mencegah aliran balik. Siklus berulang.' },
  ],
  render({ stageIndex, t }) {
    const atriaScale = stageIndex === 1 ? 1 - 0.14 * pulse(t) : 1;
    const ventScale = stageIndex === 2 ? 1 - 0.16 * pulse(t) : stageIndex === 3 ? 0.98 + 0.02 * ease(t) : 1;
    const avOpen = stageIndex === 0 || stageIndex === 1;
    const slOpen = stageIndex === 2;
    return (
      <svg viewBox="0 0 420 330" className="h-auto w-full" role="img" aria-label="Diagram skematis empat ruang jantung dan arah aliran darah">
        <rect x="106" y="0" width="18" height="52" rx="9" fill="#3b82f6" fillOpacity="0.25" />
        <rect x="296" y="0" width="18" height="52" rx="9" fill="#e11d48" fillOpacity="0.25" />
        <rect x="186" y="4" width="18" height="160" rx="9" fill="#3b82f6" fillOpacity="0.25" />
        <rect x="216" y="4" width="18" height="160" rx="9" fill="#e11d48" fillOpacity="0.25" />
        <Chamber x={55} y={50} w={120} h={72} scale={atriaScale} fill="#60a5fa" label="Atrium kanan" />
        <Chamber x={55} y={162} w={120} h={118} scale={ventScale} fill="#3b82f6" label="Ventrikel kanan" />
        <Chamber x={245} y={50} w={120} h={72} scale={atriaScale} fill="#fb7185" label="Atrium kiri" />
        <Chamber x={245} y={162} w={120} h={118} scale={ventScale} fill="#e11d48" label="Ventrikel kiri" />
        <line x1="210" y1="172" x2="210" y2="286" stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="3" />
        <Valve x1={85} x2={145} y={146} open={avOpen} label="Trikuspid" />
        <Valve x1={275} x2={335} y={146} open={avOpen} label="Mitral" />
        <Valve x1={186} x2={204} y={168} open={slOpen} />
        <Valve x1={216} x2={234} y={168} open={slOpen} />
        <text x="210" y="324" fontSize="10" fill={slOpen ? '#6ee7b7' : '#94a3b8'} textAnchor="middle" fontWeight="600">
          Katup pulmonal & aorta: {slOpen ? 'buka' : 'tutup'}
        </text>
        {(stageIndex === 0 || stageIndex === 3) && (
          <>
            <Particles path={HEART_BLUE.vein} count={4} t={t} color="#60a5fa" />
            <Particles path={HEART_RED.vein} count={4} t={t} color="#fb7185" />
          </>
        )}
        {(stageIndex === 0 || stageIndex === 1) && (
          <>
            <Particles path={HEART_BLUE.av} count={stageIndex === 1 ? 6 : 3} t={t} color="#60a5fa" speed={stageIndex === 1 ? 1.6 : 1} />
            <Particles path={HEART_RED.av} count={stageIndex === 1 ? 6 : 3} t={t} color="#fb7185" speed={stageIndex === 1 ? 1.6 : 1} />
          </>
        )}
        {stageIndex === 2 && (
          <>
            <Particles path={HEART_BLUE.out} count={7} t={t} color="#60a5fa" speed={1.5} />
            <Particles path={HEART_RED.out} count={7} t={t} color="#fb7185" speed={1.5} />
          </>
        )}
        <text x="115" y="304" fontSize="9.5" fill="#93c5fd" textAnchor="middle">vena kava ↓ masuk · ke paru-paru ↑</text>
        <text x="305" y="304" fontSize="9.5" fill="#fda4af" textAnchor="middle">vena pulmonalis ↓ masuk · ke aorta ↑</text>
      </svg>
    );
  },
};

/* ------------------------------------------------------------------ PARU */
const lungsSim = {
  title: 'Inspirasi & Ekspirasi',
  stages: [
    { id: 'inspiration', label: 'Inspirasi', duration: 2600, caption: 'Diafragma berkontraksi dan bergerak turun, otot interkostal eksternal mengangkat rusuk. Volume rongga dada membesar, tekanan di paru turun, udara masuk.' },
    { id: 'hold-in', label: 'Akhir inspirasi', duration: 700, caption: 'Paru terisi udara; di alveolus O₂ berdifusi ke darah dan CO₂ dari darah ke alveolus.' },
    { id: 'expiration', label: 'Ekspirasi', duration: 3000, caption: 'Diafragma dan otot interkostal relaksasi. Elastisitas paru membuat volume mengecil, tekanan naik, udara keluar (pada napas tenang terjadi secara pasif).' },
    { id: 'hold-out', label: 'Akhir ekspirasi', duration: 700, caption: 'Volume paru kembali ke posisi istirahat sebelum siklus berikutnya.' },
  ],
  render({ stageIndex, t }) {
    const v = stageIndex === 0 ? ease(t) : stageIndex === 1 ? 1 : stageIndex === 2 ? 1 - ease(t) : 0;
    // titik kontrol kubah diafragma: turun (mendatar) saat inspirasi, mengikuti dasar paru
    const domeC = 218 + 32 * v;
    const ribShift = 8 * v;
    const airPathIn = pts('210,5 210,95 160,128');
    const airPathIn2 = pts('210,5 210,95 260,128');
    const direction = stageIndex === 0 ? 1 : stageIndex === 2 ? -1 : 0;
    return (
      <svg viewBox="0 0 420 300" className="h-auto w-full" role="img" aria-label="Diagram skematis paru-paru dan diafragma saat bernapas">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} stroke="#94a3b8" strokeOpacity="0.3" strokeWidth="3" fill="none">
            <path d={`M${200 - 15} ${82 + i * 30} C ${120 - ribShift} ${70 + i * 30} ${70 - ribShift} ${110 + i * 30} ${62 - ribShift} ${140 + i * 30}`} />
            <path d={`M${220 + 15} ${82 + i * 30} C ${300 + ribShift} ${70 + i * 30} ${350 + ribShift} ${110 + i * 30} ${358 + ribShift} ${140 + i * 30}`} />
          </g>
        ))}
        <g transform={`translate(150 80) scale(${1 + 0.08 * v} ${1 + 0.16 * v}) translate(-150 -80)`}>
          <path d="M195 85 C160 70 95 105 88 170 C84 210 100 232 135 228 C165 225 180 210 185 190 Z" fill="#38bdf8" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="2" />
        </g>
        <g transform={`translate(270 80) scale(${1 + 0.08 * v} ${1 + 0.16 * v}) translate(-270 -80)`}>
          <path d="M225 85 C260 70 325 105 332 170 C336 210 320 232 285 228 C262 226 248 214 240 198 C252 186 248 172 232 166 Z" fill="#38bdf8" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="2" />
        </g>
        <rect x="203" y="5" width="14" height="92" rx="7" fill="#e2e8f0" fillOpacity="0.5" />
        <path d="M210 95 L160 128 M210 95 L260 128" stroke="#e2e8f0" strokeOpacity="0.5" strokeWidth="9" strokeLinecap="round" />
        {direction !== 0 && (
          <>
            <Particles path={direction > 0 ? airPathIn : [...airPathIn].reverse()} count={5} t={t} color="#a5f3fc" r={3.5} speed={1.3} />
            <Particles path={direction > 0 ? airPathIn2 : [...airPathIn2].reverse()} count={5} t={t} color="#a5f3fc" r={3.5} speed={1.3} />
          </>
        )}
        <path d={`M40 275 C 130 ${domeC} 290 ${domeC} 380 275`} stroke="#f472b6" strokeWidth="5" fill="none" strokeLinecap="round" />
        <text x="380" y="297" fontSize="10" fill="#f9a8d4" textAnchor="end">Diafragma {v > 0.5 ? '(kontraksi, turun)' : '(relaksasi, kubah naik)'}</text>
        <text x="14" y="20" fontSize="10" fill="#a5f3fc">{direction > 0 ? 'Udara masuk ↓' : direction < 0 ? 'Udara keluar ↑' : 'Jeda'}</text>
        <g transform="translate(372 40)">
          <rect x="0" y="0" width="14" height="110" rx="7" fill="#ffffff" fillOpacity="0.08" />
          <rect x="0" y={110 - 30 - 70 * v} width="14" height={30 + 70 * v} rx="7" fill="#22d3ee" fillOpacity="0.7" />
          <text x="7" y="126" fontSize="9" fill="#94a3b8" textAnchor="middle">Volume</text>
        </g>
      </svg>
    );
  },
};

/* ------------------------------------------------------------------ GINJAL */
const K = {
  afferent: pts('10,58 100,85'),
  efferent: pts('100,85 112,128 228,128'),
  filtrate: pts('100,85 136,96 150,92'),
  proximal: pts('150,92 165,84 180,98 195,84 212,96 230,90'),
  loop: pts('230,90 240,110 240,258 270,258 270,120 290,104 330,104'),
  duct: pts('330,104 330,300'),
};
const LEGEND = [
  ['#60a5fa', 'Air (H₂O)'],
  ['#facc15', 'Glukosa'],
  ['#c084fc', 'Urea'],
  ['#ef4444', 'Sel darah'],
  ['#34d399', 'Ion H⁺/K⁺'],
];

function Dots({ items }) {
  return items.map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="4" fill={c} />);
}

const kidneySim = {
  title: 'Proses Pembentukan Urine di Nefron',
  stages: [
    { id: 'filtration', label: 'Filtrasi glomerulus', duration: 2600, caption: 'Tekanan darah mendorong air, glukosa, urea, dan zat kecil lain dari glomerulus ke kapsul Bowman. Sel darah dan sebagian besar protein tetap di dalam pembuluh.' },
    { id: 'reabsorption', label: 'Reabsorpsi tubulus', duration: 2600, caption: 'Di tubulus proksimal, glukosa dan sebagian besar air diserap kembali ke kapiler peritubular. Urea sebagian besar tetap di tubulus.' },
    { id: 'secretion', label: 'Sekresi tubulus', duration: 2200, caption: 'Zat tertentu seperti ion H⁺ dan K⁺ dipindahkan dari kapiler ke tubulus distal.' },
    { id: 'excretion', label: 'Ekskresi urine', duration: 2400, caption: 'Cairan sisa mengalir melalui duktus pengumpul menjadi urine, lalu menuju pelvis ginjal, ureter, dan kandung kemih.' },
  ],
  render({ stageIndex, t }) {
    const dots = [];
    if (stageIndex === 0) {
      for (let i = 0; i < 4; i += 1) {
        const s = Math.min(1, Math.max(0, t * 1.6 - i * 0.15));
        const [ax, ay] = along(K.afferent, s * 2);
        const [fx, fy] = along([...K.filtrate, ...K.proximal.slice(1)], Math.max(0, s * 2 - 1));
        const before = s < 0.5;
        dots.push([before ? ax : fx, before ? ay - 4 : fy, ['#60a5fa', '#facc15', '#c084fc', '#60a5fa'][i]]);
        const [bx, by] = s < 0.5 ? along(K.afferent, s * 2) : along(K.efferent, s * 2 - 1);
        dots.push([bx, by + 5, '#ef4444']);
      }
    }
    if (stageIndex === 1) {
      [165, 185, 205].forEach((x, i) => {
        const s = ease(Math.min(1, t * 1.4 - i * 0.12));
        dots.push([x, 92 + 36 * s, i === 1 ? '#facc15' : '#60a5fa']);
      });
      const [ux, uy] = along(K.loop, t * 0.9);
      dots.push([ux, uy, '#c084fc']);
      const [wx, wy] = along(K.loop, Math.max(0, t * 0.9 - 0.1));
      dots.push([wx, wy, '#60a5fa']);
    }
    if (stageIndex === 2) {
      [292, 312].forEach((x, i) => {
        const s = ease(Math.min(1, t * 1.3 - i * 0.2));
        dots.push([x, 150 - 46 * s, '#34d399']);
      });
      dots.push([316, 104, '#c084fc']);
    }
    if (stageIndex === 3) {
      ['#c084fc', '#60a5fa', '#34d399', '#c084fc'].forEach((c, i) => {
        const [x, y] = along(K.duct, Math.min(1, t * 1.2 - i * 0.1));
        dots.push([x, y, c]);
      });
    }

    const hl = (i) => (stageIndex === i ? 1 : 0.35);
    return (
      <svg viewBox="0 0 420 310" className="h-auto w-full" role="img" aria-label="Diagram skematis nefron dan aliran filtrasi, reabsorpsi, sekresi, ekskresi">
        <path d={d(K.afferent)} stroke="#e11d48" strokeWidth="10" strokeOpacity="0.45" fill="none" strokeLinecap="round" />
        <path d={`${d(K.efferent)} L228 272 L285 272 L285 150 L392 150 L392 30`} stroke="#e11d48" strokeWidth="7" strokeOpacity="0.3" fill="none" strokeLinejoin="round" />
        <circle cx="100" cy="85" r="34" fill="none" stroke="#a78bfa" strokeWidth="3" strokeDasharray="150 64" transform="rotate(200 100 85)" opacity={hl(0) + 0.2} />
        <circle cx="100" cy="85" r="20" fill="#e11d48" fillOpacity="0.35" stroke="#fda4af" strokeWidth="1.5" />
        <path d={d([...K.filtrate, ...K.proximal.slice(1)])} stroke="#a78bfa" strokeWidth="12" strokeOpacity={0.25 + 0.4 * hl(1)} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={d(K.loop)} stroke="#a78bfa" strokeWidth="12" strokeOpacity={0.25 + 0.4 * Math.max(hl(1), hl(2))} fill="none" strokeLinejoin="round" />
        <path d={d(K.duct)} stroke="#fde68a" strokeWidth="14" strokeOpacity={0.2 + 0.5 * hl(3)} fill="none" strokeLinecap="round" />
        <Dots items={dots} />
        <g fontSize="9.5" fill="#cbd5e1">
          <text x="62" y="40">Glomerulus & kapsul Bowman</text>
          <text x="150" y="70">Tubulus proksimal</text>
          <text x="246" y="290">Lengkung Henle</text>
          <text x="338" y="200">Duktus</text>
          <text x="338" y="212">pengumpul</text>
          <text x="120" y="146" fill="#fda4af">Kapiler peritubular</text>
          <text x="10" y="50" fill="#fda4af">Arteriol aferen</text>
        </g>
        <g transform="translate(10 230)">
          {LEGEND.map(([c, label], i) => (
            <g key={label} transform={`translate(0 ${i * 14})`}>
              <circle cx="5" cy="0" r="4" fill={c} />
              <text x="14" y="3.5" fontSize="9.5" fill="#cbd5e1">{label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  },
};

export const SIMULATIONS = {
  heart: heartSim,
  lungs: lungsSim,
  kidneys: kidneySim,
};
