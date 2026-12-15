/** Data organ: Paru-paru. */
export default {
  id: 'lungs',
  name: 'Paru-paru',
  englishName: 'Lungs',
  latinName: 'Pulmo',
  system: 'Sistem Respirasi',
  categories: ['respirasi'],
  accent: '#38bdf8',
  tagline: 'Tempat oksigen masuk dan karbon dioksida keluar dari darah.',
  shortDescription:
    'Sepasang organ seperti spons di rongga dada tempat berlangsungnya pertukaran oksigen dan karbon dioksida.',

  content: {
    definition:
      'Paru-paru (lungs) adalah sepasang organ utama sistem pernapasan yang bertekstur lunak dan berpori seperti spons. Di dalamnya, oksigen dari udara berpindah ke darah dan karbon dioksida dari darah dibuang ke udara.',
    location:
      'Paru-paru menempati sebagian besar rongga dada (toraks) di sisi kiri dan kanan mediastinum (tempat jantung), dilindungi oleh tulang rusuk. Bagian bawahnya (basis) bertumpu pada diafragma, sedangkan puncaknya (apeks) sedikit melewati tulang selangka (klavikula).',
    functions: [
      { title: 'Pertukaran gas', text: 'Oksigen berdifusi dari alveolus ke kapiler darah, sedangkan karbon dioksida berdifusi sebaliknya.' },
      { title: 'Keseimbangan asam-basa', text: 'Dengan mengatur pembuangan CO₂, paru-paru membantu menjaga pH darah tetap stabil.' },
      { title: 'Pertahanan tubuh', text: 'Lendir (mukus), silia, dan makrofag alveolar menangkap serta membersihkan partikel dan mikroba yang terhirup.' },
      { title: 'Aliran udara untuk bersuara', text: 'Udara yang diembuskan paru-paru menggetarkan pita suara di laring sehingga kita dapat berbicara.' },
      { title: 'Fungsi metabolik', text: 'Enzim ACE pada pembuluh darah paru mengubah angiotensin I menjadi angiotensin II yang berperan dalam pengaturan tekanan darah.' },
    ],
    structure:
      'Paru-paru kanan memiliki tiga lobus (superior, medius, inferior) dan sedikit lebih besar, sedangkan paru-paru kiri memiliki dua lobus (superior dan inferior) serta lekukan jantung (incisura cardiaca). Setiap paru dibungkus pleura berlapis dua (viseral dan parietal) dengan cairan pleura di antaranya. Saluran napas bercabang seperti pohon: trakea → bronkus primer → bronkus lobaris → bronkus segmental → bronkiolus → bronkiolus respiratorius → duktus alveolaris → alveolus. Terdapat ratusan juta alveolus dengan total luas permukaan sekitar 70 m².',
    parts: [
      { name: 'Trakea (trachea)', description: 'Batang tenggorok berpenyangga cincin tulang rawan berbentuk C.' },
      { name: 'Bronkus primer (primary bronchi)', description: 'Dua cabang utama trakea yang masuk ke paru kanan dan kiri.' },
      { name: 'Bronkiolus (bronchioles)', description: 'Saluran kecil tanpa tulang rawan yang diameternya dapat diatur otot polos.' },
      { name: 'Alveolus (alveoli)', description: 'Kantong udara mikroskopis berdinding sangat tipis tempat pertukaran gas.' },
      { name: 'Pleura', description: 'Selaput ganda pembungkus paru yang mengurangi gesekan saat bernapas.' },
      { name: 'Lobus paru (lung lobes)', description: 'Tiga lobus di paru kanan dan dua lobus di paru kiri.' },
    ],
    mechanism: {
      intro:
        'Bernapas (ventilasi) terjadi karena perubahan volume rongga dada yang menimbulkan perbedaan tekanan antara udara luar dan paru-paru.',
      steps: [
        { title: 'Inspirasi', text: 'Diafragma berkontraksi dan mendatar, otot interkostal eksternal mengangkat rusuk; volume rongga dada membesar dan tekanan di paru turun sehingga udara masuk.' },
        { title: 'Difusi oksigen', text: 'Di alveolus, oksigen berdifusi ke kapiler karena tekanan parsialnya lebih tinggi, lalu diikat hemoglobin dalam sel darah merah.' },
        { title: 'Difusi karbon dioksida', text: 'CO₂ berdifusi dari darah ke alveolus karena tekanan parsialnya lebih tinggi di darah.' },
        { title: 'Ekspirasi', text: 'Saat napas tenang, diafragma dan otot interkostal relaksasi; elastisitas paru membuat volume mengecil dan udara keluar secara pasif.' },
        { title: 'Pengaturan oleh otak', text: 'Pusat pernapasan di batang otak (medula oblongata dan pons) menyesuaikan laju napas terutama berdasarkan kadar CO₂ dan pH darah.' },
      ],
    },
    relations: [
      { organId: 'heart', text: 'Ventrikel kanan mengirim darah ke paru-paru; darah kaya oksigen kembali ke atrium kiri.' },
      { organId: 'brain', text: 'Batang otak mengatur irama dan kedalaman napas secara otomatis.' },
      { organId: 'kidneys', text: 'Bersama ginjal, paru-paru menjaga keseimbangan asam-basa darah.' },
    ],
    facts: [
      'Orang dewasa saat istirahat bernapas sekitar 12–20 kali per menit.',
      'Satu tarikan napas tenang (volume tidal) berisi sekitar 500 mL udara.',
      'Paru-paru kiri lebih kecil karena berbagi ruang dengan jantung.',
      'Total luas permukaan alveolus sekitar 70 m² — sangat luas untuk pertukaran gas.',
    ],
    diseases: [
      { name: 'Asma (asthma)', description: 'Peradangan kronis saluran napas yang menyebabkan penyempitan berulang, mengi, dan sesak.' },
      { name: 'PPOK (chronic obstructive pulmonary disease/COPD)', description: 'Hambatan aliran udara menetap, mencakup emfisema dan bronkitis kronis; terutama terkait asap rokok.' },
      { name: 'Pneumonia', description: 'Infeksi yang menyebabkan alveolus terisi cairan atau nanah.' },
      { name: 'Tuberkulosis (tuberculosis/TB)', description: 'Infeksi bakteri Mycobacterium tuberculosis yang menular lewat udara.' },
      { name: 'Kanker paru (lung cancer)', description: 'Pertumbuhan sel ganas di jaringan paru; merokok adalah faktor risiko utama.' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'whoCopd', 'medlineplus', 'bodyparts3d'],

  hotspots: [
    { id: 'trachea', name: 'Trakea', description: 'Saluran udara utama berpenyangga cincin tulang rawan.', function: 'Mengalirkan udara dari laring menuju bronkus; lapisan mukus dan silia menyaring partikel.', position: [0, 1.25, 0.14] },
    { id: 'primary-bronchus', name: 'Bronkus Primer', description: 'Percabangan pertama trakea menjadi bronkus kanan dan kiri.', function: 'Menyalurkan udara ke masing-masing paru.', position: [-0.3, 0.48, 0.16] },
    { id: 'right-lung', name: 'Paru Kanan (3 lobus)', description: 'Paru yang lebih lebar dan pendek dengan lobus superior, medius, dan inferior.', function: 'Menyediakan sebagian besar permukaan pertukaran gas.', position: [-0.75, 0.15, 0.58] },
    { id: 'left-lung', name: 'Paru Kiri (2 lobus)', description: 'Paru dengan lobus superior dan inferior serta lekukan jantung (incisura cardiaca).', function: 'Melakukan pertukaran gas sambil memberi ruang untuk jantung.', position: [0.75, -0.25, 0.58] },
    { id: 'pleura', name: 'Pleura', description: 'Selaput berlapis dua yang membungkus paru dan melapisi dinding dada.', function: 'Cairan pleura mengurangi gesekan dan membantu paru mengikuti gerak dinding dada.', position: [-1.15, -0.4, 0.1] },
    { id: 'alveoli', name: 'Alveolus (mikroskopis)', description: 'Kantong udara sangat kecil di ujung bronkiolus — tidak terlihat dengan mata telanjang; ditandai secara ilustratif.', function: 'Tempat difusi O₂ ke darah dan CO₂ ke udara.', position: [0.72, -0.95, 0.35] },
  ],

  assets: {
    model: { src: '/models/lungs.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: { markerId: 'marker-lungs', targetIndex: 1, markerImage: '/markers/images/marker-lungs.png', scale: 0.36, position: [0, 0, 0], rotation: [0, 0, 0] },
    audio: { basePath: '/audio/lungs' },
  },

  simulation: 'lungs',

  comparison: {
    condition: 'PPOK / Emfisema akibat asap rokok',
    healthy:
      'Alveolus berbentuk kantong-kantong kecil yang elastis dengan dinding tipis dan luas permukaan besar. Saluran napas bersih, silia aktif menyapu lendir dan partikel keluar.',
    unhealthy:
      'Pada emfisema, dinding alveolus rusak dan menyatu membentuk ruang udara yang lebih besar sehingga luas permukaan pertukaran gas berkurang dan paru kehilangan elastisitasnya. Pada bronkitis kronis, saluran napas meradang dan memproduksi lendir berlebih.',
    structuralChanges: [
      'Dinding antar-alveolus hancur sehingga jumlah alveolus berkurang dan ruang udara membesar.',
      'Serat elastis rusak; udara terperangkap saat ekspirasi.',
      'Saluran napas kecil menyempit dan menghasilkan lendir berlebih.',
      'Pada perokok, partikel residu dapat membuat jaringan paru tampak lebih gelap.',
    ],
    riskFactors: ['Merokok (faktor risiko utama)', 'Paparan asap rokok orang lain', 'Polusi udara dalam ruang (asap biomassa saat memasak) dan luar ruang', 'Paparan debu dan bahan kimia di tempat kerja', 'Defisiensi alfa-1 antitripsin (genetik)', 'Infeksi saluran napas berat berulang di masa kanak-kanak'],
    prevention: ['Tidak merokok atau berhenti merokok', 'Menghindari asap rokok orang lain', 'Menggunakan masker yang sesuai di lingkungan berdebu atau berpolusi', 'Ventilasi yang baik saat memasak', 'Vaksinasi sesuai anjuran tenaga kesehatan', 'Aktivitas fisik teratur'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/lungs.webp)
    visualNote: 'Bercak gelap menggambarkan endapan partikel asap; tonjolan pucat menggambarkan bula (kantong udara yang melebar); paru tampak sedikit mengembang (hiperinflasi).',
    visual: { marks: [{ type: 'spot', x: 62, y: 118, r: 8 }, { type: 'spot', x: 72, y: 150, r: 6 }, { type: 'spot', x: 140, y: 112, r: 7 }, { type: 'spot', x: 136, y: 150, r: 9 }, { type: 'spot', x: 56, y: 94, r: 5 }], tint: '#334155' },
  },
};
