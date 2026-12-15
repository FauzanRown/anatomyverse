/** Data organ: Pankreas. */
export default {
  id: 'pancreas',
  name: 'Pankreas',
  englishName: 'Pancreas',
  latinName: 'Pancreas',
  system: 'Sistem Pencernaan & Endokrin',
  categories: ['pencernaan', 'endokrin'],
  accent: '#facc15',
  tagline: 'Kelenjar ganda: enzim pencernaan dan hormon gula darah.',
  shortDescription:
    'Kelenjar memanjang di belakang lambung yang menghasilkan enzim pencernaan serta hormon insulin dan glukagon.',

  content: {
    definition:
      'Pankreas (pancreas) adalah kelenjar memanjang yang memiliki dua fungsi: eksokrin, yaitu menghasilkan enzim pencernaan dan bikarbonat, serta endokrin, yaitu menghasilkan hormon seperti insulin dan glukagon yang mengatur kadar gula darah.',
    location:
      'Pankreas terletak di perut bagian atas, di belakang lambung (retroperitoneal), membentang melintang dari lengkung duodenum di sisi kanan hingga dekat limpa di sisi kiri, kira-kira setinggi vertebra lumbal pertama dan kedua. Panjangnya sekitar 12–15 cm.',
    functions: [
      { title: 'Enzim pencernaan (eksokrin)', text: 'Getah pankreas mengandung amilase (karbohidrat), lipase (lemak), protease seperti tripsinogen dan kimotripsinogen (protein), serta nuklease.' },
      { title: 'Bikarbonat', text: 'Menetralkan kimus asam dari lambung agar enzim usus dapat bekerja optimal.' },
      { title: 'Insulin', text: 'Dihasilkan sel beta; menurunkan kadar glukosa darah dengan membantu sel menyerap glukosa.' },
      { title: 'Glukagon', text: 'Dihasilkan sel alfa; menaikkan kadar glukosa darah dengan merangsang hati melepaskan glukosa.' },
      { title: 'Somatostatin', text: 'Dihasilkan sel delta; menghambat pelepasan insulin dan glukagon.' },
    ],
    structure:
      'Pankreas terbagi menjadi kaput (kepala) yang berada di dalam lengkung huruf C duodenum, kolum (leher), korpus (badan), dan kauda (ekor) yang mendekati limpa. Duktus pankreatikus utama (duktus Wirsung) membentang sepanjang kelenjar, bersatu dengan duktus koledokus di ampula hepatopankreatika (ampula Vater), lalu bermuara ke duodenum melalui sfingter Oddi. Sekitar 99% jaringan pankreas adalah asinus eksokrin, sedangkan sekitar 1–2% berupa pulau Langerhans (endokrin) yang tersebar di seluruh kelenjar.',
    parts: [
      { name: 'Kaput (head)', description: 'Bagian terlebar yang dikelilingi lengkung duodenum.' },
      { name: 'Kolum (neck)', description: 'Bagian sempit penghubung kepala dan badan.' },
      { name: 'Korpus (body)', description: 'Bagian tengah yang melintang di belakang lambung.' },
      { name: 'Kauda (tail)', description: 'Ujung yang meruncing ke arah limpa.' },
      { name: 'Duktus pankreatikus (pancreatic duct)', description: 'Saluran yang mengalirkan getah pankreas ke duodenum.' },
      { name: 'Pulau Langerhans (islets of Langerhans)', description: 'Kelompok sel endokrin mikroskopis penghasil hormon.' },
    ],
    mechanism: {
      intro: 'Pankreas merespons makanan dan kadar gula darah melalui dua jalur: jalur pencernaan dan jalur hormon.',
      steps: [
        { title: 'Sinyal dari duodenum', text: 'Saat kimus asam masuk ke duodenum, sel usus melepaskan hormon sekretin dan kolesistokinin (CCK).' },
        { title: 'Sekresi getah pankreas', text: 'Sekretin merangsang sekresi bikarbonat; CCK merangsang sekresi enzim pencernaan.' },
        { title: 'Aktivasi enzim di usus', text: 'Enzim dikeluarkan dalam bentuk tidak aktif (zimogen); tripsinogen baru diaktifkan menjadi tripsin oleh enteropeptidase di duodenum sehingga pankreas tidak mencerna dirinya sendiri.' },
        { title: 'Gula darah naik', text: 'Setelah makan, sel beta melepaskan insulin sehingga sel tubuh menyerap glukosa dan hati menyimpannya sebagai glikogen.' },
        { title: 'Gula darah turun', text: 'Saat puasa, sel alfa melepaskan glukagon sehingga hati memecah glikogen dan membentuk glukosa baru.' },
      ],
    },
    relations: [
      { organId: 'intestines', text: 'Getah pankreas dialirkan ke duodenum untuk mencerna makanan.' },
      { organId: 'liver', text: 'Duktus pankreatikus bersatu dengan saluran empedu dari hati; insulin dan glukagon mengatur penyimpanan glukosa di hati.' },
      { organId: 'stomach', text: 'Bikarbonat pankreas menetralkan asam lambung yang masuk ke duodenum.' },
      { organId: 'brain', text: 'Otak sangat bergantung pada glukosa yang kadarnya dijaga hormon pankreas.' },
    ],
    facts: [
      'Pankreas adalah kelenjar ganda: sebagian besar eksokrin, sebagian kecil endokrin.',
      'Getah pankreas yang dihasilkan sekitar 1,2–1,5 liter per hari.',
      'Pankreas manusia diperkirakan memiliki sekitar satu juta pulau Langerhans.',
      'Letaknya yang dalam di belakang lambung membuat gangguan pankreas sering sulit dideteksi dini.',
    ],
    diseases: [
      { name: 'Diabetes melitus (diabetes mellitus)', description: 'Tipe 1: kerusakan autoimun sel beta. Tipe 2: resistensi insulin disertai gangguan sekresi insulin.' },
      { name: 'Pankreatitis akut (acute pancreatitis)', description: 'Peradangan mendadak, sering dipicu batu empedu atau alkohol.' },
      { name: 'Pankreatitis kronis (chronic pancreatitis)', description: 'Peradangan berulang yang menyebabkan kerusakan permanen.' },
      { name: 'Kanker pankreas (pancreatic cancer)', description: 'Keganasan yang sering terdeteksi terlambat.' },
      { name: 'Insufisiensi pankreas eksokrin (exocrine pancreatic insufficiency)', description: 'Kekurangan enzim pencernaan sehingga lemak sulit dicerna.' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'niddkPancreatitis', 'niddkDigestive', 'bodyparts3d'],

  hotspots: [
    { id: 'head', name: 'Kaput Pankreas', description: 'Bagian terlebar di dalam lengkung huruf C duodenum.', function: 'Tempat duktus pankreatikus bersatu dengan saluran empedu sebelum bermuara ke duodenum.', position: [-0.85, -0.2, 0.4] },
    { id: 'neck', name: 'Kolum', description: 'Bagian sempit di antara kepala dan badan.', function: 'Menghubungkan kaput dan korpus; berada di depan pembuluh darah besar.', position: [-0.4, 0.02, 0.24] },
    { id: 'body', name: 'Korpus', description: 'Bagian tengah yang melintang di belakang lambung.', function: 'Menghasilkan getah pankreas dan mengandung pulau Langerhans.', position: [0.3, 0.17, 0.24] },
    { id: 'tail', name: 'Kauda', description: 'Ujung yang meruncing ke arah limpa.', function: 'Mengandung kepadatan pulau Langerhans yang relatif tinggi.', position: [0.98, 0.36, 0.22] },
    { id: 'duct', name: 'Duktus Pankreatikus', description: 'Saluran utama di sepanjang kelenjar — ditandai secara ilustratif karena berada di dalam.', function: 'Mengalirkan enzim dan bikarbonat ke duodenum.', position: [-0.05, 0.1, 0.26] },
    { id: 'islets', name: 'Pulau Langerhans (mikroskopis)', description: 'Kelompok sel endokrin mikroskopis — ditandai secara ilustratif.', function: 'Menghasilkan insulin, glukagon, dan somatostatin.', position: [0.62, 0.27, 0.24] },
    { id: 'duodenum', name: 'Duodenum', description: 'Bagian awal usus halus yang melingkari kepala pankreas (bukan bagian pankreas).', function: 'Menerima getah pankreas dan empedu untuk mencerna kimus.', position: [-1.42, -0.3, 0.18] },
  ],

  assets: {
    model: { src: '/models/pancreas.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: { markerId: 'marker-pancreas', targetIndex: 7, markerImage: '/markers/images/marker-pancreas.png', scale: 0.36, position: [0, 0, 0], rotation: [0, 0, 0] },
    audio: { basePath: '/audio/pancreas' },
  },

  simulation: null,

  comparison: {
    condition: 'Pankreatitis kronis',
    healthy:
      'Jaringan pankreas lunak dan berlobulus. Duktus mengalirkan getah pankreas dengan lancar dan enzim baru aktif setelah sampai di duodenum.',
    unhealthy:
      'Peradangan yang berulang membuat jaringan pankreas digantikan jaringan parut (fibrosis), dapat disertai pengapuran (kalsifikasi) dan duktus yang menyempit atau melebar tidak teratur. Kelenjar dapat mengecil sehingga produksi enzim dan hormon menurun.',
    structuralChanges: [
      'Jaringan asinus rusak dan digantikan jaringan parut.',
      'Kalsifikasi dan batu di dalam duktus pankreatikus.',
      'Kelenjar mengecil (atrofi).',
      'Dampak: kekurangan enzim (feses berminyak, berat badan turun) dan dapat timbul diabetes.',
    ],
    riskFactors: ['Konsumsi alkohol berlebihan jangka panjang', 'Merokok', 'Pankreatitis akut berulang', 'Batu empedu', 'Kadar trigliserida sangat tinggi', 'Faktor genetik'],
    prevention: ['Membatasi atau menghindari alkohol', 'Berhenti merokok', 'Menangani batu empedu sesuai anjuran dokter', 'Mengendalikan kadar trigliserida', 'Pola makan seimbang dan berat badan sehat'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/pancreas.webp)
    visualNote: 'Pankreas tampak menyusut, permukaan tidak rata, dengan bintik putih yang menggambarkan kalsifikasi.',
    visual: { shrink: 0.9, marks: [{ type: 'scar', x: 70, y: 110, r: 6 }, { type: 'scar', x: 110, y: 104, r: 5 }, { type: 'scar', x: 150, y: 88, r: 5 }], tint: '#854d0e' },
  },
};
