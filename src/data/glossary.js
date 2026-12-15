/**
 * Glosarium istilah anatomi & fisiologi.
 *
 * Format setiap entri:
 *   term       : istilah bahasa Indonesia
 *   en         : istilah bahasa Inggris
 *   la         : istilah Latin (Terminologia Anatomica) — null bila istilah bukan nama struktur anatomi
 *   category   : 'struktur' | 'proses' | 'penyakit' | 'umum'
 *   organs     : id organ terkait (lihat src/data/organs) — kosong untuk istilah umum
 *   definition : penjelasan singkat
 *
 * Konten bersifat edukasi umum. Rujukan: OpenStax Anatomy & Physiology 2e, Gray's Anatomy,
 * Terminologia Anatomica (FIPAT), MedlinePlus.
 */

export const GLOSSARY_CATEGORIES = [
  { id: 'struktur', label: 'Struktur anatomi' },
  { id: 'proses', label: 'Fungsi & proses' },
  { id: 'penyakit', label: 'Gangguan' },
  { id: 'umum', label: 'Istilah umum' },
];

const T = (term, en, la, category, organs, definition) => ({ term, en, la, category, organs, definition });

export const GLOSSARY = [
  /* ---------------------------------------------------------------- umum */
  T('Anatomi', 'Anatomy', null, 'umum', [], 'Ilmu yang mempelajari struktur tubuh dan hubungan antarbagiannya.'),
  T('Fisiologi', 'Physiology', null, 'umum', [], 'Ilmu yang mempelajari fungsi dan cara kerja bagian-bagian tubuh.'),
  T('Homeostasis', 'Homeostasis', null, 'proses', [], 'Kemampuan tubuh menjaga kondisi internal (suhu, kadar gula, cairan, pH) tetap stabil.'),
  T('Anterior', 'Anterior', 'anterior', 'umum', [], 'Arah ke depan tubuh (sisi wajah dan dada). Lawan katanya posterior.'),
  T('Posterior', 'Posterior', 'posterior', 'umum', [], 'Arah ke belakang tubuh (sisi punggung).'),
  T('Superior', 'Superior', 'superior', 'umum', [], 'Arah ke atas, lebih dekat ke kepala.'),
  T('Inferior', 'Inferior', 'inferior', 'umum', [], 'Arah ke bawah, lebih jauh dari kepala.'),
  T('Medial', 'Medial', 'medialis', 'umum', [], 'Lebih dekat ke garis tengah tubuh.'),
  T('Lateral', 'Lateral', 'lateralis', 'umum', [], 'Lebih jauh dari garis tengah tubuh, ke arah samping.'),
  T('Arteri', 'Artery', 'arteria', 'struktur', ['heart'], 'Pembuluh darah yang membawa darah menjauhi jantung. Umumnya berisi darah kaya oksigen, kecuali arteri pulmonalis.'),
  T('Vena', 'Vein', 'vena', 'struktur', ['heart'], 'Pembuluh darah yang membawa darah kembali ke jantung. Umumnya berisi darah miskin oksigen, kecuali vena pulmonalis.'),
  T('Kapiler', 'Capillary', 'vas capillare', 'struktur', ['heart', 'lungs', 'kidneys'], 'Pembuluh darah terkecil berdinding sangat tipis, tempat pertukaran oksigen, nutrien, dan zat sisa antara darah dan jaringan.'),
  T('Hormon', 'Hormone', null, 'umum', ['pancreas', 'kidneys', 'brain'], 'Zat kimia pembawa pesan yang dilepaskan kelenjar ke darah untuk mengatur kerja organ lain.'),
  T('Enzim', 'Enzyme', null, 'umum', ['stomach', 'pancreas', 'intestines'], 'Protein yang mempercepat reaksi kimia, misalnya memecah makanan menjadi molekul kecil.'),
  T('Metabolisme', 'Metabolism', null, 'proses', ['liver'], 'Seluruh reaksi kimia di dalam tubuh untuk membangun maupun memecah zat demi menghasilkan energi.'),

  /* --------------------------------------------------------------- jantung */
  T('Jantung', 'Heart', 'cor', 'struktur', ['heart'], 'Organ berotot berongga empat yang memompa darah ke paru-paru dan ke seluruh tubuh.'),
  T('Atrium', 'Atrium', 'atrium cordis', 'struktur', ['heart'], 'Dua ruang atas jantung (kanan dan kiri) yang menerima darah yang kembali ke jantung.'),
  T('Ventrikel', 'Ventricle', 'ventriculus cordis', 'struktur', ['heart'], 'Dua ruang bawah jantung yang memompa darah keluar. Dinding ventrikel kiri paling tebal.'),
  T('Septum interventrikular', 'Interventricular septum', 'septum interventriculare', 'struktur', ['heart'], 'Dinding pemisah antara ventrikel kanan dan kiri.'),
  T('Miokardium', 'Myocardium', 'myocardium', 'struktur', ['heart'], 'Lapisan otot jantung yang berkontraksi untuk memompa darah.'),
  T('Perikardium', 'Pericardium', 'pericardium', 'struktur', ['heart'], 'Kantong berlapis yang membungkus jantung dan mengurangi gesekan saat jantung berdenyut.'),
  T('Katup trikuspid', 'Tricuspid valve', 'valva atrioventricularis dextra', 'struktur', ['heart'], 'Katup tiga daun antara atrium kanan dan ventrikel kanan yang mencegah darah berbalik arah.'),
  T('Katup mitral', 'Mitral valve', 'valva atrioventricularis sinistra', 'struktur', ['heart'], 'Katup dua daun (bikuspid) antara atrium kiri dan ventrikel kiri.'),
  T('Katup pulmonal', 'Pulmonary valve', 'valva trunci pulmonalis', 'struktur', ['heart'], 'Katup di pangkal trunkus pulmonalis yang membuka saat ventrikel kanan memompa darah ke paru-paru.'),
  T('Katup aorta', 'Aortic valve', 'valva aortae', 'struktur', ['heart'], 'Katup di pangkal aorta yang membuka saat ventrikel kiri memompa darah ke seluruh tubuh.'),
  T('Otot papilaris', 'Papillary muscle', 'musculus papillaris', 'struktur', ['heart'], 'Tonjolan otot di dinding ventrikel yang, melalui korda tendinea, menahan daun katup agar tidak terbalik ke atrium.'),
  T('Korda tendinea', 'Chordae tendineae', 'chordae tendineae', 'struktur', ['heart'], 'Tali-tali jaringan ikat yang menghubungkan otot papilaris dengan daun katup trikuspid dan mitral.'),
  T('Aorta', 'Aorta', 'aorta', 'struktur', ['heart'], 'Arteri terbesar di tubuh yang keluar dari ventrikel kiri dan membawa darah kaya oksigen ke seluruh tubuh.'),
  T('Trunkus pulmonalis', 'Pulmonary trunk', 'truncus pulmonalis', 'struktur', ['heart', 'lungs'], 'Pembuluh besar dari ventrikel kanan yang bercabang menjadi arteri pulmonalis kanan dan kiri menuju paru-paru.'),
  T('Vena kava', 'Vena cava', 'vena cava', 'struktur', ['heart'], 'Dua vena terbesar (superior dan inferior) yang mengembalikan darah miskin oksigen ke atrium kanan.'),
  T('Arteri koroner', 'Coronary artery', 'arteria coronaria', 'struktur', ['heart'], 'Arteri yang berjalan di permukaan jantung untuk memasok darah dan oksigen ke otot jantung itu sendiri.'),
  T('Nodus sinoatrial', 'Sinoatrial node', 'nodus sinuatrialis', 'struktur', ['heart'], 'Kumpulan sel khusus di atrium kanan yang menghasilkan impuls listrik pemicu detak jantung (pacu jantung alami).'),
  T('Sistol', 'Systole', null, 'proses', ['heart'], 'Fase kontraksi otot jantung ketika darah dipompa keluar dari ruang jantung.'),
  T('Diastol', 'Diastole', null, 'proses', ['heart'], 'Fase relaksasi otot jantung ketika ruang-ruang jantung terisi darah.'),
  T('Siklus jantung', 'Cardiac cycle', null, 'proses', ['heart'], 'Rangkaian satu kali kontraksi (sistol) dan relaksasi (diastol) jantung, termasuk membuka dan menutupnya katup.'),
  T('Sirkulasi pulmonal', 'Pulmonary circulation', null, 'proses', ['heart', 'lungs'], 'Peredaran darah kecil: dari ventrikel kanan ke paru-paru untuk mengambil oksigen, lalu kembali ke atrium kiri.'),
  T('Sirkulasi sistemik', 'Systemic circulation', null, 'proses', ['heart'], 'Peredaran darah besar: dari ventrikel kiri ke seluruh tubuh, lalu kembali ke atrium kanan.'),
  T('Aterosklerosis', 'Atherosclerosis', null, 'penyakit', ['heart'], 'Penumpukan plak lemak, kolesterol, dan kalsium di dinding arteri sehingga pembuluh menyempit dan kaku.'),

  /* ------------------------------------------------------------- paru-paru */
  T('Paru-paru', 'Lungs', 'pulmo', 'struktur', ['lungs'], 'Sepasang organ di rongga dada tempat pertukaran oksigen dan karbon dioksida. Paru kanan memiliki 3 lobus, paru kiri 2 lobus.'),
  T('Lobus paru', 'Lobe of lung', 'lobus pulmonis', 'struktur', ['lungs'], 'Bagian besar paru yang dipisahkan oleh celah (fisura).'),
  T('Trakea', 'Trachea', 'trachea', 'struktur', ['lungs'], 'Saluran udara (batang tenggorok) yang diperkuat cincin tulang rawan berbentuk huruf C, dari laring hingga percabangan bronkus.'),
  T('Karina', 'Carina', 'carina tracheae', 'struktur', ['lungs'], 'Tonjolan di ujung bawah trakea, tempat trakea bercabang menjadi bronkus utama kanan dan kiri.'),
  T('Bronkus', 'Bronchus', 'bronchus', 'struktur', ['lungs'], 'Cabang saluran napas dari trakea menuju paru-paru. Bronkus utama kanan lebih pendek, lebar, dan tegak.'),
  T('Bronkiolus', 'Bronchiole', 'bronchiolus', 'struktur', ['lungs'], 'Cabang saluran napas yang sangat kecil tanpa tulang rawan, berakhir di kantong-kantong alveolus.'),
  T('Alveolus', 'Alveolus', 'alveolus pulmonis', 'struktur', ['lungs'], 'Kantong udara mikroskopis berdinding sangat tipis, dikelilingi kapiler, tempat terjadinya pertukaran gas.'),
  T('Pleura', 'Pleura', 'pleura', 'struktur', ['lungs'], 'Selaput dua lapis yang membungkus paru-paru dan melapisi rongga dada, dengan cairan pelumas di antaranya.'),
  T('Hilus paru', 'Hilum of lung', 'hilum pulmonis', 'struktur', ['lungs'], 'Area di sisi dalam paru tempat bronkus, pembuluh darah, dan saraf masuk atau keluar.'),
  T('Diafragma', 'Diaphragm', 'diaphragma', 'struktur', ['lungs'], 'Otot berbentuk kubah yang memisahkan rongga dada dan perut, otot utama pernapasan.'),
  T('Surfaktan', 'Surfactant', null, 'proses', ['lungs'], 'Zat yang melapisi bagian dalam alveolus untuk menurunkan tegangan permukaan sehingga alveolus tidak kolaps.'),
  T('Inspirasi', 'Inspiration', null, 'proses', ['lungs'], 'Proses menarik napas: diafragma dan otot antar-iga berkontraksi, rongga dada membesar, udara masuk.'),
  T('Ekspirasi', 'Expiration', null, 'proses', ['lungs'], 'Proses mengembuskan napas. Saat bernapas tenang terjadi pasif karena otot relaksasi dan paru kembali mengecil secara elastis.'),
  T('Difusi gas', 'Gas diffusion', null, 'proses', ['lungs'], 'Perpindahan oksigen dari alveolus ke darah dan karbon dioksida dari darah ke alveolus, mengikuti perbedaan konsentrasi.'),
  T('PPOK', 'COPD (chronic obstructive pulmonary disease)', null, 'penyakit', ['lungs'], 'Penyakit paru obstruktif kronik: hambatan aliran udara yang menetap, umumnya akibat merokok atau polusi.'),

  /* ---------------------------------------------------------------- ginjal */
  T('Ginjal', 'Kidney', 'ren', 'struktur', ['kidneys'], 'Sepasang organ berbentuk kacang di belakang rongga perut yang menyaring darah dan membentuk urine.'),
  T('Korteks ginjal', 'Renal cortex', 'cortex renalis', 'struktur', ['kidneys'], 'Lapisan luar ginjal tempat sebagian besar glomerulus dan tubulus berada.'),
  T('Medula ginjal', 'Renal medulla', 'medulla renalis', 'struktur', ['kidneys'], 'Bagian dalam ginjal yang tersusun atas piramida-piramida ginjal, berperan memekatkan urine.'),
  T('Pelvis ginjal', 'Renal pelvis', 'pelvis renalis', 'struktur', ['kidneys'], 'Rongga berbentuk corong yang menampung urine sebelum mengalir ke ureter.'),
  T('Hilus ginjal', 'Renal hilum', 'hilum renale', 'struktur', ['kidneys'], 'Lekukan di sisi medial ginjal tempat arteri, vena renalis, dan ureter masuk atau keluar.'),
  T('Nefron', 'Nephron', null, 'struktur', ['kidneys'], 'Unit fungsional ginjal yang menyaring darah dan membentuk urine. Setiap ginjal memiliki sekitar satu juta nefron.'),
  T('Glomerulus', 'Glomerulus', 'glomerulus', 'struktur', ['kidneys'], 'Gulungan kapiler di awal nefron tempat darah disaring.'),
  T('Kapsul Bowman', "Bowman's capsule", 'capsula glomeruli', 'struktur', ['kidneys'], 'Kapsul berbentuk cangkir yang membungkus glomerulus dan menampung cairan hasil saringan (filtrat).'),
  T('Tubulus proksimal', 'Proximal tubule', 'tubulus proximalis', 'struktur', ['kidneys'], 'Bagian nefron setelah kapsul Bowman yang menyerap kembali sebagian besar air, glukosa, dan garam.'),
  T('Lengkung Henle', 'Loop of Henle', 'ansa nephroni', 'struktur', ['kidneys'], 'Bagian nefron berbentuk huruf U yang masuk ke medula dan membantu memekatkan urine.'),
  T('Ureter', 'Ureter', 'ureter', 'struktur', ['kidneys'], 'Saluran berotot yang mengalirkan urine dari ginjal ke kandung kemih.'),
  T('Kelenjar adrenal', 'Adrenal gland', 'glandula suprarenalis', 'struktur', ['kidneys'], 'Kelenjar di atas setiap ginjal yang menghasilkan hormon seperti kortisol, aldosteron, dan adrenalin.'),
  T('Filtrasi', 'Filtration', null, 'proses', ['kidneys'], 'Tahap pertama pembentukan urine: air dan zat terlarut kecil dari darah disaring di glomerulus.'),
  T('Reabsorpsi', 'Reabsorption', null, 'proses', ['kidneys'], 'Penyerapan kembali zat yang masih berguna (air, glukosa, garam) dari filtrat ke dalam darah.'),
  T('Sekresi tubulus', 'Tubular secretion', null, 'proses', ['kidneys'], 'Pemindahan zat sisa tambahan (misalnya ion H⁺, K⁺, obat) dari darah ke dalam tubulus untuk dibuang.'),
  T('Laju filtrasi glomerulus', 'Glomerular filtration rate (GFR)', null, 'proses', ['kidneys'], 'Volume cairan yang disaring ginjal per menit; dipakai untuk menilai fungsi ginjal.'),
  T('Penyakit ginjal kronis', 'Chronic kidney disease', null, 'penyakit', ['kidneys'], 'Penurunan fungsi ginjal secara bertahap selama lebih dari tiga bulan, sering akibat diabetes dan hipertensi.'),

  /* ------------------------------------------------------------------ hati */
  T('Hati', 'Liver', 'hepar', 'struktur', ['liver'], 'Organ dalam terbesar di perut kanan atas yang mengolah nutrien, menetralkan racun, menyimpan energi, dan menghasilkan empedu.'),
  T('Hepatosit', 'Hepatocyte', null, 'struktur', ['liver'], 'Sel utama hati yang menjalankan sebagian besar fungsi metabolisme hati.'),
  T('Lobulus hati', 'Hepatic lobule', 'lobulus hepatis', 'struktur', ['liver'], 'Satuan mikroskopis hati berbentuk segi enam dengan vena sentral di tengahnya.'),
  T('Vena porta hepatika', 'Hepatic portal vein', 'vena portae hepatis', 'struktur', ['liver', 'intestines'], 'Vena yang membawa darah kaya nutrien dari usus dan limpa ke hati untuk diolah.'),
  T('Kantong empedu', 'Gallbladder', 'vesica biliaris', 'struktur', ['liver'], 'Kantong kecil di bawah hati yang menyimpan dan memekatkan empedu.'),
  T('Empedu', 'Bile', 'bilis', 'proses', ['liver', 'intestines'], 'Cairan dari hati yang membantu mencerna dan menyerap lemak di usus halus.'),
  T('Ligamentum falsiformis', 'Falciform ligament', 'ligamentum falciforme', 'struktur', ['liver'], 'Lipatan peritoneum yang melekatkan hati ke dinding perut depan, menjadi penanda batas lobus kanan dan kiri secara permukaan.'),
  T('Glikogen', 'Glycogen', null, 'proses', ['liver'], 'Bentuk simpanan glukosa di hati dan otot yang dipecah kembali saat tubuh butuh energi.'),
  T('Sirosis', 'Cirrhosis', null, 'penyakit', ['liver'], 'Kerusakan hati kronis yang mengganti jaringan sehat dengan jaringan parut sehingga fungsi hati menurun.'),

  /* ------------------------------------------------------------------ otak */
  T('Otak', 'Brain', 'encephalon', 'struktur', ['brain'], 'Pusat sistem saraf yang mengendalikan pikiran, gerak, sensasi, emosi, dan fungsi vital.'),
  T('Serebrum', 'Cerebrum', 'cerebrum', 'struktur', ['brain'], 'Bagian otak terbesar, terdiri atas dua belahan (hemisfer) yang dihubungkan korpus kalosum.'),
  T('Korteks serebri', 'Cerebral cortex', 'cortex cerebri', 'struktur', ['brain'], 'Lapisan luar serebrum (substansi abu-abu) tempat proses berpikir, bahasa, dan persepsi.'),
  T('Girus', 'Gyrus', 'gyrus', 'struktur', ['brain'], 'Tonjolan (lipatan) pada permukaan otak besar.'),
  T('Sulkus', 'Sulcus', 'sulcus', 'struktur', ['brain'], 'Lekukan (alur) di antara girus pada permukaan otak.'),
  T('Lobus frontal', 'Frontal lobe', 'lobus frontalis', 'struktur', ['brain'], 'Lobus depan otak untuk perencanaan, pengambilan keputusan, kepribadian, bicara, dan gerakan volunter.'),
  T('Lobus parietal', 'Parietal lobe', 'lobus parietalis', 'struktur', ['brain'], 'Lobus di bagian atas belakang yang mengolah sentuhan, suhu, nyeri, dan kesadaran ruang.'),
  T('Lobus temporal', 'Temporal lobe', 'lobus temporalis', 'struktur', ['brain'], 'Lobus di sisi samping otak untuk pendengaran, pemahaman bahasa, dan memori.'),
  T('Lobus oksipital', 'Occipital lobe', 'lobus occipitalis', 'struktur', ['brain'], 'Lobus di bagian belakang otak yang mengolah penglihatan.'),
  T('Serebelum', 'Cerebellum', 'cerebellum', 'struktur', ['brain'], 'Otak kecil di bawah bagian belakang serebrum yang mengatur keseimbangan dan koordinasi gerak.'),
  T('Batang otak', 'Brainstem', 'truncus encephali', 'struktur', ['brain'], 'Penghubung otak dan sumsum tulang belakang (otak tengah, pons, medula oblongata) yang mengatur napas dan detak jantung.'),
  T('Pons', 'Pons', 'pons', 'struktur', ['brain'], 'Bagian batang otak di antara otak tengah dan medula oblongata, berperan dalam pengaturan napas dan jalur saraf.'),
  T('Medula oblongata', 'Medulla oblongata', 'medulla oblongata', 'struktur', ['brain'], 'Bagian bawah batang otak yang mengendalikan fungsi vital seperti pernapasan, detak jantung, dan tekanan darah.'),
  T('Talamus', 'Thalamus', 'thalamus', 'struktur', ['brain'], 'Struktur di tengah otak yang meneruskan sebagian besar informasi sensorik ke korteks.'),
  T('Hipotalamus', 'Hypothalamus', 'hypothalamus', 'struktur', ['brain'], 'Bagian kecil di bawah talamus yang mengatur suhu tubuh, lapar, haus, dan hormon melalui kelenjar hipofisis.'),
  T('Hipokampus', 'Hippocampus', 'hippocampus', 'struktur', ['brain'], 'Struktur di lobus temporal bagian dalam yang penting untuk pembentukan memori baru.'),
  T('Korpus kalosum', 'Corpus callosum', 'corpus callosum', 'struktur', ['brain'], 'Berkas serabut saraf besar yang menghubungkan belahan otak kanan dan kiri.'),
  T('Ventrikel otak', 'Ventricles of the brain', 'ventriculi encephali', 'struktur', ['brain'], 'Rongga-rongga di dalam otak yang berisi cairan serebrospinal.'),
  T('Cairan serebrospinal', 'Cerebrospinal fluid', 'liquor cerebrospinalis', 'proses', ['brain'], 'Cairan jernih yang mengelilingi dan melindungi otak serta sumsum tulang belakang.'),
  T('Neuron', 'Neuron', 'neuron', 'struktur', ['brain'], 'Sel saraf yang menghantarkan sinyal listrik dan kimia. Otak manusia memiliki sekitar 86 miliar neuron.'),
  T('Stroke', 'Stroke', null, 'penyakit', ['brain'], 'Gangguan aliran darah ke otak akibat sumbatan (iskemik) atau pecahnya pembuluh (hemoragik) sehingga sel otak rusak.'),

  /* --------------------------------------------------------------- lambung */
  T('Lambung', 'Stomach', 'gaster', 'struktur', ['stomach'], 'Organ pencernaan berbentuk kantong yang menampung, mengaduk, dan mencerna makanan dengan asam dan enzim.'),
  T('Esofagus', 'Esophagus', 'oesophagus', 'struktur', ['stomach'], 'Saluran berotot (kerongkongan) yang mengantarkan makanan dari faring ke lambung.'),
  T('Kardia', 'Cardia', 'pars cardiaca', 'struktur', ['stomach'], 'Bagian lambung tempat esofagus bermuara.'),
  T('Fundus lambung', 'Fundus of stomach', 'fundus gastricus', 'struktur', ['stomach'], 'Bagian lambung berbentuk kubah di atas kardia yang sering berisi udara.'),
  T('Korpus lambung', 'Body of stomach', 'corpus gastricum', 'struktur', ['stomach'], 'Bagian utama lambung tempat makanan dicampur dengan getah lambung.'),
  T('Antrum pilorus', 'Pyloric antrum', 'antrum pyloricum', 'struktur', ['stomach'], 'Bagian bawah lambung sebelum pilorus yang menggiling makanan menjadi kimus.'),
  T('Sfingter pilorus', 'Pyloric sphincter', 'musculus sphincter pyloricus', 'struktur', ['stomach'], 'Cincin otot di ujung lambung yang mengatur keluarnya kimus ke duodenum.'),
  T('Rugae', 'Gastric folds', 'plicae gastricae', 'struktur', ['stomach'], 'Lipatan-lipatan dinding dalam lambung yang memungkinkan lambung mengembang saat terisi.'),
  T('Asam lambung', 'Gastric acid', null, 'proses', ['stomach'], 'Asam klorida (HCl) dari sel parietal lambung yang membunuh kuman dan mengaktifkan pepsin.'),
  T('Pepsin', 'Pepsin', null, 'proses', ['stomach'], 'Enzim lambung yang memecah protein menjadi potongan yang lebih kecil.'),
  T('Kimus', 'Chyme', 'chymus', 'proses', ['stomach', 'intestines'], 'Campuran makanan setengah cair dan getah lambung yang diteruskan ke usus halus.'),
  T('Tukak peptik', 'Peptic ulcer', null, 'penyakit', ['stomach'], 'Luka pada lapisan lambung atau duodenum, sering akibat infeksi Helicobacter pylori atau obat antiinflamasi nonsteroid (OAINS).'),

  /* ------------------------------------------------------------------ usus */
  T('Usus halus', 'Small intestine', 'intestinum tenue', 'struktur', ['intestines'], 'Saluran panjang (±6 meter) tempat sebagian besar pencernaan dan penyerapan nutrien terjadi.'),
  T('Duodenum', 'Duodenum', 'duodenum', 'struktur', ['intestines', 'pancreas', 'stomach'], 'Bagian awal usus halus berbentuk huruf C yang menerima kimus, empedu, dan enzim pankreas.'),
  T('Jejunum', 'Jejunum', 'jejunum', 'struktur', ['intestines'], 'Bagian tengah usus halus yang aktif menyerap nutrien.'),
  T('Ileum', 'Ileum', 'ileum', 'struktur', ['intestines'], 'Bagian akhir usus halus yang menyerap vitamin B12 dan garam empedu.'),
  T('Vili usus', 'Intestinal villi', 'villi intestinales', 'struktur', ['intestines'], 'Tonjolan-tonjolan kecil seperti jari di dinding usus halus yang memperluas permukaan penyerapan.'),
  T('Usus besar', 'Large intestine', 'intestinum crassum', 'struktur', ['intestines'], 'Bagian akhir saluran cerna yang menyerap air dan elektrolit serta membentuk feses.'),
  T('Sekum', 'Cecum', 'caecum', 'struktur', ['intestines'], 'Kantong di awal usus besar, tempat ileum bermuara dan apendiks melekat.'),
  T('Apendiks', 'Appendix', 'appendix vermiformis', 'struktur', ['intestines'], 'Tonjolan kecil berbentuk cacing yang melekat pada sekum.'),
  T('Kolon', 'Colon', 'colon', 'struktur', ['intestines'], 'Bagian utama usus besar: asendens, transversum, desendens, dan sigmoid.'),
  T('Rektum', 'Rectum', 'rectum', 'struktur', ['intestines'], 'Bagian akhir usus besar yang menampung feses sebelum dikeluarkan.'),
  T('Peristaltik', 'Peristalsis', null, 'proses', ['intestines', 'stomach'], 'Gelombang kontraksi otot berurutan yang mendorong isi saluran cerna maju.'),
  T('Mikrobiota usus', 'Gut microbiota', null, 'proses', ['intestines'], 'Kumpulan triliunan mikroorganisme di usus yang membantu pencernaan, membentuk vitamin, dan melatih sistem imun.'),
  T('Kanker kolorektal', 'Colorectal cancer', null, 'penyakit', ['intestines'], 'Kanker pada kolon atau rektum yang umumnya berkembang dari polip; dapat dideteksi dini dengan skrining.'),

  /* -------------------------------------------------------------- pankreas */
  T('Pankreas', 'Pancreas', 'pancreas', 'struktur', ['pancreas'], 'Kelenjar di belakang lambung yang menghasilkan enzim pencernaan (eksokrin) dan hormon pengatur gula darah (endokrin).'),
  T('Kaput pankreas', 'Head of pancreas', 'caput pancreatis', 'struktur', ['pancreas'], 'Bagian pankreas yang paling lebar, berada di dalam lengkungan duodenum.'),
  T('Kauda pankreas', 'Tail of pancreas', 'cauda pancreatis', 'struktur', ['pancreas'], 'Ujung pankreas yang meruncing ke arah limpa.'),
  T('Duktus pankreatikus', 'Pancreatic duct', 'ductus pancreaticus', 'struktur', ['pancreas'], 'Saluran utama yang mengalirkan getah pankreas ke duodenum.'),
  T('Ampula hepatopankreatika', 'Hepatopancreatic ampulla', 'ampulla hepatopancreatica', 'struktur', ['pancreas', 'liver'], 'Pertemuan saluran empedu dan duktus pankreatikus sebelum bermuara ke duodenum (ampula Vater).'),
  T('Pulau Langerhans', 'Islets of Langerhans', 'insulae pancreaticae', 'struktur', ['pancreas'], 'Kelompok sel endokrin di pankreas yang menghasilkan insulin, glukagon, dan hormon lain.'),
  T('Sel asinar', 'Acinar cell', null, 'struktur', ['pancreas'], 'Sel eksokrin pankreas yang membuat enzim pencernaan seperti amilase, lipase, dan tripsinogen.'),
  T('Insulin', 'Insulin', null, 'proses', ['pancreas'], 'Hormon dari sel beta pankreas yang menurunkan kadar gula darah dengan membantu sel menyerap glukosa.'),
  T('Glukagon', 'Glucagon', null, 'proses', ['pancreas', 'liver'], 'Hormon dari sel alfa pankreas yang menaikkan gula darah dengan memicu hati memecah glikogen.'),
  T('Diabetes melitus', 'Diabetes mellitus', null, 'penyakit', ['pancreas'], 'Kondisi gula darah tinggi kronis akibat kurangnya produksi insulin atau tubuh kurang responsif terhadap insulin.'),
  T('Pankreatitis', 'Pancreatitis', null, 'penyakit', ['pancreas'], 'Peradangan pankreas, sering dipicu batu empedu atau konsumsi alkohol berlebihan.'),
].map((entry) => ({ ...entry, id: entry.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }));
