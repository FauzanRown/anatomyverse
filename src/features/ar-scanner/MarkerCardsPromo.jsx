import { useEffect, useState } from 'react';
import { FileDown, Printer, QrCode, ScanLine, Smartphone } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { AR_CONFIG, assetUrl } from '../../config/assets.js';
import { ORGANS } from '../../data/organs/index.js';

const TRY_PATH = '/ar/heart';

/** Bagian Home: contoh kartu AR, unduhan PDF, dan QR untuk mencoba AR langsung dari HP. */
export default function MarkerCardsPromo() {
  const [qr, setQr] = useState(null);
  const tryUrl = `${window.location.origin}${assetUrl(TRY_PATH)}`;

  useEffect(() => {
    let alive = true;
    // pustaka QR dimuat terpisah agar tidak menambah ukuran halaman awal
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(tryUrl, { margin: 1, width: 360, errorCorrectionLevel: 'M', color: { dark: '#0b1733', light: '#ffffff' } }))
      .then((url) => alive && setQr(url))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [tryUrl]);

  return (
    <section className="container-av py-16" aria-labelledby="cards-title">
      <div className="glow-frame">
      <div className="card-av relative overflow-hidden p-6 sm:p-10">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-tealx-400/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {/* contoh kartu */}
          <div className="relative order-2 lg:order-1">
            <div className="absolute inset-6 -z-10 rotate-3 rounded-3xl bg-gradient-to-br from-rose-400/30 via-pulse-400/20 to-violet-400/30 blur-2xl" aria-hidden="true" />
            <img
              src={assetUrl('/images/marker-card-preview.webp')}
              alt="Contoh kartu marker AR Jantung: gambar marker, fakta menarik, QR code, dan langkah penggunaan"
              width={1100}
              height={768}
              loading="lazy"
              decoding="async"
              className="w-full -rotate-1 rounded-3xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] transition-transform duration-500 hover:rotate-0 hover:scale-[1.01]"
            />
          </div>

          {/* teks & aksi */}
          <div className="order-1 lg:order-2">
            <span className="eyebrow">Kartu AR</span>
            <h2 id="cards-title" className="mt-4 text-3xl font-semibold sm:text-4xl">
              Cetak kartunya, scan, dan organ muncul di meja Anda
            </h2>
            <p className="mt-4 leading-relaxed text-slate-300">
              {ORGANS.length} kartu siap cetak, satu untuk setiap organ. Setiap kartu berisi marker AR, fakta menarik, dan QR code yang langsung membuka AR Scanner organ tersebut.
            </p>
            <ul className="mt-5 grid gap-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Printer className="mt-0.5 h-4 w-4 shrink-0 text-pulse-300" aria-hidden="true" /> A4, 2 kartu per halaman. Cetak skala 100% di kertas tidak mengkilap.
              </li>
              <li className="flex items-start gap-2.5">
                <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-pulse-300" aria-hidden="true" /> Scan QR di kartu untuk membuka organnya, lalu arahkan kamera ke marker.
              </li>
              <li className="flex items-start gap-2.5">
                <ScanLine className="mt-0.5 h-4 w-4 shrink-0 text-pulse-300" aria-hidden="true" /> Tanpa aplikasi tambahan, cukup browser HP.
              </li>
            </ul>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button href={assetUrl(AR_CONFIG.cardsFile)} download target={undefined} rel={undefined} size="lg" icon={FileDown}>
                Unduh PDF {ORGANS.length} kartu
              </Button>
              <Button to="/ar" size="lg" variant="secondary" icon={ScanLine}>
                Buka AR Scanner
              </Button>
            </div>

            {/* coba langsung dari HP (layar lebar) */}
            <div className="mt-8 hidden items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:flex">
              <div className="grid h-[112px] w-[112px] shrink-0 place-items-center rounded-xl bg-white p-1.5">
                {qr ? <img src={qr} alt={`QR code menuju ${tryUrl}`} width={100} height={100} className="h-full w-full" /> : <QrCode className="h-8 w-8 text-ink-900/30" aria-hidden="true" />}
              </div>
              <div>
                <p className="flex items-center gap-2 font-semibold text-white">
                  <Smartphone className="h-4 w-4 text-pulse-300" aria-hidden="true" /> Belum punya printer? Coba sekarang.
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  Scan QR ini dengan HP, tekan <b className="text-slate-200">Start AR</b>, lalu arahkan kamera ke marker pada contoh kartu di layar ini.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
