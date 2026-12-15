/**
 * Efek sinar hologram di belakang model tubuh pada hero: kerucut cahaya dari platform,
 * berkas sinar vertikal yang berdenyut, dan partikel cahaya yang naik.
 * Murni CSS (tanpa gambar), dekoratif, dan disembunyikan dari pembaca layar.
 */

// posisi tetap (bukan acak) agar tampilan sama setiap render
const RAYS = [
  { left: 30, h: 70, delay: 0 },
  { left: 38, h: 82, delay: 1.2 },
  { left: 46, h: 90, delay: 2.4 },
  { left: 54, h: 86, delay: 0.6 },
  { left: 62, h: 78, delay: 1.8 },
  { left: 70, h: 66, delay: 3.0 },
];
const PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 91.7 + n * 13.3) + 1) / 2);
  return {
    left: 24 + r(1) * 52,
    bottom: 4 + r(2) * 18,
    size: 2 + Math.round(r(3) * 2),
    duration: 5 + r(4) * 6,
    delay: -r(5) * 10,
    rise: 220 + r(6) * 260,
  };
});

export default function HeroBeams() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* kerucut cahaya proyektor dari platform ke atas */}
      <div className="holo-cone absolute inset-x-0 bottom-[5%] top-0" />
      {/* berkas sinar tipis */}
      {RAYS.map((ray) => (
        <span
          key={ray.left}
          className="holo-ray absolute bottom-[6%] w-px origin-bottom"
          style={{ left: `${ray.left}%`, height: `${ray.h}%`, animationDelay: `${ray.delay}s` }}
        />
      ))}
      {/* partikel cahaya yang naik */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="holo-particle absolute rounded-full"
          style={{
            left: `${p.left}%`,
            bottom: `${p.bottom}%`,
            width: p.size,
            height: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            '--rise': `-${p.rise}px`,
          }}
        />
      ))}
    </div>
  );
}
