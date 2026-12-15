/** Data organ: Jantung. Edit teks, hotspot, dan aset langsung di file ini. */
export default {
  id: 'heart',
  name: 'Jantung',
  englishName: 'Heart',
  latinName: 'Cor',
  system: 'Sistem Kardiovaskular',
  categories: ['kardiovaskular'],
  accent: '#fb7185',
  tagline: 'Pompa berotot yang mengalirkan darah ke seluruh tubuh.',
  shortDescription:
    'Organ berotot berongga dengan empat ruang yang memompa darah kaya oksigen ke tubuh dan darah miskin oksigen ke paru-paru.',

  content: {
    definition:
      'Jantung (heart) adalah organ berotot berongga yang memompa darah ke seluruh tubuh melalui pembuluh darah. Dindingnya tersusun terutama oleh otot jantung (cardiac muscle) yang bekerja di luar kesadaran (involunter) dan berkontraksi secara ritmis sepanjang hidup.',
    location:
      'Jantung terletak di rongga dada (toraks), tepatnya di mediastinum, di antara kedua paru-paru, di belakang tulang dada (sternum), dan di atas diafragma. Sekitar dua pertiga massanya berada di sebelah kiri garis tengah tubuh, dengan ujung (apeks) mengarah ke kiri bawah depan. Ukurannya kira-kira sebesar kepalan tangan orang dewasa dengan berat sekitar 250–350 gram.',
    functions: [
      { title: 'Sirkulasi sistemik', text: 'Memompa darah kaya oksigen dan nutrien dari ventrikel kiri ke seluruh jaringan tubuh melalui aorta.' },
      { title: 'Sirkulasi pulmonal', text: 'Memompa darah miskin oksigen dari ventrikel kanan ke paru-paru untuk pertukaran gas.' },
      { title: 'Menjaga aliran satu arah', text: 'Empat katup jantung memastikan darah mengalir searah dan mencegah aliran balik (regurgitasi).' },
      { title: 'Fungsi endokrin', text: 'Sel otot atrium melepaskan hormon ANP (atrial natriuretic peptide) yang membantu menurunkan volume dan tekanan darah.' },
    ],
    structure:
      'Jantung dibungkus perikardium (pericardium), kantong berlapis ganda berisi sedikit cairan pelumas. Dinding jantung terdiri atas tiga lapisan: epikardium (lapisan luar), miokardium (lapisan otot yang paling tebal), dan endokardium (lapisan dalam). Jantung memiliki empat ruang: dua atrium (serambi) di bagian atas dan dua ventrikel (bilik) di bagian bawah, dipisahkan oleh sekat (septum). Empat katup mengatur aliran: katup trikuspid, pulmonal, mitral (bikuspid), dan aorta. Dinding ventrikel kiri paling tebal karena memompa darah ke seluruh tubuh.',
    parts: [
      { name: 'Atrium kanan (right atrium)', description: 'Menerima darah miskin oksigen dari vena kava superior, vena kava inferior, dan sinus koroner.' },
      { name: 'Ventrikel kanan (right ventricle)', description: 'Memompa darah miskin oksigen ke paru-paru melalui trunkus pulmonalis.' },
      { name: 'Atrium kiri (left atrium)', description: 'Menerima darah kaya oksigen dari paru-paru melalui vena pulmonalis.' },
      { name: 'Ventrikel kiri (left ventricle)', description: 'Ruang dengan dinding paling tebal; memompa darah kaya oksigen ke aorta.' },
      { name: 'Katup jantung (heart valves)', description: 'Trikuspid, pulmonal, mitral, dan aorta — membuka dan menutup mengikuti perbedaan tekanan.' },
      { name: 'Nodus sinoatrial (SA node)', description: 'Pacu jantung alami di dinding atrium kanan yang memulai setiap denyut.' },
      { name: 'Arteri koroner (coronary arteries)', description: 'Pembuluh yang memasok darah kaya oksigen ke otot jantung itu sendiri.' },
    ],
    mechanism: {
      intro:
        'Satu siklus jantung (cardiac cycle) berlangsung sekitar 0,8 detik pada denyut 75 kali per menit dan terdiri atas fase kontraksi (sistol) dan relaksasi (diastol).',
      steps: [
        { title: 'Impuls dimulai', text: 'Nodus SA di atrium kanan menghasilkan impuls listrik yang menyebar ke kedua atrium sehingga atrium berkontraksi.' },
        { title: 'Jeda di nodus AV', text: 'Impuls diperlambat sesaat di nodus atrioventrikular (AV node) agar ventrikel terisi penuh sebelum berkontraksi.' },
        { title: 'Kontraksi ventrikel', text: 'Impuls menyebar melalui berkas His dan serabut Purkinje, ventrikel berkontraksi (sistol ventrikel), katup trikuspid dan mitral menutup.' },
        { title: 'Darah dipompa keluar', text: 'Katup pulmonal dan aorta membuka; ventrikel kanan memompa ke paru-paru, ventrikel kiri memompa ke aorta.' },
        { title: 'Relaksasi', text: 'Ventrikel relaksasi (diastol), katup pulmonal dan aorta menutup, lalu ruang jantung terisi darah kembali.' },
      ],
    },
    relations: [
      { organId: 'lungs', text: 'Sirkulasi pulmonal membawa darah ke paru-paru untuk melepas CO₂ dan mengambil O₂.' },
      { organId: 'kidneys', text: 'Ginjal menerima sekitar 20–25% curah jantung dan membantu mengatur volume serta tekanan darah (sistem renin-angiotensin-aldosteron).' },
      { organId: 'brain', text: 'Pusat kardiovaskular di batang otak menyesuaikan denyut dan kekuatan kontraksi melalui saraf otonom.' },
      { organId: 'liver', text: 'Darah dari hati kembali ke jantung melalui vena hepatika dan vena kava inferior.' },
    ],
    facts: [
      'Jantung orang dewasa berdenyut sekitar 100.000 kali per hari.',
      'Saat istirahat, jantung memompa sekitar 5 liter darah per menit (curah jantung/cardiac output).',
      'Bunyi "lub-dub" berasal dari penutupan katup jantung, bukan dari kontraksi otot.',
      'Otot jantung memiliki sel pacu sendiri sehingga dapat berdenyut tanpa perintah langsung dari otak.',
    ],
    diseases: [
      { name: 'Penyakit jantung koroner (coronary artery disease)', description: 'Penyempitan arteri koroner akibat plak aterosklerosis sehingga pasokan darah ke otot jantung berkurang.' },
      { name: 'Serangan jantung (myocardial infarction)', description: 'Kematian sebagian otot jantung karena aliran darah koroner tersumbat; kondisi gawat darurat.' },
      { name: 'Gagal jantung (heart failure)', description: 'Jantung tidak mampu memompa darah sesuai kebutuhan tubuh.' },
      { name: 'Aritmia (arrhythmia)', description: 'Irama jantung terlalu cepat, terlalu lambat, atau tidak teratur, misalnya fibrilasi atrium.' },
      { name: 'Penyakit katup jantung (valvular heart disease)', description: 'Katup menyempit (stenosis) atau tidak menutup rapat (regurgitasi).' },
    ],
  },
  references: ['openstax', 'guyton', 'grays', 'nhlbiHeart', 'whoCvd', 'bodyparts3d'],

  /** Posisi hotspot dalam ruang model ternormalisasi (lihat README > Hotspot). */
  hotspots: [
    { id: 'right-atrium', name: 'Atrium Kanan', description: 'Ruang di kanan atas jantung yang menampung darah miskin oksigen dari seluruh tubuh.', function: 'Menerima darah dari vena kava dan meneruskannya ke ventrikel kanan melalui katup trikuspid.', position: [-0.72, 0.28, 0.42] },
    { id: 'right-ventricle', name: 'Ventrikel Kanan', description: 'Bilik di bagian depan bawah jantung dengan dinding lebih tipis dari ventrikel kiri.', function: 'Memompa darah miskin oksigen ke paru-paru melalui trunkus pulmonalis.', position: [-0.2, -0.3, 0.68] },
    { id: 'left-ventricle', name: 'Ventrikel Kiri', description: 'Bilik dengan dinding otot paling tebal yang membentuk apeks jantung.', function: 'Memompa darah kaya oksigen ke seluruh tubuh melalui aorta.', position: [0.48, -0.55, 0.42] },
    { id: 'left-atrium', name: 'Atrium Kiri', description: 'Ruang di bagian belakang atas jantung.', function: 'Menerima darah kaya oksigen dari vena pulmonalis dan meneruskannya ke ventrikel kiri melalui katup mitral.', position: [0.42, 0.5, -0.32] },
    { id: 'aorta', name: 'Aorta', description: 'Arteri terbesar tubuh yang keluar dari ventrikel kiri dan melengkung (arkus aorta).', function: 'Mendistribusikan darah kaya oksigen ke sirkulasi sistemik.', position: [0.22, 1.28, -0.1] },
    { id: 'pulmonary-trunk', name: 'Trunkus Pulmonalis', description: 'Pembuluh besar yang keluar dari ventrikel kanan lalu bercabang menjadi arteri pulmonalis kanan dan kiri.', function: 'Mengalirkan darah miskin oksigen ke paru-paru.', position: [0.08, 0.86, 0.45] },
    { id: 'superior-vena-cava', name: 'Vena Kava Superior', description: 'Vena besar yang bermuara ke atrium kanan dari arah atas.', function: 'Membawa darah miskin oksigen dari kepala, leher, dan lengan kembali ke jantung.', position: [-0.62, 1.22, 0.1] },
  ],

  assets: {
    model: { src: '/models/heart.glb', rotation: [0, 0, 0], scale: 1, source: 'bodyparts3d' },
    ar: {
      markerId: 'marker-heart',
      targetIndex: 0,
      markerImage: '/markers/images/marker-heart.png',
      scale: 0.36,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
    },
    audio: { basePath: '/audio/heart' },
  },

  simulation: 'heart',

  comparison: {
    condition: 'Penyakit Jantung Koroner (aterosklerosis koroner)',
    healthy:
      'Arteri koroner lentur dengan rongga (lumen) lebar dan dinding bagian dalam yang halus, sehingga otot jantung (miokardium) mendapat pasokan oksigen yang cukup, termasuk saat beraktivitas berat.',
    unhealthy:
      'Plak yang tersusun atas lemak, kolesterol, kalsium, dan sel radang menumpuk di dinding arteri koroner sehingga lumen menyempit. Plak dapat pecah dan memicu bekuan darah yang menyumbat aliran — inilah mekanisme umum serangan jantung.',
    structuralChanges: [
      'Dinding arteri koroner menebal dan menjadi kaku (aterosklerosis).',
      'Rongga pembuluh menyempit sehingga aliran darah ke miokardium berkurang (iskemia).',
      'Bagian otot jantung yang lama kekurangan oksigen dapat mati dan digantikan jaringan parut yang tidak dapat berkontraksi.',
      'Dalam jangka panjang, kerja pompa dapat menurun dan berujung pada gagal jantung.',
    ],
    riskFactors: ['Tekanan darah tinggi (hipertensi)', 'Kolesterol LDL tinggi', 'Merokok', 'Diabetes melitus', 'Obesitas dan kurang aktivitas fisik', 'Pola makan tinggi garam dan lemak jenuh', 'Usia dan riwayat keluarga'],
    prevention: ['Tidak merokok dan menghindari asap rokok', 'Aktivitas fisik intensitas sedang minimal 150 menit per minggu', 'Perbanyak sayur, buah, dan biji-bijian utuh; batasi garam dan lemak jenuh', 'Periksa tekanan darah, gula darah, dan kolesterol secara berkala', 'Menjaga berat badan sehat dan mengelola stres'],
    // keterangan gambar ilustrasi kondisi (public/images/conditions/heart.webp)
    visualNote: 'Bintil kuning pada arteri koroner menggambarkan plak; area pucat di dinding depan dekat apeks menggambarkan otot jantung yang rusak (infark lama).',
    visual: { marks: [{ type: 'plaque', x: 88, y: 98, r: 7 }, { type: 'plaque', x: 124, y: 104, r: 6 }, { type: 'plaque', x: 104, y: 134, r: 6 }], tint: '#7f1d1d' },
  },
};
