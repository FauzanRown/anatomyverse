/** Data organ: Lambung. */
export default {
  id: 'stomach',
  name: 'Lambung',
  englishName: 'Stomach',
  latinName: 'Gaster',
  system: 'Sistem Pencernaan',
  categories: ['pencernaan'],
  accent: '#fb923c',
  tagline: 'Kantong berotot yang mengaduk dan mulai mencerna protein.',
  shortDescription:
    'Kantong berbentuk huruf J yang menampung makanan, mengaduknya menjadi kimus, dan memulai pencernaan protein dengan asam dan pepsin.',

  content: {
    definition:
      'Lambung (stomach) adalah bagian saluran pencernaan yang melebar seperti kantong berbentuk huruf J. Lambung menampung makanan, mencampurnya dengan getah lambung, dan memulai pencernaan protein secara kimiawi sebelum makanan diteruskan ke usus halus.',
    location:
      'Lambung terletak di rongga perut kiri atas (regio epigastrium dan hipokondrium kiri), tepat di bawah diafragma, di antara kerongkongan (esofagus) dan bagian awal usus halus (duodenum).',
    functions: [
      { title: 'Menampung makanan', text: 'Dinding lambung dapat meregang sehingga makanan dapat ditampung sementara dan dilepaskan sedikit demi sedikit.' },
      { title: 'Pencernaan mekanis', text: 'Tiga lapis otot mengaduk makanan menjadi bubur yang disebut kimus (chyme).' },
      { title: 'Pencernaan kimiawi protein', text: 'Enzim pepsin mulai memecah protein menjadi rantai yang lebih pendek.' },
      { title: 'Pertahanan', text: 'Asam lambung (HCl) membunuh banyak mikroba yang masuk bersama makanan.' },
      { title: 'Faktor intrinsik', text: 'Sel parietal menghasilkan faktor intrinsik yang diperlukan untuk penyerapan vitamin B12 di ileum.' },
      { title: 'Fungsi hormonal', text: 'Menghasilkan gastrin (merangsang sekresi asam) dan ghrelin (memicu rasa lapar).' },
    ],
    structure:
      'Lambung terbagi menjadi kardia (dekat muara esofagus), fundus (bagian kubah di atas), korpus (badan), serta antrum dan kanal pilorus yang berakhir di sfingter pilorus. Tepi cekung disebut kurvatura minor dan tepi cembung disebut kurvatura mayor. Dindingnya terdiri atas mukosa (dengan sumur lambung/gastric pits dan kelenjar lambung), submukosa, muskularis eksterna yang khas karena memiliki tiga lapis otot (oblik, sirkular, longitudinal), dan serosa. Saat kosong, mukosa membentuk lipatan yang disebut rugae.',
    parts: [
      { name: 'Kardia (cardia)', description: 'Daerah di sekitar muara esofagus.' },
      { name: 'Fundus', description: 'Bagian berbentuk kubah di atas kardia, sering berisi udara.' },
      { name: 'Korpus (body)', description: 'Bagian terbesar lambung tempat sebagian besar kelenjar penghasil asam.' },
      { name: 'Antrum pilorus (pyloric antrum)', description: 'Bagian bawah yang menggiling kimus dengan kuat.' },
      { name: 'Sfingter pilorus (pyloric sphincter)', description: 'Cincin otot yang mengatur keluarnya kimus ke duodenum.' },
      { name: 'Sel-sel kelenjar lambung', description: 'Sel parietal (HCl & faktor intrinsik), sel chief (pepsinogen), sel mukus, dan sel G (gastrin).' },
    ],
    mechanism: {
      intro: 'Sekresi dan gerak lambung diatur oleh saraf dan hormon dalam tiga fase.',
      steps: [
        { title: 'Fase sefalik', text: 'Melihat, mencium, atau memikirkan makanan merangsang sekresi lambung melalui saraf vagus.' },
        { title: 'Fase gastrik', text: 'Makanan meregangkan lambung dan protein memicu pelepasan gastrin; sekresi HCl dan pepsinogen meningkat, lalu pepsinogen diaktifkan asam menjadi pepsin.' },
        { title: 'Pengadukan', text: 'Gelombang peristaltik mencampur makanan dengan getah lambung hingga menjadi kimus.' },
        { title: 'Fase intestinal', text: 'Sfingter pilorus melepaskan kimus sedikit demi sedikit; duodenum memperlambat pengosongan melalui hormon (sekretin, CCK) dan refleks saraf.' },
        { title: 'Perlindungan diri', text: 'Lapisan mukus tebal dan bikarbonat melindungi dinding lambung dari asam dan pepsinnya sendiri.' },
      ],
    },
    relations: [
      { organId: 'intestines', text: 'Kimus diteruskan ke duodenum untuk pencernaan lanjutan dan penyerapan.' },
      { organId: 'pancreas', text: 'Bikarbonat dari pankreas menetralkan kimus asam yang keluar dari lambung.' },
      { organId: 'liver', text: 'Empedu dari hati membantu mencerna lemak dari makanan yang telah diolah lambung.' },
      { organId: 'brain', text: 'Saraf vagus menghubungkan otak dan lambung; hormon ghrelin memberi sinyal lapar ke otak.' },
    ],
    facts: [
      'pH getah lambung sangat asam, umumnya sekitar 1,5–3,5.',
      'Lambung memiliki tiga lapis otot, sedangkan sebagian besar saluran cerna lain hanya dua.',
      'Lapisan sel permukaan lambung diperbarui setiap beberapa hari.',
      'Saat kosong, lipatan rugae membuat lambung dapat mengembang saat diisi makanan.',
    ],
    diseases: [
      { name: 'Gastritis', description: 'Peradangan lapisan mukosa lambung.' },
      { name: 'Tukak peptik (peptic ulcer)', description: 'Luka terbuka di lambung atau duodenum, umumnya akibat infeksi Helicobacter pylori atau obat antiinflamasi nonsteroid (OAINS).' },
      { name: 'Penyakit refluks gastroesofageal (GERD)', description: 'Naiknya isi lambung ke esofagus yang menimbulkan rasa panas di dada (heartburn).' },
      { name: 'Dispepsia fungsional (functional dyspepsia)', description: 'Rasa tidak nyaman di ulu hati berulang tanpa kelainan struktural yang jelas.' },
      { name: 'Kanker lambung (gastric cancer)', description: 'Keganasan pada dinding lambung; infeksi H. pylori kronis termasuk faktor risikonya.' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'niddkDigestive', 'niddkUlcer', 'bodyparts3d'],

  hotspots: [
    { id: 'esophagus', name: 'Esofagus (bagian bawah)', description: 'Ujung bawah kerongkongan yang bermuara ke lambung.', function: 'Menyalurkan makanan ke lambung; sfingter esofagus bawah mencegah refluks.', position: [0, 1.25, 0.14] },
    { id: 'cardia', name: 'Kardia', description: 'Daerah lambung di sekitar muara esofagus.', function: 'Tempat masuknya makanan; mengandung kelenjar penghasil mukus.', position: [0.14, 0.72, 0.32] },
    { id: 'fundus', name: 'Fundus', description: 'Bagian lambung berbentuk kubah di atas kardia.', function: 'Menampung makanan dan udara sementara.', position: [0.62, 0.88, 0.32] },
    { id: 'body', name: 'Korpus', description: 'Badan lambung, bagian terbesar.', function: 'Tempat utama sekresi asam dan pepsinogen serta pencampuran makanan.', position: [0.9, 0.25, 0.48] },
    { id: 'antrum', name: 'Antrum Pilorus', description: 'Bagian bawah lambung sebelum pilorus.', function: 'Menggiling kimus dengan kontraksi kuat; sel G di sini menghasilkan gastrin.', position: [0.12, -0.68, 0.36] },
    { id: 'pylorus', name: 'Sfingter Pilorus', description: 'Cincin otot di ujung lambung.', function: 'Mengatur pengeluaran kimus sedikit demi sedikit ke duodenum.', position: [-0.6, -0.46, 0.32] },
  ],

  assets: {
    model: { src: '/models/stomach.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: { markerId: 'marker-stomach', targetIndex: 5, markerImage: '/markers/images/marker-stomach.png', scale: 0.36, position: [0, 0, 0], rotation: [0, 0, 0] },
    audio: { basePath: '/audio/stomach' },
  },

  simulation: null,

  comparison: {
    condition: 'Tukak lambung (gastric ulcer)',
    healthy:
      'Mukosa lambung utuh dan dilindungi lapisan mukus serta bikarbonat. Keseimbangan antara asam-pepsin dan mekanisme pertahanan mukosa terjaga.',
    unhealthy:
      'Terbentuk luka terbuka pada mukosa yang menembus hingga lapisan lebih dalam (submukosa atau otot). Jaringan di sekitar luka meradang. Tukak dapat menyebabkan perdarahan atau, pada kasus berat, perforasi (lubang) dinding lambung.',
    structuralChanges: [
      'Pertahanan mukus dan bikarbonat melemah, misalnya akibat H. pylori atau OAINS.',
      'Asam dan pepsin merusak mukosa hingga terbentuk luka (ulkus).',
      'Peradangan dan pembengkakan di sekitar luka.',
      'Catatan: makanan pedas dan stres psikologis bukan penyebab utama tukak, meski dapat memperberat keluhan.',
    ],
    riskFactors: ['Infeksi Helicobacter pylori', 'Penggunaan OAINS (misalnya aspirin, ibuprofen) jangka panjang', 'Merokok', 'Konsumsi alkohol berlebihan', 'Usia lanjut', 'Stres fisik berat, misalnya sakit kritis'],
    prevention: ['Menggunakan OAINS sesuai anjuran tenaga kesehatan', 'Berhenti merokok', 'Membatasi alkohol', 'Menjaga kebersihan makanan, air minum, dan tangan', 'Memeriksakan diri bila nyeri ulu hati berulang, muntah darah, atau BAB hitam'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/stomach.webp)
    visualNote: 'Cekungan merah tua dengan tepi kemerahan di kurvatura minor menggambarkan tukak. Tukak sebenarnya berada di lapisan dalam (mukosa); di sini ditampilkan di permukaan agar terlihat.',
    visual: { marks: [{ type: 'ulcer', x: 112, y: 132, r: 7 }, { type: 'ulcer', x: 140, y: 140, r: 5 }], tint: '#9a3412' },
  },
};
