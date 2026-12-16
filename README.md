# AnatomyVerse

Platform edukasi anatomi tubuh manusia berbasis **3D dan WebAR**. Tanpa login dan registrasi: pengguna langsung membuka landing page dan fitur belajar dari browser.

**Teknologi:** React 19, Vite, JavaScript, Tailwind CSS v4, Three.js, MindAR Image Tracking, GLB/glTF, React Router, Lucide React, LocalStorage.

---

## Daftar isi

1. [Fitur](#fitur)
2. [Instalasi & menjalankan](#instalasi--menjalankan)
3. [Struktur proyek](#struktur-proyek)
4. [Mengedit konten organ](#mengedit-konten-organ)
5. [Model 3D organ (GLB)](#model-3d-organ-glb)
6. [Membuat marker AR](#membuat-marker-ar)
7. [Menambahkan audio narator](#menambahkan-audio-narator)
8. [Status aset saat ini](#status-aset-saat-ini)
9. [Deploy](#deploy)
10. [Catatan & keterbatasan](#catatan--keterbatasan)

---

## Fitur

| Halaman | Rute | Isi |
|---|---|---|
| Landing page | `/` | Hero dengan **model tubuh manusia utuh** (kulit hologram + 8 organ di posisi aslinya, `public/models/body.glb`; seret untuk memutar, ketuk organ atau tombolnya untuk menyorot, tautan Explore 3D/Scan AR; Three.js dimuat setelah halaman tampil, `public/images/body.webp` sebagai gambar awal), pengenalan, bagian **Cara belajar** (bento: 3D & hotspot, AR, animasi, Sehat vs Sakit, pencarian glosarium, narasi, kuis & badge), How It Works (`/#how-it-works`), **Kartu AR** (contoh kartu, unduh PDF, QR untuk mencoba dari HP), CTA, footer |
| Anatomy Explorer | `/explore` | 8 kartu organ, pencarian (nama ID/EN/Latin & nama bagian), filter kategori, empty state |
| Detail organ / 3D Explorer | `/organ/:id` | Viewer Three.js (OrbitControls, reset kamera, zoom, rotasi otomatis), hotspot bernomor yang **menyorot bagian organ** saat diklik, **mode transparan** (struktur dalam terlihat) dan **mode potongan** (depan/samping/atas), panel informasi, tab *Anatomy Structure / Function / How It Works / Diseases*, **animasi ilustratif pada model asli** (jantung berdenyut, paru mengembang — Play/Pause/Reset, label tahap), Voice Narrator, fakta, referensi, simulasi |
| AR Scanner | `/ar`, `/ar/:id` | MindAR + Three.js, izin kamera setelah tombol **Start AR**, status *searching/detected/lost*, **label bagian organ yang mengikuti model** (ketuk untuk menyorot & melihat fungsi), mode transparan, kontrol ukuran/rotasi/kemiringan, stop kamera, pemeriksaan prasyarat & aset |
| Healthy vs Unhealthy | `/compare?organ=id` | Organ sehat = render model 3D asli; organ dengan gangguan = ilustrasi perubahan pada model yang sama (`scripts/thumbs/conditions.js`, berlabel "ilustrasi"), keterangan gambar, perubahan struktur, faktor risiko, pencegahan, disclaimer medis |
| Quiz | `/quiz` | Pilihan ganda per organ, *Tebak Bagian Organ*, feedback langsung, progress bar, skor akhir, pembahasan, badge, riwayat (LocalStorage) |
| Glosarium | `/glossary?organ=id` | 136 istilah medis Indonesia / Inggris / Latin, pencarian lintas bahasa (tanpa peduli aksen), filter kategori & organ, indeks huruf, tautan ke organ terkait |
| About & Guide | `/about` | Tentang & tujuan, panduan AR, persyaratan perangkat, referensi, tim (placeholder) |

Sifat penting:

- **Tidak ada tombol palsu.** Setiap tombol menjalankan aksi atau navigasi nyata.
- **Placeholder yang jujur.** Jika file GLB belum ada, viewer menampilkan *placeholder skematis* yang dilabeli "bukan model anatomi akurat". AR tidak dapat dimulai jika file marker belum ada.
- **Narasi tidak pernah diputar otomatis.** Rekaman audio dipakai bila tersedia; jika tidak, aplikasi beralih ke Web Speech API. Subtitle dan transkrip selalu tersedia.
- **Kamera selalu dibersihkan** saat menekan *Stop*, *Kembali*, berpindah halaman, atau menutup tab.

## Instalasi & menjalankan

Prasyarat: **Node.js 20+** (diuji dengan Node 22) dan npm.

```bash
npm install
```

```bash
npm run dev
```

Buka `http://localhost:5173`. Server dev juga dapat diakses dari perangkat lain di jaringan yang sama (`server.host: true`). **Kamera hanya diizinkan browser pada HTTPS atau localhost**, jadi untuk menguji AR di ponsel, gunakan tunnel HTTPS (misalnya `npx localtunnel` atau `ngrok`) atau deploy ke hosting HTTPS.

```bash
npm run build
```

```bash
npm run preview
```

Hasil build ada di `dist/`.

> **Catatan instalasi:** `mind-ar` membawa dependensi Node `canvas@2` yang gagal dikompilasi di Node 22. `package.json` memakai `overrides` ke `canvas@3` (punya binary prebuilt). Paket ini hanya dipakai skrip compiler marker, tidak ikut ke bundle browser.

## Struktur proyek

```
anatomyverse/
├── public/
│   ├── models/              ← file GLB organ (heart.glb, lungs.glb, …)
│   ├── markers/
│   │   ├── targets.mind     ← marker AR hasil kompilasi (semua organ)
│   │   └── images/          ← gambar marker untuk dicetak
│   └── audio/<organ>/       ← rekaman narator (opsional) + subtitle .vtt
├── scripts/
│   └── generate-markers.mjs ← membuat & mengompilasi marker AR
└── src/
    ├── config/assets.js     ← path aset, konfigurasi AR & audio
    ├── data/
    │   ├── organs/*.js      ← KONTEN per organ (materi, hotspot, aset, perbandingan)
    │   ├── quiz.js          ← bank soal kuis
    │   ├── references.js    ← daftar referensi medis
    │   ├── narration.js     ← membangun trek narasi dari konten
    │   ├── categories.js
    │   └── team.js          ← data tim (placeholder)
    ├── components/          ← layout, UI reusable, ilustrasi SVG
    ├── features/
    │   ├── anatomy/         ← OrganViewer (Three.js), tab info, hotspot, placeholder & loader GLB
    │   ├── ar-scanner/      ← sesi MindAR
    │   ├── audio/           ← useNarrator + NarratorPanel
    │   ├── quiz/            ← engine & runner kuis
    │   └── simulation/      ← simulasi jantung, paru, ginjal
    ├── hooks/               ← useProgress, useAssetStatus, useDocumentTitle
    ├── services/            ← assetService (deteksi file), storage (LocalStorage), badges
    ├── pages/               ← halaman per rute
    └── utils/
```

## Mengedit konten organ

Tidak ada panel admin pada tahap ini; seluruh konten dipisahkan dalam file data terstruktur:

- **`src/data/organs/<organ>.js`** — satu file per organ:
  - `name`, `englishName`, `latinName`, `system`, `categories`, `accent`, `shortDescription`
  - `content` — pengertian, lokasi, fungsi, struktur, bagian, mekanisme, hubungan antar-organ, fakta, penyakit
  - `references` — id referensi dari `src/data/references.js`
  - `hotspots` — `{ id, name, description, function, position: [x, y, z] }`
  - `assets.model`, `assets.ar`, `assets.audio` — konfigurasi aset (lihat bagian di bawah)
  - `simulation` — `'heart' | 'lungs' | 'kidneys' | null`
  - `comparison` — data Healthy vs Unhealthy (kondisi, teks, perubahan struktur, faktor risiko, pencegahan, penanda visual)
- **`src/data/quiz.js`** — soal pilihan ganda per organ (`answer` = indeks opsi benar). Mode *Tebak Bagian Organ* dibuat otomatis dari data hotspot.
- **`src/data/glossary.js`** — glosarium: `T(istilah, inggris, latin, kategori, [organ], definisi)`.
- **`src/data/team.js`** — nama tim, institusi, kontak.

Untuk menambah organ baru: buat file baru di `src/data/organs/`, daftarkan di `src/data/organs/index.js`, tambahkan soal di `quiz.js`, dan (opsional) bentuk ilustrasi di `src/components/illustrations/OrganIllustration.jsx` serta placeholder 3D di `src/features/anatomy/three/placeholderModels.js`.

## Model 3D organ (GLB)

Model di `public/models/*.glb` **sudah tersedia** untuk kedelapan organ. Model dibangun dari dataset
anatomi terbuka **BodyParts3D** (Database Center for Life Science, Jepang), yang berasal dari data MRI
satu tubuh pria dewasa.

| Organ | Bagian yang disertakan | Ukuran |
|---|---|---|
| Jantung | dinding jantung, arteri & vena koroner, aorta asendens & arkus, arteri & vena pulmonalis, vena kava | ± 480 KB |
| Paru-paru | 5 lobus, trakea, bronkus | ± 510 KB |
| Ginjal | ginjal kanan/kiri, kelenjar adrenal, arteri & vena renalis, ureter (dipotong) | ± 320 KB |
| Hati | hati, kantong empedu, arteri hepatika komunis, vena kava inferior | ± 230 KB |
| Otak | 73 struktur (girus korteks, serebelum, batang otak, struktur dalam) | ± 910 KB |
| Lambung | lambung, esofagus bawah, awal duodenum | ± 80 KB |
| Usus | duodenum, jejunum, ileum, kolon, taenia, apendiks, rektum | ± 590 KB |
| Pankreas | pankreas, duodenum | ± 150 KB |

### Lisensi & atribusi (wajib)

> BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan.
> Mitsuhashi N, dkk. *BodyParts3D: 3D structure database for anatomical concepts.* Nucleic Acids Res. 2009;37:D782–5.

Atribusi ini ditampilkan otomatis di bawah viewer 3D dan di halaman About → Referensi. File GLB merupakan
karya turunan (dikonversi, dipotong, disederhanakan, diberi warna), sehingga **file model** juga berlisensi
**CC BY-SA 2.1 JP**. Jangan menghapus atribusi bila aplikasi dipublikasikan.

### Membangun ulang model

```bash
npm run models                 # semua organ
npm run models -- heart brain  # organ tertentu
npm run models -- body         # model tubuh utuh untuk hero Home (kulit FMA7163 + organ)
npm run thumbs -- body         # gambar awal hero (public/images/body.webp)
npm run thumbs -- --conditions # ilustrasi kondisi gangguan untuk Sehat vs Sakit (public/images/conditions/)
```

Skrip `scripts/build-models.mjs` akan:

1. mengunduh mesh STL BodyParts3D (mirror GitHub, commit dipatok) ke `.cache/bodyparts3d/`,
2. mengubah koordinat (mm, Z ke atas) menjadi glTF (meter, Y ke atas, anterior menghadap kamera),
3. memotong pembuluh/saluran yang terlalu panjang, menyederhanakan mesh sesuai anggaran segitiga per organ,
   lalu mengompresinya (meshopt + quantization),
4. menyisipkan node `hotspot_<id>` di permukaan bagian anatomi yang sesuai. Viewer membaca node ini sehingga
   posisi hotspot selalu cocok dengan model. Posisi `position` di file data organ hanya dipakai untuk placeholder.

Bagian yang disertakan, warna, anggaran segitiga, dan aturan penempatan hotspot diatur di objek `ORGANS`
dalam skrip tersebut.

### Sorot bagian, mode transparan & potongan

Setiap mesh di GLB menyimpan `fma` (id bagian) dan `layer` (`shell` = permukaan luar, `inner` = struktur dalam
seperti katup jantung, otot papilaris, duktus pankreatikus, struktur dalam otak) di `extras`. Setiap node
`hotspot_<id>` menyimpan `parts`, yaitu daftar mesh yang disorot saat hotspot dipilih. Pemetaannya diatur di
`hotspotParts` per organ dalam `scripts/build-models.mjs`. Bagian yang tidak dipisahkan di dataset (mis. ruang-ruang
jantung yang menyatu dalam satu mesh dinding jantung) tidak disorot; aplikasi menjelaskan hal ini dan tetap menandai
lokasinya dengan titik hotspot. Saat bagian disorot, bagian lain digelapkan tetapi tetap padat; bila mode transparan
aktif (atau bagian yang disorot adalah struktur dalam), bagian lain dibuat tembus pandang. Logika tampilannya ada di `src/features/anatomy/three/modelLook.js` dan dipakai
bersama oleh viewer 3D dan AR.

### Gambar kartu organ

Gambar di kartu organ (`public/images/organs/<id>.webp`) adalah render dari model GLB asli, bukan gambar ilustrasi. Setelah mengganti model, buat ulang dengan:

```bash
npm run thumbs            # semua organ
npm run thumbs -- heart   # satu organ
```

Skrip `scripts/render-thumbnails.mjs` menjalankan Vite + Playwright (Chromium) dan merender `scripts/thumbs/index.html` dengan latar transparan. Sudut pandang per organ diatur di `VIEWS`. Bila gambar tidak ada, kartu otomatis kembali ke ilustrasi SVG.

### Animasi ilustratif (jantung & paru-paru)

**Klip animasi di dalam GLB (dipakai di AR).** `scripts/add-animations.mjs` menanam dua klip glTF ke `heart.glb` dan `lungs.glb`: `beat`/`breath` (detak jantung 1,2 s / napas 5 s, kurva sama dengan viewer 3D) dan `spin` (putar 360° dalam 8 s). Skrip ini dijalankan otomatis oleh `npm run models`, atau sendiri dengan `npm run animations`. Di AR Scanner, klip diputar dengan `THREE.AnimationMixer`; panel **Animasi** berisi pilihan klip, Play/Pause, ulang dari awal, dan keterangan tiap tahap.

**Animasi di viewer 3D.**
`src/features/anatomy/three/organMotion.js` menggerakkan model GLB asli dengan transformasi sederhana: jantung mengecil-membesar dengan siklus 1,2 detik (sistol atrium → sistol ventrikel → diastol), paru-paru mengembang-mengempis dengan siklus 5 detik (inspirasi → ekspirasi; trakea diam). Tampil di viewer 3D dengan label **"Ilustrasi · bukan simulasi fisiologis"** — bentuk & besar gerakan dibesar-besarkan agar terlihat, bukan hasil pengukuran. Organ lain belum punya animasi; tambahkan entri baru di `MOTIONS` pada file tersebut.

### Mengganti dengan model lain

1. Siapkan model `.glb` (Draco dan meshopt didukung) dengan lisensi yang mengizinkan, lalu cantumkan atribusinya.
2. Simpan dengan nama sesuai `assets.model.src` (mis. `public/models/heart.glb`). Ubah atau hapus `assets.model.source`
   di file organ agar atribusi yang tampil sesuai (daftar sumber ada di `MODEL_SOURCES`, `src/config/assets.js`).
3. Model otomatis **dipusatkan dan diskalakan** ke `2.4` unit (`MODEL_NORMALIZED_SIZE`). Gunakan `assets.model.rotation`
   (radian) dan `assets.model.scale` bila perlu.
4. **Hotspot:** tambahkan node kosong bernama `hotspot_<id>` di model (mis. lewat Blender), atau buka
   `/organ/<id>?debug=hotspots`, klik permukaan model, lalu salin koordinatnya ke `position` hotspot.
5. **Animasi:** jika GLB berisi animation clip, tombol *Animasi model* (Play/Pause/Reset) muncul otomatis.

Tips: jaga ukuran file < 5 MB agar cepat dimuat di ponsel.

## Membuat marker AR

AR Scanner memakai **satu file gabungan** `public/markers/targets.mind` berisi semua marker. Urutan target di file tersebut **harus sama** dengan `assets.ar.targetIndex` tiap organ:

| targetIndex | markerId | Organ |
|---|---|---|
| 0 | marker-heart | Jantung |
| 1 | marker-lungs | Paru-paru |
| 2 | marker-kidneys | Ginjal |
| 3 | marker-liver | Hati |
| 4 | marker-brain | Otak |
| 5 | marker-stomach | Lambung |
| 6 | marker-intestines | Usus |
| 7 | marker-pancreas | Pankreas |

### Opsi A — otomatis (sudah dijalankan untuk repo ini)

```bash
npm run markers
```

Skrip membuat 8 gambar marker **standar hitam-putih** (pola prosedural berkontras tinggi, dipakai saat ini) di
`public/markers/images/`, lalu mengompilasinya dengan compiler offline MindAR menjadi `public/markers/targets.mind`
(± 1–2 menit). Untuk melihat gambar tanpa mengompilasi: `npm run markers -- --render-only`.

Tersedia juga desain **marker berwarna bergambar** (render organ 3D, pola warna-warni, label bagian):
`npm run markers -- --colorful` (desain di `scripts/markers/marker.js`; butuh Playwright + gambar dari `npm run thumbs`).
Setelah mengganti jenis marker, buat ulang PDF kartu (`npm run cards`) dan cetak ulang semua kartu — kartu lama tidak
akan terdeteksi lagi.

> **Penting saat mengubah desain marker:** setiap marker harus berbeda secara *struktur*, bukan hanya warna
> (MindAR membaca gambar dalam abu-abu). Desain berwarna versi awal memakai tata letak yang sama untuk semua organ,
> dan akibatnya semua kartu terbaca sebagai "Jantung". Karena itu tata letak di `marker.js` diacak per organ. Setelah
> mengubah desain, uji setiap kartu: organ yang terdeteksi harus sesuai.

Ingin memakai gambar marker sendiri? Ganti file PNG di `public/markers/images/` (nama tetap sama), lalu:

```bash
npm run markers -- --compile-only
```

### Kartu marker siap cetak (PDF + QR code)

`public/markers/anatomyverse-marker-cards.pdf` berisi 8 kartu berwarna (A4, 2 kartu per halaman). Setiap kartu memuat
gambar marker standar, nama organ, fakta menarik, langkah penggunaan, dan **QR code** yang langsung membuka `/ar/<organ>` di
website. PDF dapat diunduh dari halaman **AR Scanner**. Desainnya ada di `scripts/markers/cards.js` dan dicetak ke PDF
oleh Chromium (membutuhkan Playwright, sama seperti `npm run markers`).

QR code memakai URL dasar `https://anatomyverse-3d-ar.vercel.app`. Jika website dipindah ke domain lain,
buat ulang PDF-nya:

```bash
npm run cards -- --url https://domain-anda.app
```

Cetak dengan skala 100% di kertas tidak mengkilap.

### Opsi B — compiler online MindAR

1. Buka *MindAR Image Target Compiler* (dokumentasi MindAR → Tools → Compile).
2. Unggah gambar marker **dengan urutan sesuai tabel di atas**.
3. Unduh hasilnya dan simpan sebagai `public/markers/targets.mind`.

Pedoman gambar marker yang baik: banyak detail/sudut, kontras tinggi, tidak simetris, tidak berpola berulang, tidak didominasi area polos. Cetak di kertas matte (tidak mengilap).

Konfigurasi tambahan per organ di `assets.ar`: `scale`, `position` (offset di atas marker), `rotation` (radian). Pengaturan global (`maxTrack`, filter anti-getar) ada di `AR_CONFIG` pada `src/config/assets.js`.

## Menambahkan audio narator

Narator membaca materi yang sama dengan teks di layar. Struktur file:

```
public/audio/<organ>/<trackId>.mp3     ← rekaman narator
public/audio/<organ>/<trackId>.vtt     ← (opsional) subtitle tersinkron WebVTT
```

`trackId` yang tersedia untuk setiap organ:

| trackId | Isi |
|---|---|
| `overview` | Penjelasan umum (pengertian + lokasi) |
| `structure` | Struktur anatomi |
| `function` | Fungsi |
| `how-it-works` | Cara kerja / mekanisme |
| `diseases` | Gangguan & penyakit |
| `part-<hotspotId>` | Penjelasan tiap bagian organ, mis. `part-left-ventricle` (lihat `id` hotspot di file organ) |

Contoh: `public/audio/heart/overview.mp3`, `public/audio/heart/part-aorta.mp3`.

Perilaku:

- Jika file `.mp3` ada → diputar sebagai **rekaman narator** (badge hijau).
- Jika tidak ada → **fallback Web Speech API** (`id-ID`), dibacakan per kalimat agar subtitle sinkron (badge kuning).
- Subtitle: dari file `.vtt` jika ada; jika tidak, diestimasi proporsional terhadap panjang kalimat.
- Kecepatan 0.75x / 1x / 1.25x berlaku untuk kedua mode.

Teks naskah untuk perekaman dapat diambil dari tombol *Tampilkan transkrip lengkap* pada panel narator, atau dari `src/data/narration.js`.

## Status aset saat ini

| Aset | Status |
|---|---|
| Konten 8 organ, hotspot, kuis, perbandingan | ✅ Tersedia |
| Marker AR standar (`targets.mind` + 8 gambar) | ✅ Tersedia (dibuat oleh `npm run markers`) |
| Kartu marker PDF + QR code | ✅ Tersedia (dibuat oleh `npm run cards`) |
| Model GLB organ (8) | ✅ Tersedia — dari BodyParts3D (CC BY-SA 2.1 JP), dibuat oleh `npm run models` |
| Rekaman audio narator | ❌ **Belum tersedia** → fallback Web Speech API |


## Deploy

Aplikasi berupa SPA statis. Pastikan hosting:

- memakai **HTTPS** (wajib untuk kamera),
- mengarahkan semua rute ke `index.html` (SPA fallback). Contoh: Netlify `_redirects` → `/* /index.html 200`; Vercel `rewrites`.

Jika di-deploy pada sub-path (mis. GitHub Pages `/anatomyverse/`), set `base` di `vite.config.js`; semua path aset sudah memakai `import.meta.env.BASE_URL`.

## Catatan & keterbatasan

- Konten disusun untuk **edukasi umum**, bukan diagnosis medis. Sebaiknya ditinjau reviewer medis sebelum digunakan secara formal.
- Model 3D berasal dari **satu individu** (pria dewasa) dan disederhanakan, sehingga variasi anatomi antarindividu tidak terwakili. Pada model otak beberapa girus (mis. girus frontal inferior dan orbital) tidak tersedia di dataset, sehingga ada celah yang memperlihatkan struktur dalam. Warna mengikuti konvensi atlas.
- Placeholder 3D (bila model dihapus) dan ilustrasi SVG **bukan representasi anatomi yang akurat**; simulasi jantung/paru/ginjal adalah ilustrasi skematis yang diperlambat, bukan simulasi fisiologis.
- MindAR (± 1,3 MB, termasuk TensorFlow.js) hanya diunduh saat pengguna menekan **Start AR**.
- Progres, skor, dan badge disimpan di LocalStorage perangkat; menghapus data browser akan mereset progres.
