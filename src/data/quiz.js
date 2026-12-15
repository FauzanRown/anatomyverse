/**
 * Bank soal kuis pilihan ganda per organ.
 * answer = indeks opsi yang benar (0-based).
 */
export const QUIZ_BANK = {
  heart: [
    { q: 'Ruang jantung manakah yang memompa darah kaya oksigen ke seluruh tubuh?', options: ['Atrium kanan', 'Ventrikel kanan', 'Atrium kiri', 'Ventrikel kiri'], answer: 3, explanation: 'Ventrikel kiri memompa darah kaya oksigen ke aorta. Karena bebannya paling berat, dindingnya paling tebal.' },
    { q: 'Struktur yang berperan sebagai pacu jantung alami adalah…', options: ['Nodus sinoatrial (SA node)', 'Katup mitral', 'Septum interventrikular', 'Arteri koroner'], answer: 0, explanation: 'Nodus SA di dinding atrium kanan memulai impuls listrik setiap denyut jantung.' },
    { q: 'Ke mana ventrikel kanan memompa darah?', options: ['Ke aorta', 'Ke paru-paru melalui trunkus pulmonalis', 'Ke otak', 'Ke atrium kiri'], answer: 1, explanation: 'Ventrikel kanan mengirim darah miskin oksigen ke paru-paru (sirkulasi pulmonal).' },
    { q: 'Penyakit jantung koroner terutama disebabkan oleh…', options: ['Infeksi katup jantung', 'Penumpukan plak di arteri koroner', 'Kelebihan sel darah merah', 'Pembesaran atrium kanan'], answer: 1, explanation: 'Plak aterosklerosis mempersempit arteri koroner sehingga pasokan darah ke otot jantung berkurang.' },
    { q: 'Bunyi jantung "lub-dub" terutama berasal dari…', options: ['Gesekan perikardium', 'Aliran darah di vena', 'Penutupan katup jantung', 'Kontraksi diafragma'], answer: 2, explanation: 'Bunyi jantung pertama dan kedua terutama berasal dari penutupan katup atrioventrikular lalu katup semilunar.' },
  ],
  lungs: [
    { q: 'Pertukaran gas di paru-paru terjadi di…', options: ['Trakea', 'Bronkus primer', 'Alveolus', 'Pleura'], answer: 2, explanation: 'Alveolus memiliki dinding sangat tipis yang dikelilingi kapiler sehingga O₂ dan CO₂ dapat berdifusi.' },
    { q: 'Berapa jumlah lobus paru-paru kanan?', options: ['Satu', 'Dua', 'Tiga', 'Empat'], answer: 2, explanation: 'Paru kanan memiliki tiga lobus (superior, medius, inferior), paru kiri dua lobus.' },
    { q: 'Apa yang terjadi pada diafragma saat inspirasi?', options: ['Relaksasi dan naik', 'Berkontraksi dan mendatar', 'Tidak bergerak', 'Bergetar cepat'], answer: 1, explanation: 'Diafragma berkontraksi dan mendatar sehingga volume rongga dada membesar dan udara masuk.' },
    { q: 'Faktor risiko utama PPOK (COPD) adalah…', options: ['Kurang minum air', 'Merokok', 'Kurang tidur', 'Konsumsi gula'], answer: 1, explanation: 'Asap rokok adalah faktor risiko utama PPOK, disusul polusi udara dan paparan di tempat kerja.' },
    { q: 'Lekukan pada paru-paru kiri tempat jantung berada disebut…', options: ['Hilum', 'Incisura cardiaca', 'Karina', 'Apeks'], answer: 1, explanation: 'Incisura cardiaca (cardiac notch) adalah lekukan di paru kiri yang memberi ruang bagi jantung.' },
  ],
  kidneys: [
    { q: 'Unit fungsional terkecil ginjal adalah…', options: ['Nefron', 'Neuron', 'Alveolus', 'Lobulus'], answer: 0, explanation: 'Nefron terdiri atas glomerulus, kapsul Bowman, dan tubulus; setiap ginjal memiliki sekitar satu juta nefron.' },
    { q: 'Proses pertama pembentukan urine di glomerulus adalah…', options: ['Sekresi', 'Reabsorpsi', 'Filtrasi', 'Ekskresi'], answer: 2, explanation: 'Filtrasi glomerulus menyaring air dan zat terlarut kecil dari darah ke kapsul Bowman.' },
    { q: 'Hormon dari ginjal yang merangsang pembentukan sel darah merah adalah…', options: ['Insulin', 'Eritropoietin', 'Gastrin', 'Adrenalin'], answer: 1, explanation: 'Eritropoietin (EPO) merangsang sumsum tulang membentuk sel darah merah.' },
    { q: 'Saluran yang membawa urine dari ginjal ke kandung kemih adalah…', options: ['Uretra', 'Ureter', 'Arteri renalis', 'Duktus koledokus'], answer: 1, explanation: 'Ureter mengalirkan urine dari pelvis ginjal ke kandung kemih dengan gerak peristaltik.' },
    { q: 'Penyebab tersering penyakit ginjal kronis adalah…', options: ['Diabetes melitus', 'Asma', 'Migrain', 'Gastritis'], answer: 0, explanation: 'Diabetes dan hipertensi adalah penyebab tersering penyakit ginjal kronis.' },
  ],
  liver: [
    { q: 'Sebagian besar darah yang masuk ke hati berasal dari…', options: ['Arteri hepatika', 'Vena porta hepatika', 'Aorta', 'Vena kava superior'], answer: 1, explanation: 'Sekitar 75% darah hati berasal dari vena porta yang membawa darah kaya nutrien dari usus.' },
    { q: 'Cairan yang diproduksi hati untuk membantu mencerna lemak adalah…', options: ['Empedu', 'Pepsin', 'Insulin', 'Saliva'], answer: 0, explanation: 'Empedu mengemulsikan lemak sehingga lebih mudah dicerna dan diserap.' },
    { q: 'Hati mengubah amonia yang beracun menjadi…', options: ['Glukosa', 'Urea', 'Asam lambung', 'Bilirubin'], answer: 1, explanation: 'Amonia diubah menjadi urea di hati, lalu urea dibuang oleh ginjal.' },
    { q: 'Organ penyimpan empedu yang menempel di bawah hati adalah…', options: ['Pankreas', 'Limpa', 'Kantong empedu', 'Duodenum'], answer: 2, explanation: 'Kantong empedu menyimpan dan memekatkan empedu sebelum dilepas ke duodenum.' },
    { q: 'Kondisi ketika jaringan hati digantikan jaringan parut dan nodul disebut…', options: ['Hepatitis A', 'Sirosis', 'Steatosis ringan', 'Kolelitiasis'], answer: 1, explanation: 'Sirosis adalah tahap lanjut kerusakan hati dengan fibrosis luas dan nodul regeneratif.' },
  ],
  brain: [
    { q: 'Lobus otak yang menjadi pusat penglihatan adalah…', options: ['Frontal', 'Parietal', 'Temporal', 'Oksipital'], answer: 3, explanation: 'Lobus oksipital di bagian belakang otak mengolah informasi visual.' },
    { q: 'Bagian otak yang mengatur keseimbangan dan koordinasi gerak adalah…', options: ['Serebelum', 'Hipotalamus', 'Lobus frontal', 'Korpus kalosum'], answer: 0, explanation: 'Serebelum (otak kecil) menyempurnakan koordinasi, keseimbangan, dan ketepatan gerak.' },
    { q: 'Fungsi vital seperti napas dan denyut jantung diatur oleh…', options: ['Lobus oksipital', 'Batang otak', 'Lobus parietal', 'Korteks visual'], answer: 1, explanation: 'Batang otak, khususnya medula oblongata dan pons, mengatur fungsi vital otomatis.' },
    { q: 'Struktur yang menghubungkan hemisfer kiri dan kanan adalah…', options: ['Korpus kalosum', 'Meningen', 'Ventrikel', 'Medula oblongata'], answer: 0, explanation: 'Korpus kalosum adalah berkas serabut saraf besar yang menghubungkan kedua hemisfer.' },
    { q: 'Faktor risiko utama stroke adalah…', options: ['Hipertensi', 'Rabun jauh', 'Alergi debu', 'Kekurangan vitamin C'], answer: 0, explanation: 'Tekanan darah tinggi adalah faktor risiko utama stroke yang dapat dikendalikan.' },
  ],
  stomach: [
    { q: 'Enzim lambung yang memulai pencernaan protein adalah…', options: ['Amilase', 'Lipase', 'Pepsin', 'Laktase'], answer: 2, explanation: 'Pepsinogen diaktifkan oleh asam lambung menjadi pepsin yang memecah protein.' },
    { q: 'Cincin otot yang mengatur keluarnya isi lambung ke duodenum adalah…', options: ['Sfingter pilorus', 'Sfingter Oddi', 'Fundus', 'Kardia'], answer: 0, explanation: 'Sfingter pilorus melepaskan kimus sedikit demi sedikit ke duodenum.' },
    { q: 'Sel parietal lambung menghasilkan…', options: ['Pepsinogen dan gastrin', 'HCl dan faktor intrinsik', 'Insulin dan glukagon', 'Empedu'], answer: 1, explanation: 'Sel parietal menghasilkan asam klorida (HCl) dan faktor intrinsik untuk penyerapan vitamin B12.' },
    { q: 'Penyebab tersering tukak peptik adalah…', options: ['Makanan pedas', 'Infeksi H. pylori dan penggunaan OAINS', 'Minum air dingin', 'Kurang tidur'], answer: 1, explanation: 'Infeksi Helicobacter pylori dan obat antiinflamasi nonsteroid adalah penyebab utama tukak peptik.' },
    { q: 'Ciri khas otot dinding lambung dibanding bagian saluran cerna lain adalah…', options: ['Tidak memiliki otot', 'Memiliki tiga lapis otot', 'Ototnya berupa otot rangka', 'Hanya memiliki satu lapis otot'], answer: 1, explanation: 'Lambung memiliki lapisan otot oblik, sirkular, dan longitudinal untuk mengaduk makanan.' },
  ],
  intestines: [
    { q: 'Sebagian besar penyerapan nutrien terjadi di…', options: ['Lambung', 'Usus halus', 'Kolon', 'Rektum'], answer: 1, explanation: 'Usus halus dengan vili dan mikrovilinya merupakan tempat utama penyerapan nutrien.' },
    { q: 'Struktur yang memperluas permukaan penyerapan usus halus adalah…', options: ['Haustra', 'Vili dan mikrovili', 'Tenia koli', 'Rugae'], answer: 1, explanation: 'Lipatan sirkular, vili, dan mikrovili sangat memperluas permukaan penyerapan.' },
    { q: 'Bagian awal usus halus yang menerima empedu dan getah pankreas adalah…', options: ['Ileum', 'Jejunum', 'Duodenum', 'Sekum'], answer: 2, explanation: 'Duodenum menerima kimus dari lambung serta empedu dan getah pankreas.' },
    { q: 'Fungsi utama usus besar adalah…', options: ['Mencerna protein', 'Menyerap air dan elektrolit serta membentuk feses', 'Menghasilkan insulin', 'Menyimpan empedu'], answer: 1, explanation: 'Usus besar menyerap air dan elektrolit, menampung mikrobiota, dan membentuk feses.' },
    { q: 'Lemak hasil pencernaan terutama diserap ke dalam…', options: ['Lakteal (pembuluh limfe)', 'Vena pulmonalis', 'Ureter', 'Duktus pankreatikus'], answer: 0, explanation: 'Lemak dikemas menjadi kilomikron dan masuk ke lakteal, pembuluh limfe di dalam vili.' },
  ],
  pancreas: [
    { q: 'Hormon pankreas yang menurunkan kadar gula darah adalah…', options: ['Glukagon', 'Insulin', 'Somatostatin', 'Gastrin'], answer: 1, explanation: 'Insulin dari sel beta membantu sel menyerap glukosa sehingga gula darah turun.' },
    { q: 'Kelompok sel endokrin pankreas disebut…', options: ['Asinus', 'Pulau Langerhans', 'Nefron', 'Vili'], answer: 1, explanation: 'Pulau Langerhans berisi sel alfa, beta, delta, dan PP penghasil hormon.' },
    { q: 'Mengapa enzim pankreas tidak mencerna pankreas itu sendiri?', options: ['Pankreas tidak memiliki protein', 'Enzim dikeluarkan dalam bentuk tidak aktif (zimogen)', 'Enzim hanya bekerja pada malam hari', 'Pankreas dilapisi tulang'], answer: 1, explanation: 'Enzim seperti tripsinogen baru diaktifkan di duodenum oleh enteropeptidase.' },
    { q: 'Bagian pankreas yang berada di dalam lengkung duodenum adalah…', options: ['Kauda', 'Korpus', 'Kaput', 'Kolum'], answer: 2, explanation: 'Kaput (kepala) pankreas dikelilingi lengkung huruf C duodenum.' },
    { q: 'Zat dari pankreas yang menetralkan kimus asam adalah…', options: ['Bikarbonat', 'Pepsin', 'Asam klorida', 'Urea'], answer: 0, explanation: 'Bikarbonat yang sekresinya dirangsang sekretin menetralkan asam dari lambung.' },
  ],
};

export const QUIZ_PASS_THRESHOLD = 0.8;
