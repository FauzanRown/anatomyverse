/** Data organ: Hati. */
export default {
  id: 'liver',
  name: 'Hati',
  englishName: 'Liver',
  latinName: 'Hepar',
  system: 'Sistem Pencernaan',
  categories: ['pencernaan'],
  accent: '#f59e0b',
  tagline: 'Pabrik kimia tubuh: metabolisme, detoksifikasi, dan empedu.',
  shortDescription:
    'Organ dalam terbesar yang mengolah nutrien, menetralkan zat beracun, menyimpan energi, dan menghasilkan empedu.',

  content: {
    definition:
      'Hati (liver) adalah organ dalam terbesar sekaligus kelenjar terbesar di tubuh, dengan berat sekitar 1,2–1,5 kg pada orang dewasa. Hati menjalankan ratusan fungsi metabolik, termasuk mengolah nutrien, menetralkan zat beracun, membentuk protein darah, dan menghasilkan empedu.',
    location:
      'Hati terletak di rongga perut kanan atas (kuadran kanan atas), tepat di bawah diafragma dan sebagian besar terlindungi tulang rusuk bagian bawah. Lobus kirinya melintang melewati garis tengah tubuh hingga di atas lambung.',
    functions: [
      { title: 'Metabolisme karbohidrat', text: 'Menyimpan glukosa sebagai glikogen dan membentuk glukosa baru (glukoneogenesis) untuk menjaga gula darah.' },
      { title: 'Metabolisme lemak & protein', text: 'Membentuk kolesterol, lipoprotein, albumin, dan faktor pembekuan darah.' },
      { title: 'Detoksifikasi', text: 'Mengolah obat, alkohol, dan amonia; amonia diubah menjadi urea yang kemudian dibuang ginjal.' },
      { title: 'Produksi empedu', text: 'Menghasilkan empedu yang membantu emulsifikasi dan penyerapan lemak.' },
      { title: 'Penyimpanan', text: 'Menyimpan vitamin A, D, B12, serta mineral seperti zat besi dan tembaga.' },
      { title: 'Pengolahan bilirubin', text: 'Mengolah bilirubin hasil pemecahan hemoglobin dari sel darah merah tua.' },
    ],
    structure:
      'Secara anatomi klasik, hati dibagi menjadi lobus kanan yang besar dan lobus kiri yang lebih kecil oleh ligamentum falsiformis (falciform ligament), ditambah lobus kaudatus dan kuadratus di permukaan bawah. Untuk keperluan bedah, hati dibagi menjadi delapan segmen Couinaud. Unit mikroskopisnya adalah lobulus hati berbentuk heksagonal: sel hati (hepatosit) tersusun di sekitar vena sentral, dengan triad porta (cabang vena porta, arteri hepatika, dan duktus empedu) di sudut-sudutnya. Hati mendapat pasokan darah ganda: sekitar 75% dari vena porta hepatika (kaya nutrien dari usus) dan sekitar 25% dari arteri hepatika (kaya oksigen).',
    parts: [
      { name: 'Lobus kanan (right lobe)', description: 'Bagian terbesar hati.' },
      { name: 'Lobus kiri (left lobe)', description: 'Bagian lebih kecil yang melintang ke kiri di atas lambung.' },
      { name: 'Ligamentum falsiformis (falciform ligament)', description: 'Lipatan peritoneum yang memisahkan lobus kanan dan kiri di permukaan depan.' },
      { name: 'Kantong empedu (gallbladder)', description: 'Organ terpisah berbentuk kantong di permukaan bawah hati yang menyimpan empedu.' },
      { name: 'Vena porta hepatika (hepatic portal vein)', description: 'Membawa darah kaya nutrien dari saluran cerna dan limpa ke hati.' },
      { name: 'Lobulus hati (hepatic lobule)', description: 'Unit struktural mikroskopis berisi hepatosit dan sinusoid.' },
    ],
    mechanism: {
      intro: 'Hati bekerja seperti stasiun pengolahan: darah dari usus diproses sebelum beredar ke seluruh tubuh.',
      steps: [
        { title: 'Darah masuk', text: 'Darah kaya nutrien dari usus masuk melalui vena porta, sedangkan darah kaya oksigen masuk melalui arteri hepatika.' },
        { title: 'Melewati sinusoid', text: 'Kedua aliran bercampur di sinusoid hati dan mengalir melewati hepatosit menuju vena sentral.' },
        { title: 'Pengolahan oleh hepatosit', text: 'Hepatosit menyerap, mengolah, dan menyimpan nutrien serta menetralkan zat beracun; sel Kupffer menelan bakteri dan sel darah tua.' },
        { title: 'Darah keluar', text: 'Darah yang telah diproses keluar melalui vena hepatika menuju vena kava inferior.' },
        { title: 'Aliran empedu', text: 'Empedu mengalir berlawanan arah ke duktus empedu, disimpan dan dipekatkan di kantong empedu, lalu dilepas ke duodenum saat makan.' },
      ],
    },
    relations: [
      { organId: 'intestines', text: 'Nutrien yang diserap usus dibawa ke hati melalui vena porta.' },
      { organId: 'pancreas', text: 'Duktus empedu bersatu dengan duktus pankreatikus dan bermuara di duodenum (ampula Vater).' },
      { organId: 'kidneys', text: 'Urea yang dibentuk hati dibuang oleh ginjal.' },
      { organId: 'heart', text: 'Darah dari hati kembali ke jantung melalui vena kava inferior.' },
    ],
    facts: [
      'Hati mampu beregenerasi: setelah sebagian diangkat, sisa jaringannya dapat tumbuh kembali mendekati ukuran semula.',
      'Hati menghasilkan sekitar 500–1.000 mL empedu per hari.',
      'Sekitar 75% darah yang masuk ke hati berasal dari vena porta, bukan dari arteri.',
      'Hati membentuk sebagian besar protein plasma, termasuk albumin dan faktor pembekuan.',
    ],
    diseases: [
      { name: 'Hepatitis virus (viral hepatitis)', description: 'Peradangan hati akibat virus hepatitis A, B, C, D, atau E.' },
      { name: 'Perlemakan hati (steatotic liver disease/MASLD)', description: 'Penumpukan lemak di sel hati, sering terkait obesitas dan diabetes; sebelumnya disebut NAFLD.' },
      { name: 'Sirosis (cirrhosis)', description: 'Jaringan hati digantikan jaringan parut dan nodul sehingga fungsi hati menurun.' },
      { name: 'Kanker hati (hepatocellular carcinoma)', description: 'Keganasan sel hati, sering berkembang pada hati yang sudah sirosis atau hepatitis B kronis.' },
      { name: 'Batu empedu (cholelithiasis)', description: 'Endapan padat di kantong empedu yang dapat menyumbat saluran empedu.' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'niddkLiver', 'bodyparts3d'],

  hotspots: [
    { id: 'right-lobe', name: 'Lobus Kanan', description: 'Lobus terbesar hati di sisi kanan tubuh.', function: 'Menampung sebagian besar hepatosit untuk metabolisme dan detoksifikasi.', position: [-0.85, 0.2, 0.62] },
    { id: 'left-lobe', name: 'Lobus Kiri', description: 'Lobus yang lebih kecil dan pipih, melintang ke kiri di atas lambung.', function: 'Menjalankan fungsi metabolik yang sama dengan lobus kanan.', position: [0.85, 0.2, 0.42] },
    { id: 'falciform', name: 'Ligamentum Falsiformis', description: 'Lipatan tipis peritoneum di permukaan depan hati.', function: 'Menambatkan hati ke dinding perut depan dan menandai batas lobus kanan-kiri.', position: [0.08, 0.42, 0.55] },
    { id: 'gallbladder', name: 'Kantong Empedu', description: 'Kantong berbentuk buah pir di permukaan bawah hati (organ terpisah).', function: 'Menyimpan dan memekatkan empedu, lalu melepaskannya saat makan berlemak.', position: [-0.2, -0.78, 0.5] },
    { id: 'portal-vein', name: 'Vena Porta Hepatika', description: 'Vena yang masuk melalui porta hepatis di permukaan bawah hati.', function: 'Membawa darah kaya nutrien dari usus dan limpa untuk diolah hati.', position: [-0.05, -0.42, -0.3] },
    { id: 'lobule', name: 'Lobulus Hati (mikroskopis)', description: 'Unit heksagonal berukuran sekitar 1–2 mm — ditandai secara ilustratif.', function: 'Tempat hepatosit memproses darah dari sinusoid menuju vena sentral.', position: [-0.62, -0.32, 0.56] },
  ],

  assets: {
    model: { src: '/models/liver.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: { markerId: 'marker-liver', targetIndex: 3, markerImage: '/markers/images/marker-liver.png', scale: 0.36, position: [0, 0, 0], rotation: [0, 0, 0] },
    audio: { basePath: '/audio/liver' },
  },

  simulation: null,

  comparison: {
    condition: 'Perlemakan hati hingga sirosis',
    healthy:
      'Hati sehat berwarna merah kecokelatan, permukaannya halus, dan teksturnya lunak serta seragam. Lobulus tersusun rapi sehingga darah mengalir lancar melewati hepatosit.',
    unhealthy:
      'Pada perlemakan hati, butir lemak menumpuk di dalam hepatosit sehingga hati membesar dan tampak kekuningan. Jika disertai peradangan berkepanjangan, terbentuk jaringan parut (fibrosis) yang dapat berlanjut menjadi sirosis: hati mengeras dengan permukaan berbenjol-benjol (nodul).',
    structuralChanges: [
      'Penumpukan lemak (trigliserida) di dalam hepatosit (steatosis).',
      'Peradangan dan kerusakan sel (steatohepatitis).',
      'Jaringan parut (fibrosis) mengganggu susunan lobulus.',
      'Pada sirosis, terbentuk nodul regeneratif dan aliran darah porta terhambat (hipertensi porta).',
    ],
    riskFactors: ['Obesitas, terutama lemak perut', 'Diabetes melitus tipe 2', 'Kadar trigliserida atau kolesterol tinggi', 'Konsumsi alkohol berlebihan', 'Hepatitis B atau C kronis', 'Asupan gula dan kalori berlebih serta kurang aktivitas'],
    prevention: ['Menjaga berat badan sehat', 'Membatasi gula tambahan dan minuman manis', 'Membatasi atau menghindari alkohol', 'Vaksinasi hepatitis B', 'Tidak berbagi jarum, pisau cukur, atau sikat gigi', 'Tidak mengonsumsi obat/suplemen berlebihan tanpa anjuran tenaga kesehatan'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/liver.webp)
    visualNote: 'Hati tampak lebih kecil, kekuningan, dengan permukaan berbintil (nodul regeneratif) — gambaran umum sirosis.',
    visual: { marks: [{ type: 'nodule', x: 60, y: 90, r: 6 }, { type: 'nodule', x: 90, y: 78, r: 5 }, { type: 'nodule', x: 122, y: 74, r: 6 }, { type: 'nodule', x: 80, y: 114, r: 6 }, { type: 'nodule', x: 112, y: 102, r: 5 }, { type: 'nodule', x: 145, y: 78, r: 5 }, { type: 'nodule', x: 58, y: 124, r: 5 }], tint: '#a16207' },
  },
};
