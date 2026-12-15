/** Data organ: Ginjal. */
export default {
  id: 'kidneys',
  name: 'Ginjal',
  englishName: 'Kidneys',
  latinName: 'Ren',
  system: 'Sistem Urinaria',
  categories: ['urinaria', 'endokrin'],
  accent: '#a78bfa',
  tagline: 'Penyaring darah dan penjaga keseimbangan cairan tubuh.',
  shortDescription:
    'Sepasang organ berbentuk kacang yang menyaring darah, membentuk urine, dan mengatur cairan, elektrolit, serta tekanan darah.',

  content: {
    definition:
      'Ginjal (kidneys) adalah sepasang organ berbentuk seperti kacang merah yang menyaring darah untuk membuang sisa metabolisme serta mengatur keseimbangan air, elektrolit, dan asam-basa tubuh. Hasil penyaringan yang dibuang disebut urine.',
    location:
      'Ginjal terletak di dinding belakang rongga perut, di kiri dan kanan tulang belakang, kira-kira setinggi vertebra torakal ke-12 hingga lumbal ke-3. Ginjal berada di belakang peritoneum (retroperitoneal). Ginjal kanan biasanya sedikit lebih rendah karena terdesak hati. Setiap ginjal berukuran sekitar 10–12 cm dengan berat sekitar 150 gram.',
    functions: [
      { title: 'Filtrasi & ekskresi', text: 'Menyaring darah dan membuang sisa metabolisme seperti urea, kreatinin, dan asam urat melalui urine.' },
      { title: 'Volume & tekanan darah', text: 'Mengatur jumlah air dan natrium yang dibuang serta melepaskan enzim renin (sistem renin-angiotensin-aldosteron).' },
      { title: 'Elektrolit & asam-basa', text: 'Menjaga kadar natrium, kalium, kalsium, dan fosfat, serta mengatur ion hidrogen dan bikarbonat.' },
      { title: 'Hormon eritropoietin', text: 'Melepaskan eritropoietin (EPO) yang merangsang sumsum tulang membentuk sel darah merah.' },
      { title: 'Aktivasi vitamin D', text: 'Mengubah vitamin D menjadi bentuk aktif (kalsitriol) yang membantu penyerapan kalsium.' },
    ],
    structure:
      'Ginjal dibungkus kapsul fibrosa, lemak perirenal, dan fasia renal. Di bagian dalam terdapat korteks (lapisan luar) dan medula (lapisan dalam) yang tersusun atas beberapa piramida ginjal (renal pyramids). Ujung piramida (papila) bermuara ke kaliks minor, kemudian kaliks mayor, pelvis ginjal, dan akhirnya ureter. Di sisi medial terdapat hilum tempat masuknya arteri renalis serta keluarnya vena renalis dan ureter. Unit fungsional ginjal adalah nefron — sekitar satu juta per ginjal — yang terdiri atas korpuskulum ginjal (glomerulus dan kapsul Bowman) serta sistem tubulus.',
    parts: [
      { name: 'Korteks ginjal (renal cortex)', description: 'Lapisan luar tempat sebagian besar glomerulus berada.' },
      { name: 'Medula & piramida ginjal (renal medulla)', description: 'Lapisan dalam berisi lengkung Henle dan duktus pengumpul.' },
      { name: 'Pelvis ginjal (renal pelvis)', description: 'Rongga berbentuk corong yang menampung urine sebelum ke ureter.' },
      { name: 'Ureter', description: 'Saluran berotot yang mengalirkan urine ke kandung kemih.' },
      { name: 'Arteri & vena renalis', description: 'Pembuluh yang membawa darah masuk ke dan keluar dari ginjal.' },
      { name: 'Nefron', description: 'Unit penyaring mikroskopis: glomerulus, kapsul Bowman, dan tubulus.' },
    ],
    mechanism: {
      intro: 'Pembentukan urine di nefron berlangsung melalui tiga proses utama: filtrasi, reabsorpsi, dan sekresi.',
      steps: [
        { title: 'Filtrasi glomerulus', text: 'Tekanan darah mendorong air dan zat terlarut kecil dari kapiler glomerulus ke kapsul Bowman; sel darah dan sebagian besar protein tertahan. Terbentuk sekitar 180 liter filtrat per hari.' },
        { title: 'Reabsorpsi tubulus', text: 'Sekitar 99% air serta zat berguna seperti glukosa, asam amino, dan natrium diserap kembali ke darah, terutama di tubulus proksimal.' },
        { title: 'Sekresi tubulus', text: 'Zat tertentu seperti ion H⁺, K⁺, dan sebagian obat dipindahkan dari darah ke dalam tubulus.' },
        { title: 'Pemekatan urine', text: 'Lengkung Henle dan duktus pengumpul — dipengaruhi hormon ADH — menentukan seberapa pekat urine.' },
        { title: 'Ekskresi', text: 'Urine (sekitar 1–2 liter per hari) mengalir ke pelvis ginjal, ureter, lalu disimpan di kandung kemih.' },
      ],
    },
    relations: [
      { organId: 'heart', text: 'Ginjal menerima sekitar 20–25% curah jantung dan ikut mengatur tekanan darah.' },
      { organId: 'liver', text: 'Hati mengubah amonia menjadi urea; ginjal membuang urea melalui urine.' },
      { organId: 'lungs', text: 'Paru-paru dan ginjal bersama-sama menjaga pH darah.' },
    ],
    facts: [
      'Setiap ginjal memiliki sekitar satu juta nefron.',
      'Dari sekitar 180 liter filtrat per hari, hanya 1–2 liter yang keluar sebagai urine.',
      'Seseorang dapat hidup normal dengan satu ginjal yang sehat.',
      'Kelenjar adrenal duduk di atas masing-masing ginjal, tetapi merupakan organ yang berbeda.',
    ],
    diseases: [
      { name: 'Penyakit ginjal kronis (chronic kidney disease/CKD)', description: 'Penurunan fungsi ginjal secara bertahap selama berbulan-bulan hingga bertahun-tahun.' },
      { name: 'Gangguan ginjal akut (acute kidney injury/AKI)', description: 'Penurunan fungsi ginjal mendadak dalam hitungan jam hingga hari.' },
      { name: 'Batu ginjal (nephrolithiasis)', description: 'Endapan mineral keras di saluran kemih yang dapat menimbulkan nyeri hebat.' },
      { name: 'Pielonefritis (pyelonephritis)', description: 'Infeksi bakteri pada ginjal, umumnya naik dari kandung kemih.' },
      { name: 'Penyakit ginjal polikistik (polycystic kidney disease)', description: 'Kelainan genetik dengan banyak kista berisi cairan di ginjal.' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'niddkKidney', 'bodyparts3d'],

  hotspots: [
    { id: 'cortex', name: 'Korteks Ginjal', description: 'Lapisan terluar ginjal di bawah kapsul.', function: 'Tempat sebagian besar glomerulus menyaring darah.', position: [-1.0, 0.25, 0.12] },
    { id: 'medulla', name: 'Medula & Piramida', description: 'Lapisan dalam yang tersusun atas piramida ginjal.', function: 'Memekatkan urine melalui lengkung Henle dan duktus pengumpul.', position: [0.95, 0.3, 0.12] },
    { id: 'renal-pelvis', name: 'Pelvis Ginjal', description: 'Rongga berbentuk corong di dekat hilum.', function: 'Mengumpulkan urine dari kaliks dan menyalurkannya ke ureter.', position: [-0.48, -0.12, 0.2] },
    { id: 'ureter', name: 'Ureter', description: 'Saluran berotot sepanjang sekitar 25–30 cm.', function: 'Mengalirkan urine ke kandung kemih dengan gerak peristaltik.', position: [-0.33, -0.95, 0.06] },
    { id: 'renal-artery', name: 'Arteri Renalis', description: 'Cabang aorta abdominal yang masuk melalui hilum.', function: 'Membawa darah untuk disaring ke ginjal.', position: [0.3, 0.04, -0.05] },
    { id: 'nephron', name: 'Nefron (mikroskopis)', description: 'Unit penyaring mikroskopis — ditandai secara ilustratif karena tidak tampak dari luar.', function: 'Melakukan filtrasi, reabsorpsi, dan sekresi untuk membentuk urine.', position: [0.85, -0.35, 0.2] },
  ],

  assets: {
    model: { src: '/models/kidneys.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: { markerId: 'marker-kidneys', targetIndex: 2, markerImage: '/markers/images/marker-kidneys.png', scale: 0.36, position: [0, 0, 0], rotation: [0, 0, 0] },
    audio: { basePath: '/audio/kidneys' },
  },

  simulation: 'kidneys',

  comparison: {
    condition: 'Penyakit Ginjal Kronis (PGK)',
    healthy:
      'Ginjal berukuran normal dengan permukaan halus dan korteks yang tebal. Jutaan nefron menyaring darah secara efisien sehingga sisa metabolisme terbuang dan protein tetap berada di dalam darah.',
    unhealthy:
      'Nefron rusak secara bertahap dan digantikan jaringan parut (fibrosis). Laju filtrasi glomerulus (GFR) menurun sehingga sisa metabolisme menumpuk, dan protein dapat bocor ke urine (albuminuria). Pada tahap lanjut ginjal dapat mengecil.',
    structuralChanges: [
      'Jumlah nefron yang berfungsi berkurang dan diganti jaringan parut.',
      'Korteks menipis; ginjal dapat mengecil dengan permukaan tidak rata.',
      'Pembuluh darah kecil di ginjal menebal, terutama akibat hipertensi dan diabetes.',
      'Kemampuan mengatur cairan, elektrolit, dan hormon (EPO, vitamin D aktif) menurun.',
    ],
    riskFactors: ['Diabetes melitus (penyebab tersering)', 'Hipertensi', 'Riwayat keluarga dengan penyakit ginjal', 'Obesitas', 'Merokok', 'Usia lanjut', 'Penggunaan obat antinyeri (OAINS) berlebihan jangka panjang'],
    prevention: ['Mengendalikan gula darah dan tekanan darah', 'Minum air secukupnya sesuai kebutuhan', 'Membatasi garam', 'Tidak menggunakan obat antinyeri jangka panjang tanpa anjuran tenaga kesehatan', 'Tidak merokok', 'Pemeriksaan kreatinin/eGFR dan albumin urine bila berisiko'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/kidneys.webp)
    visualNote: 'Ginjal tampak lebih kecil, permukaan bergranula, dan ada cekungan bekas parut — gambaran umum ginjal pada PGK lanjut.',
    visual: { shrink: 0.86, marks: [{ type: 'scar', x: 46, y: 82, r: 6 }, { type: 'scar', x: 42, y: 116, r: 5 }, { type: 'scar', x: 156, y: 86, r: 6 }, { type: 'scar', x: 158, y: 120, r: 5 }], tint: '#4c1d95' },
  },
};
