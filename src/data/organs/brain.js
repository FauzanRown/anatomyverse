/** Data organ: Otak. */
export default {
  id: 'brain',
  name: 'Otak',
  englishName: 'Brain',
  latinName: 'Encephalon',
  system: 'Sistem Saraf',
  categories: ['saraf'],
  accent: '#f0abfc',
  tagline: 'Pusat kendali untuk berpikir, bergerak, dan merasakan.',
  shortDescription:
    'Pusat sistem saraf yang mengolah informasi sensorik, mengendalikan gerakan, serta mendasari memori, bahasa, dan emosi.',

  content: {
    definition:
      'Otak (brain) adalah pusat kendali sistem saraf yang mengolah informasi sensorik, mengendalikan gerakan, serta menjadi dasar berpikir, memori, bahasa, dan emosi. Bersama sumsum tulang belakang (spinal cord), otak membentuk sistem saraf pusat (central nervous system).',
    location:
      'Otak berada di dalam rongga tengkorak (kranium), dilindungi tulang tengkorak, tiga lapisan selaput otak (meningen: dura mater, arachnoid mater, dan pia mater), serta cairan serebrospinal. Berat otak orang dewasa sekitar 1,3–1,4 kg.',
    functions: [
      { title: 'Mengolah sensasi', text: 'Menerima dan menafsirkan informasi penglihatan, pendengaran, sentuhan, pengecapan, dan penciuman.' },
      { title: 'Mengendalikan gerakan', text: 'Merencanakan dan memerintahkan gerakan sadar serta menjaga koordinasi dan keseimbangan.' },
      { title: 'Fungsi kognitif', text: 'Berpikir, mengingat, berbahasa, memusatkan perhatian, dan mengambil keputusan.' },
      { title: 'Fungsi vital otomatis', text: 'Batang otak mengatur pernapasan, denyut jantung, tekanan darah, dan berbagai refleks.' },
      { title: 'Homeostasis & hormon', text: 'Hipotalamus mengatur suhu tubuh, lapar, haus, dan kelenjar hipofisis.' },
      { title: 'Emosi & perilaku', text: 'Sistem limbik, termasuk amigdala dan hipokampus, berperan dalam emosi dan pembentukan memori.' },
    ],
    structure:
      'Otak terdiri atas serebrum (otak besar), diensefalon (talamus dan hipotalamus), serebelum (otak kecil), dan batang otak (mesensefalon, pons, dan medula oblongata). Serebrum terbagi menjadi dua hemisfer yang dihubungkan oleh korpus kalosum. Permukaannya berlipat-lipat (girus dan sulkus) dengan lapisan luar berupa materi abu-abu (korteks serebri) dan materi putih di bagian dalam. Setiap hemisfer memiliki lobus frontal, parietal, temporal, dan oksipital. Otak manusia mengandung sekitar 86 miliar neuron serta sel glia dalam jumlah yang sebanding.',
    parts: [
      { name: 'Lobus frontal (frontal lobe)', description: 'Perencanaan, pengambilan keputusan, kepribadian, dan gerak sadar (korteks motorik primer).' },
      { name: 'Lobus parietal (parietal lobe)', description: 'Sensasi tubuh (korteks somatosensorik) dan orientasi ruang.' },
      { name: 'Lobus temporal (temporal lobe)', description: 'Pendengaran, memori (hipokampus), dan pemahaman bahasa.' },
      { name: 'Lobus oksipital (occipital lobe)', description: 'Pusat pengolahan penglihatan.' },
      { name: 'Serebelum (cerebellum)', description: 'Koordinasi, keseimbangan, dan ketepatan gerak.' },
      { name: 'Batang otak (brainstem)', description: 'Pengatur fungsi vital dan jalur penghubung otak dengan sumsum tulang belakang.' },
    ],
    mechanism: {
      intro: 'Otak bekerja melalui jaringan neuron yang saling berkomunikasi menggunakan sinyal listrik dan kimia.',
      steps: [
        { title: 'Rangsang ditangkap', text: 'Reseptor sensorik mengubah rangsang (cahaya, suara, sentuhan) menjadi impuls listrik yang dibawa saraf ke otak.' },
        { title: 'Impuls dihantarkan', text: 'Impuls merambat sepanjang akson sebagai potensial aksi; antarneuron berkomunikasi di sinapsis melalui neurotransmiter.' },
        { title: 'Informasi disalurkan', text: 'Talamus meneruskan sebagian besar informasi sensorik ke area korteks yang sesuai.' },
        { title: 'Informasi dipadukan', text: 'Korteks asosiasi memadukan informasi, membandingkannya dengan memori, lalu membentuk keputusan.' },
        { title: 'Perintah gerak', text: 'Korteks motorik mengirim perintah melalui batang otak dan sumsum tulang belakang ke otot; serebelum menyempurnakan koordinasinya.' },
      ],
    },
    relations: [
      { organId: 'heart', text: 'Otak menerima sekitar 15% curah jantung; batang otak mengatur denyut jantung.' },
      { organId: 'lungs', text: 'Pusat pernapasan di batang otak mengatur irama napas.' },
      { organId: 'pancreas', text: 'Glukosa adalah sumber energi utama otak; kadarnya diatur insulin dan glukagon dari pankreas.' },
      { organId: 'intestines', text: 'Otak dan usus saling berkomunikasi melalui saraf vagus dan sinyal kimia (gut–brain axis).' },
    ],
    facts: [
      'Otak hanya sekitar 2% dari berat tubuh, tetapi memakai sekitar 20% oksigen dan energi tubuh saat istirahat.',
      'Otak manusia mengandung sekitar 86 miliar neuron.',
      'Jaringan otak sendiri tidak memiliki reseptor nyeri; nyeri kepala berasal dari struktur di sekitarnya seperti meningen dan pembuluh darah.',
      'Otak dapat membentuk dan memperkuat koneksi baru sepanjang hidup (neuroplastisitas).',
    ],
    diseases: [
      { name: 'Stroke', description: 'Gangguan aliran darah otak akibat sumbatan (iskemik) atau pecahnya pembuluh darah (hemoragik).' },
      { name: 'Epilepsi (epilepsy)', description: 'Kecenderungan kejang berulang akibat aktivitas listrik otak yang abnormal.' },
      { name: 'Penyakit Alzheimer (Alzheimer’s disease)', description: 'Penyakit neurodegeneratif penyebab tersering demensia.' },
      { name: 'Penyakit Parkinson (Parkinson’s disease)', description: 'Hilangnya neuron penghasil dopamin yang menyebabkan tremor, kaku, dan gerak lambat.' },
      { name: 'Meningitis', description: 'Peradangan selaput otak (meningen), umumnya akibat infeksi.' },
      { name: 'Cedera otak traumatis (traumatic brain injury)', description: 'Kerusakan otak akibat benturan atau guncangan keras.' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'nindsBrain', 'nindsStroke', 'azevedo2009', 'bodyparts3d'],

  hotspots: [
    { id: 'frontal', name: 'Lobus Frontal', description: 'Lobus terdepan serebrum, di belakang dahi.', function: 'Perencanaan, pengambilan keputusan, kepribadian, dan gerak sadar.', position: [0.98, 0.42, 0.48] },
    { id: 'parietal', name: 'Lobus Parietal', description: 'Lobus di bagian atas belakang serebrum.', function: 'Mengolah sensasi tubuh seperti sentuhan, suhu, dan posisi, serta orientasi ruang.', position: [-0.15, 0.95, 0.48] },
    { id: 'temporal', name: 'Lobus Temporal', description: 'Lobus di sisi samping bawah serebrum, setinggi telinga.', function: 'Pendengaran, pemahaman bahasa, dan pembentukan memori.', position: [0.35, -0.32, 0.78] },
    { id: 'occipital', name: 'Lobus Oksipital', description: 'Lobus paling belakang serebrum.', function: 'Pusat pengolahan informasi penglihatan.', position: [-1.15, 0.2, 0.42] },
    { id: 'cerebellum', name: 'Serebelum', description: 'Otak kecil di bawah lobus oksipital.', function: 'Mengatur koordinasi, keseimbangan, dan ketepatan gerak.', position: [-0.95, -0.62, 0.42] },
    { id: 'brainstem', name: 'Batang Otak', description: 'Bagian yang menghubungkan otak dengan sumsum tulang belakang (mesensefalon, pons, medula oblongata).', function: 'Mengatur napas, denyut jantung, tekanan darah, dan refleks vital.', position: [-0.35, -1.12, 0.2] },
  ],

  assets: {
    model: { src: '/models/brain.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: { markerId: 'marker-brain', targetIndex: 4, markerImage: '/markers/images/marker-brain.png', scale: 0.36, position: [0, 0, 0], rotation: [0, 0, 0] },
    audio: { basePath: '/audio/brain' },
  },

  simulation: null,

  comparison: {
    condition: 'Stroke iskemik',
    healthy:
      'Arteri otak terbuka sehingga jaringan otak terus mendapat pasokan oksigen dan glukosa. Neuron bekerja normal dan fungsi tubuh yang dikendalikannya berjalan baik.',
    unhealthy:
      'Sumbatan oleh bekuan darah (trombus atau emboli) menghentikan aliran darah ke sebagian otak. Neuron di area inti dapat mulai mati dalam hitungan menit sehingga fungsi yang dikendalikan area tersebut terganggu, misalnya kelemahan satu sisi tubuh atau kesulitan berbicara.',
    structuralChanges: [
      'Area otak yang kekurangan darah mengalami infark (kematian jaringan).',
      'Jaringan di sekitar infark dapat membengkak (edema).',
      'Seiring waktu, area infark melunak dan digantikan jaringan parut glia atau rongga.',
      'Kenali tanda stroke dengan cepat (misalnya wajah mencong, lengan lemah, bicara pelo) dan segera ke IGD.',
    ],
    riskFactors: ['Hipertensi (faktor risiko utama)', 'Merokok', 'Diabetes melitus', 'Kolesterol tinggi', 'Fibrilasi atrium', 'Obesitas dan kurang aktivitas fisik', 'Konsumsi alkohol berlebihan', 'Usia lanjut dan riwayat keluarga'],
    prevention: ['Mengontrol tekanan darah secara rutin', 'Tidak merokok', 'Aktif bergerak dan menjaga berat badan', 'Pola makan rendah garam dan lemak jenuh', 'Mengendalikan gula darah dan kolesterol', 'Mengenali tanda stroke dan segera mencari pertolongan'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/brain.webp)
    visualNote: 'Area gelap di sisi lateral menggambarkan jaringan yang rusak akibat sumbatan arteri serebri media, dikelilingi area pembengkakan (edema).',
    visual: { marks: [{ type: 'lesion', x: 112, y: 82, r: 18 }], tint: '#581c87' },
  },
};
