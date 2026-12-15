/** Data organ: Usus. */
export default {
  id: 'intestines',
  name: 'Usus',
  englishName: 'Intestines',
  latinName: 'Intestinum',
  system: 'Sistem Pencernaan',
  categories: ['pencernaan'],
  accent: '#f472b6',
  tagline: 'Saluran panjang tempat nutrien diserap dan feses dibentuk.',
  shortDescription:
    'Usus halus mencerna dan menyerap sebagian besar nutrien, sedangkan usus besar menyerap air dan membentuk feses.',

  content: {
    definition:
      'Usus (intestines) adalah saluran pencernaan panjang setelah lambung yang terdiri atas usus halus (small intestine) dan usus besar (large intestine). Usus halus merupakan tempat utama pencernaan akhir dan penyerapan nutrien, sedangkan usus besar menyerap air serta elektrolit dan membentuk feses.',
    location:
      'Usus mengisi sebagian besar rongga perut bagian tengah dan bawah. Usus halus berkelok-kelok di bagian tengah, dibingkai oleh usus besar yang naik di sisi kanan, melintang di bagian atas, turun di sisi kiri, lalu berakhir di rektum di rongga panggul.',
    functions: [
      { title: 'Pencernaan akhir', text: 'Enzim pankreas, empedu, dan enzim brush border menyelesaikan pencernaan karbohidrat, protein, dan lemak.' },
      { title: 'Penyerapan nutrien', text: 'Sebagian besar nutrien diserap di usus halus melalui vili dan mikrovili.' },
      { title: 'Penyerapan air & elektrolit', text: 'Usus halus dan usus besar menyerap sebagian besar air dari isi saluran cerna.' },
      { title: 'Pembentukan feses', text: 'Usus besar memadatkan sisa makanan menjadi feses lalu mengeluarkannya melalui defekasi.' },
      { title: 'Rumah mikrobiota', text: 'Triliunan bakteri usus memfermentasi serat dan menghasilkan vitamin K serta beberapa vitamin B.' },
      { title: 'Pertahanan imun', text: 'Jaringan limfoid seperti plak Peyer di ileum membantu melawan patogen.' },
    ],
    structure:
      'Usus halus panjangnya sekitar 3 meter pada orang hidup dan terdiri atas duodenum (sekitar 25 cm), jejunum, dan ileum. Luas permukaannya diperbesar oleh lipatan sirkular (plicae circulares), vili, dan mikrovili (brush border). Usus besar panjangnya sekitar 1,5 meter, terdiri atas sekum dengan apendiks, kolon (asendens, transversum, desendens, sigmoid), rektum, dan kanal anus. Ciri khas usus besar adalah pita otot longitudinal (tenia koli) dan kantong-kantong (haustra).',
    parts: [
      { name: 'Duodenum', description: 'Bagian awal usus halus yang menerima kimus, empedu, dan getah pankreas.' },
      { name: 'Jejunum & ileum', description: 'Bagian usus halus tempat sebagian besar penyerapan nutrien.' },
      { name: 'Sekum (cecum) & apendiks', description: 'Kantong awal usus besar dengan apendiks berbentuk seperti jari.' },
      { name: 'Kolon (colon)', description: 'Asendens, transversum, desendens, dan sigmoid — menyerap air dan elektrolit.' },
      { name: 'Rektum (rectum)', description: 'Bagian akhir yang menyimpan feses sebelum dikeluarkan.' },
      { name: 'Vili & mikrovili (villi & microvilli)', description: 'Tonjolan mikroskopis yang sangat memperluas permukaan penyerapan.' },
    ],
    mechanism: {
      intro: 'Perjalanan makanan di usus memerlukan waktu berjam-jam hingga beberapa hari, dari pencernaan akhir hingga pembentukan feses.',
      steps: [
        { title: 'Kimus masuk', text: 'Kimus dari lambung masuk ke duodenum dan bercampur dengan empedu (emulsifikasi lemak) serta getah pankreas (enzim dan bikarbonat).' },
        { title: 'Segmentasi & peristaltik', text: 'Kontraksi segmentasi mencampur isi usus, sedangkan peristaltik mendorongnya maju.' },
        { title: 'Pencernaan di brush border', text: 'Enzim pada mikrovili menyelesaikan pencernaan menjadi monosakarida, asam amino, dan asam lemak.' },
        { title: 'Penyerapan', text: 'Gula dan asam amino masuk ke kapiler menuju vena porta dan hati; lemak masuk ke pembuluh limfe (lakteal).' },
        { title: 'Usus besar', text: 'Sisa masuk ke usus besar melalui katup ileosekal; air dan elektrolit diserap, bakteri memfermentasi serat.' },
        { title: 'Defekasi', text: 'Feses disimpan di rektum hingga dikeluarkan melalui refleks defekasi.' },
      ],
    },
    relations: [
      { organId: 'stomach', text: 'Lambung mengatur laju kimus yang masuk ke duodenum.' },
      { organId: 'pancreas', text: 'Pankreas mengirim enzim pencernaan dan bikarbonat ke duodenum.' },
      { organId: 'liver', text: 'Hati mengirim empedu ke duodenum dan menerima nutrien yang diserap usus melalui vena porta.' },
      { organId: 'brain', text: 'Sistem saraf enterik di dinding usus berkomunikasi dengan otak (gut–brain axis).' },
    ],
    facts: [
      'Usus halus orang hidup panjangnya sekitar 3 meter, tetapi tampak hampir dua kali lebih panjang setelah kematian karena otot kehilangan tonus.',
      'Dinding saluran cerna memiliki sistem saraf enterik dengan ratusan juta neuron, kadang dijuluki "otak kedua".',
      'Vili dan mikrovili membuat luas permukaan usus halus sangat besar dibandingkan tabung polos.',
      'Jumlah sel bakteri di usus diperkirakan sebanding dengan jumlah sel tubuh manusia.',
    ],
    diseases: [
      { name: 'Gastroenteritis / diare akut', description: 'Peradangan saluran cerna akibat infeksi yang menyebabkan diare dan muntah.' },
      { name: 'Apendisitis (appendicitis)', description: 'Peradangan apendiks yang memerlukan penanganan segera.' },
      { name: 'Demam tifoid (typhoid fever)', description: 'Infeksi Salmonella Typhi yang menyerang usus dan menyebar ke aliran darah.' },
      { name: 'Penyakit radang usus (inflammatory bowel disease)', description: 'Penyakit Crohn dan kolitis ulseratif — peradangan kronis saluran cerna.' },
      { name: 'Sindrom iritasi usus (irritable bowel syndrome)', description: 'Gangguan fungsi usus dengan nyeri perut dan perubahan pola BAB.' },
      { name: 'Kanker kolorektal (colorectal cancer)', description: 'Keganasan kolon atau rektum yang sering berawal dari polip.' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'niddkDigestive', 'nciColorectal', 'bodyparts3d'],

  hotspots: [
    { id: 'small-intestine', name: 'Usus Halus (jejunum & ileum)', description: 'Saluran berkelok-kelok di bagian tengah perut.', function: 'Pencernaan akhir dan penyerapan sebagian besar nutrien.', position: [0, 0.15, 0.28] },
    { id: 'cecum', name: 'Sekum', description: 'Kantong awal usus besar di perut kanan bawah.', function: 'Menerima isi usus halus melalui katup ileosekal.', position: [-0.88, -0.78, 0.22] },
    { id: 'appendix', name: 'Apendiks', description: 'Tonjolan sempit seperti jari yang menempel pada sekum.', function: 'Mengandung jaringan limfoid; perannya dalam imunitas dan mikrobiota masih diteliti.', position: [-0.78, -1.18, 0.12] },
    { id: 'ascending-colon', name: 'Kolon Asendens', description: 'Bagian kolon yang naik di sisi kanan perut.', function: 'Menyerap air dan elektrolit.', position: [-0.95, 0.15, 0.22] },
    { id: 'transverse-colon', name: 'Kolon Transversum', description: 'Bagian kolon yang melintang di perut atas.', function: 'Melanjutkan penyerapan air dan fermentasi oleh bakteri.', position: [0, 0.88, 0.22] },
    { id: 'descending-colon', name: 'Kolon Desendens', description: 'Bagian kolon yang turun di sisi kiri perut.', function: 'Menyimpan dan memadatkan feses.', position: [0.95, 0.05, 0.22] },
    { id: 'rectum', name: 'Rektum', description: 'Bagian akhir usus besar di rongga panggul.', function: 'Menyimpan feses dan memicu refleks defekasi saat teregang.', position: [0.05, -1.28, 0.18] },
  ],

  assets: {
    model: { src: '/models/intestines.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: { markerId: 'marker-intestines', targetIndex: 6, markerImage: '/markers/images/marker-intestines.png', scale: 0.36, position: [0, 0, 0], rotation: [0, 0, 0] },
    audio: { basePath: '/audio/intestines' },
  },

  simulation: null,

  comparison: {
    condition: 'Polip dan kanker kolorektal',
    healthy:
      'Mukosa kolon halus dan sel-selnya diperbarui secara teratur. Isi usus bergerak lancar dan feses terbentuk normal.',
    unhealthy:
      'Sel mukosa tumbuh berlebihan membentuk tonjolan (polip). Sebagian polip jenis adenoma, dalam waktu bertahun-tahun, dapat berubah menjadi kanker yang menyusup ke dinding usus dan menyebar. Gejala dapat berupa perubahan pola BAB, darah pada feses, atau penurunan berat badan.',
    structuralChanges: [
      'Muncul polip yang menonjol dari permukaan mukosa.',
      'Sel polip dapat mengalami perubahan menjadi ganas secara bertahap.',
      'Tumor dapat mempersempit rongga usus dan menembus lapisan dinding.',
      'Deteksi dini melalui skrining memungkinkan polip diangkat sebelum menjadi kanker.',
    ],
    riskFactors: ['Usia (risiko meningkat seiring bertambahnya usia)', 'Riwayat keluarga atau riwayat polip', 'Penyakit radang usus jangka panjang', 'Pola makan rendah serat dan tinggi daging merah/olahan', 'Obesitas dan kurang aktivitas fisik', 'Merokok dan alkohol'],
    prevention: ['Skrining kanker kolorektal sesuai usia dan anjuran tenaga kesehatan', 'Makan tinggi serat: sayur, buah, dan biji-bijian utuh', 'Membatasi daging olahan dan daging merah', 'Aktif bergerak dan menjaga berat badan', 'Tidak merokok dan membatasi alkohol'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/intestines.webp)
    visualNote: 'Benjolan merah pada usus besar menggambarkan polip; benjolan besar gelap menggambarkan massa tumor. Polip sebenarnya tumbuh di lapisan dalam usus.',
    visual: { marks: [{ type: 'polyp', x: 150, y: 110, r: 6 }, { type: 'polyp', x: 150, y: 142, r: 5 }, { type: 'polyp', x: 102, y: 40, r: 6 }, { type: 'polyp', x: 50, y: 128, r: 5 }], tint: '#9d174d' },
  },
};
