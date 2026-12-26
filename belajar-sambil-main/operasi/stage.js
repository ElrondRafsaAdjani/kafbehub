/*
  Serve Please!: isi seluruh stage campaign.

  Berkas ini satu-satunya tempat aktivitas, alat, ukuran lantai, dan teks tiap
  stage didefinisikan. Waktu critical path TIDAK ditulis di sini karena selalu
  dihitung dari daftar aktivitasnya oleh cpm.js.

  SATU STAGE BERISI

    kisi       lebar dan kedalaman lantai dalam petak
    mulai      petak tempat karakter berdiri saat waktu mulai berjalan
    rintang    petak yang tidak bisa dilewati, misalnya tiang
    terbuka    true kalau tempatnya tidak bertembok
    zona       petak khusus. Alat yang butuh air hanya bisa ditaruh di zona air
    alat       alat yang dipakai. Ukuran bawaannya 1 x 1 petak
                 tetap    posisi alat yang tidak bisa dipindahkan
                 depan    sisi mana saja yang bisa dipakai, khusus alat tetap.
                          0 bawah, 1 kiri, 2 atas, 3 kanan. Alat lain mengikuti
                          arah putarnya
                 butuh    nama zona yang wajib diinjak alat itu
                 jauhi    alat lain yang harus berjarak minimal JARAK_AMAN petak
                 cadangan alat yang tidak dipakai aktivitas mana pun
    aktivitas  [kode, nama, alat, detik, cara, syarat, hasil]
                 cara     'tangan' harus ditunggui, 'mesin' jalan sendiri
                 hasil    [model 3D, nama barang], atau null jika tidak ada
                          barang yang perlu diantar

  Setelah mengubah isinya, jalankan: node scripts/periksa-operasi.mjs
  Pemeriksa itu memastikan setiap stage benar-benar bisa mencapai tiga bintang.
*/

export const TINGKAT = {
  easy:   { nama: 'Easy' },
  medium: { nama: 'Medium' },
  hard:   { nama: 'Hard' },
};

const MATERI_CPM = { teks: 'Buka visualisasi Critical Path', href: '../materi/mo-lintasan-kritis.html' };

const DAFTAR = [
  {
    id: 'burger', nomor: 1, tingkat: 'easy', judul: 'Kedai Burger', tempat: 'dapur', topi: 'koki',
    cerita: 'Satu pesanan burger baru saja masuk. Siapkan dapurnya, lalu sajikan secepat mungkin.',
    kisi: [8, 6], mulai: [1, 4], rintang: [], zona: {},
    alat: [
      { id: 'talenan', nama: 'Talenan' },
      { id: 'kompor', nama: 'Kompor' },
      { id: 'pemanggang', nama: 'Pemanggang' },
      { id: 'meja', nama: 'Meja rakit', model: 'mejaRakit' },
      { id: 'loket', nama: 'Loket saji', w: 1, d: 2, tetap: [7, 2], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Potong sayur', 'talenan', 5, 'tangan', [], ['sayur', 'Sayur potong']],
      ['B', 'Panggang daging', 'kompor', 14, 'mesin', [], ['daging', 'Daging panggang']],
      ['C', 'Panggang roti', 'pemanggang', 8, 'mesin', [], ['roti', 'Roti panggang']],
      ['D', 'Rakit burger', 'meja', 6, 'tangan', ['A', 'B', 'C'], ['burger', 'Burger']],
      ['E', 'Sajikan pesanan', 'loket', 3, 'tangan', ['D'], null],
    ],
    konsep: {
      judul: 'Critical path adalah jalur terpanjang',
      isi: 'Memotong sayur selesai lebih cepat daripada memanggang daging, tetapi burger tetap menunggu dagingnya. Karena itu jalur daging yang menentukan lama seluruh pekerjaan. Mempercepat sayur tidak membuat pesanan selesai lebih awal.',
      tautan: MATERI_CPM,
    },
  },
  {
    id: 'roti', nomor: 2, tingkat: 'easy', judul: 'Toko Roti', tempat: 'roti', topi: 'roti',
    cerita: 'Etalase harus terisi sebelum toko buka. Mixer dan oven bisa bekerja sendiri selagi Anda mengurus hal lain.',
    kisi: [9, 6], mulai: [1, 4], rintang: [], zona: {},
    alat: [
      { id: 'mixer', nama: 'Mixer' },
      { id: 'meja', nama: 'Meja adonan', model: 'mejaAdonan' },
      { id: 'oven', nama: 'Oven', w: 2, d: 1 },
      { id: 'panci', nama: 'Panci selai' },
      { id: 'hias', nama: 'Meja hias', model: 'mejaHias' },
      { id: 'etalase', nama: 'Etalase', w: 1, d: 2, tetap: [8, 2], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Aduk adonan', 'mixer', 8, 'mesin', [], ['adonan', 'Adonan']],
      ['B', 'Panaskan oven', 'oven', 18, 'mesin', [], null],
      ['C', 'Masak selai', 'panci', 12, 'mesin', [], ['selai', 'Selai']],
      ['D', 'Bentuk adonan', 'meja', 6, 'tangan', ['A'], ['loyang', 'Adonan di loyang']],
      ['E', 'Panggang roti', 'oven', 14, 'mesin', ['B', 'D'], ['rotiTawar', 'Roti matang']],
      ['F', 'Kocok krim', 'mixer', 8, 'mesin', ['A'], ['krim', 'Krim']],
      ['G', 'Hias roti', 'hias', 6, 'tangan', ['C', 'E', 'F'], ['kue', 'Roti hias']],
      ['H', 'Tata di etalase', 'etalase', 3, 'tangan', ['G'], null],
    ],
    konsep: {
      judul: 'Menunggu adalah pemborosan',
      isi: 'Dalam lean, waktu menunggu termasuk pemborosan karena tidak menambah nilai apa pun bagi pelanggan. Selagi mesin bekerja, tenaga Anda bisa dipakai untuk aktivitas lain yang syaratnya sudah terpenuhi.',
      tautan: MATERI_CPM,
    },
  },
  {
    id: 'laundry', nomor: 3, tingkat: 'easy', judul: 'Laundry Kilat', tempat: 'laundry', topi: 'bando',
    cerita: 'Pelanggan menunggu jasnya untuk wawancara kerja. Mesin cuci dan bak rendam harus dekat keran air.',
    kisi: [10, 6], mulai: [1, 4], rintang: [[5, 3]],
    zona: { air: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]] },
    alat: [
      { id: 'sortir', nama: 'Meja sortir', model: 'mejaSortir' },
      { id: 'bak', nama: 'Bak rendam', butuh: 'air' },
      { id: 'cuci', nama: 'Mesin cuci', butuh: 'air' },
      { id: 'kering', nama: 'Pengering' },
      { id: 'setrika', nama: 'Setrika uap' },
      { id: 'loket', nama: 'Loket ambil', model: 'loketLaundry', w: 1, d: 2, tetap: [9, 3], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Sortir pakaian', 'sortir', 4, 'tangan', [], ['keranjang', 'Pakaian kotor']],
      ['B', 'Rendam noda', 'bak', 10, 'mesin', ['A'], null],
      ['C', 'Cuci pakaian putih', 'cuci', 13, 'mesin', ['A'], ['cucian', 'Cucian putih']],
      ['D', 'Kucek noda', 'bak', 5, 'tangan', ['B'], ['cucianBiru', 'Cucian bersih']],
      ['E', 'Keringkan pakaian', 'kering', 14, 'mesin', ['C', 'D'], ['kering', 'Pakaian kering']],
      ['F', 'Panaskan setrika', 'setrika', 16, 'mesin', [], null],
      ['G', 'Setrika pakaian', 'setrika', 7, 'tangan', ['E', 'F'], ['lipatan', 'Pakaian rapi']],
      ['H', 'Kemas dan serahkan', 'loket', 4, 'tangan', ['G'], null],
    ],
    konsep: {
      judul: 'Berjalan juga pemborosan',
      isi: 'Lean menyebut gerakan yang tidak perlu sebagai motion, dan memindahkan barang sebagai transportation. Keduanya memakan waktu tanpa mengubah barangnya. Alat yang letaknya dibatasi keran air sebaiknya menjadi patokan, lalu alat lain didekatkan ke sana.',
    },
  },
  {
    id: 'sablon', nomor: 4, tingkat: 'medium', judul: 'Sablon Kaos', tempat: 'sablon', topi: 'baret',
    cerita: 'Panitia ospek memesan kaos angkatan dan minta jadi hari ini. Kaos dan gambarnya disiapkan bersamaan.',
    kisi: [10, 7], mulai: [1, 5], rintang: [[4, 3]],
    zona: { listrik: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]] },
    alat: [
      { id: 'komputer', nama: 'Komputer' },
      { id: 'printer', nama: 'Printer film' },
      { id: 'sinar', nama: 'Meja sinar' },
      { id: 'potong', nama: 'Meja potong' },
      { id: 'jahit', nama: 'Mesin jahit' },
      { id: 'tinta', nama: 'Pengaduk tinta' },
      { id: 'sablon', nama: 'Meja sablon', model: 'mejaSablon' },
      { id: 'press', nama: 'Heat press', model: 'heatPress', butuh: 'listrik' },
      { id: 'setrika', nama: 'Setrika uap', cadangan: true },
      { id: 'kemas', nama: 'Meja kemas', model: 'mejaKemas', w: 1, d: 2, tetap: [9, 3], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Buat desain', 'komputer', 7, 'tangan', [], ['desain', 'File desain']],
      ['B', 'Potong kain', 'potong', 5, 'tangan', [], ['potongan', 'Potongan kain']],
      ['C', 'Cetak film', 'printer', 9, 'mesin', ['A'], ['film', 'Film sablon']],
      ['D', 'Jahit kaos', 'jahit', 12, 'mesin', ['B'], ['kaos', 'Kaos polos']],
      ['E', 'Sinari screen', 'sinar', 11, 'mesin', ['C'], ['screen', 'Screen sablon']],
      ['F', 'Aduk tinta', 'tinta', 9, 'mesin', [], ['tinta', 'Tinta']],
      ['G', 'Sablon kaos', 'sablon', 8, 'tangan', ['D', 'E', 'F'], ['kaosSablon', 'Kaos sablon']],
      ['H', 'Keringkan tinta', 'press', 9, 'mesin', ['G'], ['kaosJadi', 'Kaos jadi']],
      ['I', 'Lipat dan kemas', 'kemas', 5, 'tangan', ['H'], null],
    ],
    konsep: {
      judul: 'Work cell berbentuk huruf U',
      isi: 'Alat yang disusun melingkar membuat satu orang bisa melayani banyak mesin dengan sedikit langkah. Susunan ini disebut work cell, dan bentuk huruf U sering dipilih karena titik awal dan titik akhirnya berdekatan.',
    },
  },
  {
    id: 'gudang', nomor: 5, tingkat: 'medium', judul: 'Gudang Online', tempat: 'gudang', topi: 'pet',
    cerita: 'Flash sale baru dimulai dan kurir sudah menunggu di dok. Kirim satu paket campuran tanpa ada yang tertinggal.',
    kisi: [11, 7], mulai: [1, 5], rintang: [[3, 3], [7, 3]],
    zona: { listrik: [[0, 0], [1, 0], [2, 0], [8, 0], [9, 0], [10, 0], [0, 1], [10, 1]] },
    alat: [
      { id: 'printer', nama: 'Printer label' },
      { id: 'rak', nama: 'Rak buku' },
      { id: 'robot', nama: 'Rak robot', model: 'rakRobot', w: 2, d: 1, butuh: 'listrik' },
      { id: 'cek', nama: 'Meja cek', model: 'mejaCek' },
      { id: 'kardus', nama: 'Mesin kardus' },
      { id: 'packing', nama: 'Meja packing', model: 'mejaPacking' },
      { id: 'wrap', nama: 'Mesin wrapping' },
      { id: 'timbang', nama: 'Timbangan' },
      { id: 'komputer', nama: 'Komputer', cadangan: true },
      { id: 'dok', nama: 'Dok kirim', w: 1, d: 2, tetap: [10, 4], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Cetak daftar pesanan', 'printer', 5, 'mesin', [], ['kertas', 'Daftar pesanan']],
      ['B', 'Ambil buku', 'rak', 4, 'tangan', ['A'], ['buku', 'Buku']],
      ['C', 'Turunkan barang berat', 'robot', 16, 'mesin', ['A'], ['krat', 'Barang berat']],
      ['D', 'Cek kondisi buku', 'cek', 5, 'tangan', ['B'], ['bukuCek', 'Buku lolos cek']],
      ['E', 'Lipat kardus', 'kardus', 12, 'mesin', [], ['kardus', 'Kardus']],
      ['F', 'Cetak label alamat', 'printer', 7, 'mesin', ['A'], ['label', 'Label alamat']],
      ['G', 'Kemas barang', 'packing', 7, 'tangan', ['C', 'D', 'E'], ['paket', 'Paket']],
      ['H', 'Bungkus plastik', 'wrap', 10, 'mesin', ['G'], ['paketWrap', 'Paket terbungkus']],
      ['I', 'Timbang dan tempel label', 'timbang', 5, 'tangan', ['F', 'H'], ['paketLabel', 'Paket siap kirim']],
      ['J', 'Muat ke truk', 'dok', 4, 'tangan', ['I'], null],
    ],
    konsep: {
      judul: 'Jarak angkut menentukan layout gudang',
      isi: 'Layout gudang dinilai dari banyaknya perpindahan dikali jaraknya. Alat yang paling sering bertukar barang ditaruh berdekatan, sedangkan yang jarang dipakai boleh lebih jauh. Komputer di stage ini tidak dipakai aktivitas mana pun, jadi tidak perlu diberi tempat.',
    },
  },
  {
    id: 'mebel', nomor: 6, tingkat: 'medium', judul: 'Pabrik Mebel', tempat: 'mebel', topi: 'helm',
    cerita: 'Hotel baru memesan kursi contoh. Debu kayu bisa merusak cat, jadi bilik cat harus jauh dari gergaji dan mesin amplas.',
    kisi: [11, 7], mulai: [1, 5], rintang: [[5, 2]],
    zona: { listrik: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [0, 2]] },
    alat: [
      { id: 'gergaji', nama: 'Gergaji mesin', w: 2, d: 1, butuh: 'listrik' },
      { id: 'bor', nama: 'Mesin bor' },
      { id: 'amplas', nama: 'Mesin amplas' },
      { id: 'cat', nama: 'Bilik cat', jauhi: ['gergaji', 'amplas'] },
      { id: 'kering', nama: 'Lampu pengering', model: 'lampuKering' },
      { id: 'potong', nama: 'Meja busa', model: 'mejaBusa' },
      { id: 'jahit', nama: 'Mesin jahit' },
      { id: 'rakit', nama: 'Meja rakit', model: 'mejaMebel', w: 2, d: 1 },
      { id: 'timbang', nama: 'Timbangan', cadangan: true },
      { id: 'dok', nama: 'Dok kirim', w: 1, d: 2, tetap: [10, 3], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Gergaji papan', 'gergaji', 9, 'mesin', [], ['papan', 'Papan kayu']],
      ['B', 'Potong busa dan kain', 'potong', 6, 'tangan', [], ['busa', 'Busa dan kain']],
      ['C', 'Bor lubang', 'bor', 5, 'tangan', ['A'], ['papanBor', 'Papan berlubang']],
      ['D', 'Amplas papan', 'amplas', 8, 'mesin', ['C'], ['papanHalus', 'Papan halus']],
      ['E', 'Jahit sarung jok', 'jahit', 13, 'mesin', ['B'], ['jok', 'Jok kursi']],
      ['F', 'Cat papan', 'cat', 7, 'mesin', ['D'], ['papanCat', 'Papan bercat']],
      ['G', 'Keringkan cat', 'kering', 9, 'mesin', ['F'], ['papanKering', 'Papan siap rakit']],
      ['H', 'Rakit kursi', 'rakit', 9, 'tangan', ['E', 'G'], ['kursi', 'Kursi']],
      ['I', 'Kirim kursi', 'dok', 4, 'tangan', ['H'], null],
    ],
    konsep: {
      judul: 'Ada alat yang tidak boleh berdekatan',
      isi: 'Mendekatkan alat tidak selalu benar. Systematic layout planning memberi nilai kedekatan untuk setiap pasang alat, dari mutlak harus dekat (A) sampai tidak boleh dekat (X). Bilik cat dan mesin penghasil debu termasuk pasangan X.',
    },
  },
  {
    id: 'pitstop', nomor: 7, tingkat: 'medium', judul: 'Pit Stop Balap', tempat: 'pitstop', topi: 'balap', terbuka: true,
    cerita: 'Mobil balap baru masuk pit. Siapkan ban dan bahan bakar selagi mobil masih dikerjakan, lalu lepas kembali ke lintasan.',
    kisi: [11, 7], mulai: [2, 5], rintang: [], zona: {},
    alat: [
      { id: 'ban', nama: 'Pemanas ban', model: 'pemanasBan' },
      { id: 'pompa', nama: 'Pompa bensin' },
      { id: 'cas', nama: 'Pengisi daya', model: 'pengisiDaya' },
      { id: 'sayap', nama: 'Mesin sayap', model: 'mejaSayap' },
      { id: 'komputer', nama: 'Komputer data', model: 'komputer' },
      { id: 'amplas', nama: 'Mesin amplas', cadangan: true },
      { id: 'depan', nama: 'Sisi depan', model: 'mobilDepan', w: 1, d: 2, tetap: [4, 2], depan: [0, 1, 2] },
      { id: 'tengah', nama: 'Kokpit', model: 'mobilTengah', w: 1, d: 2, tetap: [5, 2], depan: [0, 2] },
      { id: 'belakang', nama: 'Sisi belakang', model: 'mobilBelakang', w: 1, d: 2, tetap: [6, 2], depan: [0, 2, 3] },
    ],
    aktivitas: [
      ['A', 'Panaskan ban', 'ban', 15, 'mesin', [], ['ban', 'Ban hangat']],
      ['B', 'Isi jeriken', 'pompa', 10, 'mesin', [], ['jeriken', 'Jeriken bensin']],
      ['C', 'Isi daya impact gun', 'cas', 7, 'mesin', [], ['gun', 'Impact gun']],
      ['D', 'Dongkrak mobil', 'tengah', 4, 'tangan', [], null],
      ['E', 'Lepas ban lama', 'depan', 5, 'tangan', ['C', 'D'], null],
      ['F', 'Isi bensin', 'belakang', 13, 'mesin', ['B', 'D'], null],
      ['G', 'Pasang ban baru', 'depan', 6, 'tangan', ['A', 'E'], null],
      ['H', 'Setel sayap', 'sayap', 12, 'mesin', [], ['sayap', 'Sayap depan']],
      ['I', 'Pasang sayap', 'depan', 6, 'tangan', ['G', 'H'], null],
      ['J', 'Unduh data mesin', 'komputer', 14, 'mesin', ['D'], ['data', 'Data mesin']],
      ['K', 'Lepas mobil', 'tengah', 4, 'tangan', ['F', 'I', 'J'], null],
    ],
    konsep: {
      judul: 'SMED: siapkan sebelum mesin berhenti',
      isi: 'Metode SMED membagi pekerjaan persiapan menjadi dua. Pekerjaan eksternal bisa dikerjakan selagi mesin masih berjalan, sedangkan pekerjaan internal hanya bisa saat mesin berhenti. Memanaskan ban dan mengisi jeriken lebih awal adalah pekerjaan eksternal.',
    },
  },
  {
    id: 'ponsel', nomor: 8, tingkat: 'hard', judul: 'Pabrik Smartphone', tempat: 'ponsel', topi: 'bersih',
    cerita: 'Unit pertama harus siap untuk acara peluncuran. Uap solder tidak boleh mengenai layar yang sedang direkatkan.',
    kisi: [11, 8], mulai: [2, 4], rintang: [[4, 4], [7, 4]],
    zona: { listrik: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0], [0, 1], [0, 2], [0, 3]] },
    alat: [
      { id: 'pcb', nama: 'Mesin PCB', butuh: 'listrik' },
      { id: 'laser', nama: 'Pemotong laser' },
      { id: 'cas', nama: 'Pengisi daya', model: 'pengisiDaya' },
      { id: 'chip', nama: 'Meja chip', model: 'mejaChip' },
      { id: 'solder', nama: 'Mesin solder', butuh: 'listrik' },
      { id: 'laminator', nama: 'Laminator', jauhi: ['solder'] },
      { id: 'casing', nama: 'Cetak casing' },
      { id: 'rakit', nama: 'Meja rakit', model: 'mejaPonsel' },
      { id: 'komputer', nama: 'Komputer' },
      { id: 'uji', nama: 'Meja uji', model: 'mejaUji' },
      { id: 'jahit', nama: 'Mesin jahit', cadangan: true },
      { id: 'kemas', nama: 'Meja kemas', model: 'mejaKemas', w: 1, d: 2, tetap: [10, 4], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Cetak papan PCB', 'pcb', 10, 'mesin', [], ['pcb', 'Papan PCB']],
      ['B', 'Potong kaca layar', 'laser', 9, 'mesin', [], ['kaca', 'Kaca layar']],
      ['C', 'Isi daya baterai', 'cas', 20, 'mesin', [], ['baterai', 'Baterai']],
      ['D', 'Pasang chip', 'chip', 7, 'tangan', ['A'], ['pcbChip', 'PCB berisi chip']],
      ['E', 'Solder komponen', 'solder', 12, 'mesin', ['D'], ['pcbJadi', 'Mainboard']],
      ['F', 'Rekatkan layar', 'laminator', 13, 'mesin', ['B'], ['layar', 'Layar']],
      ['G', 'Cetak casing', 'casing', 14, 'mesin', [], ['casing', 'Casing']],
      ['H', 'Rakit smartphone', 'rakit', 9, 'tangan', ['C', 'E', 'F', 'G'], ['ponsel', 'Smartphone']],
      ['I', 'Pasang sistem', 'komputer', 9, 'mesin', ['H'], ['ponselNyala', 'Smartphone aktif']],
      ['J', 'Uji kualitas', 'uji', 5, 'tangan', ['I'], ['ponselLolos', 'Smartphone lolos uji']],
      ['K', 'Kemas unit', 'kemas', 4, 'tangan', ['J'], null],
    ],
    konsep: {
      judul: 'Layout mengikuti urutan produk',
      isi: 'Kalau satu produk dibuat berulang dengan urutan yang sama, alatnya disusun mengikuti urutan prosesnya. Ini disebut product-oriented layout. Barang tinggal bergeser ke alat sebelahnya, sehingga waktu angkut di sepanjang critical path hampir hilang.',
    },
  },
  {
    id: 'mobil', nomor: 9, tingkat: 'hard', judul: 'Pabrik Mobil', tempat: 'mobil', topi: 'helm',
    cerita: 'Satu mobil pesanan khusus harus keluar dari pabrik hari ini. Percikan las tidak boleh dekat dengan bilik cat.',
    kisi: [12, 8], mulai: [1, 6], rintang: [[4, 3], [8, 2]],
    zona: { listrik: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [0, 1], [0, 2], [0, 3]] },
    alat: [
      { id: 'press', nama: 'Mesin press', w: 2, d: 1, butuh: 'listrik' },
      { id: 'las', nama: 'Robot las', w: 2, d: 1, butuh: 'listrik' },
      { id: 'cat', nama: 'Bilik cat', w: 2, d: 1, model: 'bilikCatBesar', jauhi: ['las'] },
      { id: 'mesin', nama: 'Meja mesin', model: 'mejaMesin' },
      { id: 'uji', nama: 'Uji mesin', model: 'ujiMesin' },
      { id: 'jok', nama: 'Mesin jok' },
      { id: 'angin', nama: 'Kompresor' },
      { id: 'poles', nama: 'Meja poles', model: 'mejaPoles' },
      { id: 'cek', nama: 'Meja cek', model: 'mejaCek', cadangan: true },
      { id: 'lini', nama: 'Lini rakit', w: 3, d: 2, tetap: [7, 4], depan: [0, 1, 2, 3] },
      { id: 'roller', nama: 'Roller uji', w: 1, d: 2, tetap: [11, 4], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Cetak panel bodi', 'press', 12, 'mesin', [], ['panel', 'Panel bodi']],
      ['B', 'Rakit mesin', 'mesin', 7, 'tangan', [], ['mesin', 'Mesin mobil']],
      ['C', 'Buat jok', 'jok', 15, 'mesin', [], ['jokMobil', 'Jok mobil']],
      ['D', 'Las bodi', 'las', 12, 'mesin', ['A'], ['rangka', 'Rangka mobil']],
      ['E', 'Uji mesin', 'uji', 11, 'mesin', ['B'], ['mesinUji', 'Mesin lolos uji']],
      ['F', 'Cat bodi', 'cat', 13, 'mesin', ['D'], ['bodi', 'Bodi bercat']],
      ['G', 'Poles bodi', 'poles', 5, 'tangan', ['F'], ['bodiKilap', 'Bodi mengilap']],
      ['H', 'Pompa ban', 'angin', 9, 'mesin', [], ['ban', 'Ban']],
      ['I', 'Pasang mesin', 'lini', 6, 'tangan', ['E', 'G'], null],
      ['J', 'Pasang jok', 'lini', 5, 'tangan', ['C', 'I'], null],
      ['K', 'Pasang ban', 'lini', 6, 'tangan', ['H', 'J'], ['kunciMobil', 'Kunci mobil']],
      ['L', 'Uji jalan', 'roller', 7, 'mesin', ['K'], null],
    ],
    konsep: {
      judul: 'Lini perakitan menunggu yang paling lambat',
      isi: 'Bodi mobil melewati press, las, dan cat sebelum sampai ke lini rakit. Jalur itulah critical path-nya. Mesin, jok, dan ban punya slack, jadi boleh selesai sedikit lebih lambat. Yang tidak boleh terlambat adalah panel, las, dan cat.',
      tautan: MATERI_CPM,
    },
  },
  {
    id: 'roket', nomor: 10, tingkat: 'hard', judul: 'Landasan Roket', tempat: 'roket', topi: 'antariksa', terbuka: true,
    cerita: 'Jendela peluncuran hanya terbuka sebentar. Roketnya terlalu besar untuk dipindahkan, jadi semua bagian dibawa ke sana.',
    kisi: [12, 8], mulai: [1, 6], rintang: [[2, 3], [9, 1]],
    zona: { listrik: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [0, 1], [11, 1]] },
    alat: [
      { id: 'las', nama: 'Robot las', w: 2, d: 1, butuh: 'listrik' },
      { id: 'cetak', nama: 'Printer 3D', model: 'printer3d', butuh: 'listrik' },
      { id: 'satelit', nama: 'Meja satelit', model: 'mejaSatelit' },
      { id: 'tangki', nama: 'Tangki dingin', jauhi: ['las'] },
      { id: 'getar', nama: 'Meja getar', model: 'mejaGetar' },
      { id: 'mesin', nama: 'Meja pendorong', model: 'mejaPendorong' },
      { id: 'komputer', nama: 'Komputer misi', model: 'komputer' },
      { id: 'press', nama: 'Mesin press', w: 2, d: 1, cadangan: true },
      { id: 'landasan', nama: 'Landasan roket', w: 2, d: 2, tetap: [5, 3], depan: [0, 1, 2, 3] },
      { id: 'konsol', nama: 'Konsol luncur', w: 1, d: 2, tetap: [11, 5], depan: [1] },
    ],
    aktivitas: [
      ['A', 'Las badan roket', 'las', 11, 'mesin', [], ['segmen', 'Badan roket']],
      ['B', 'Cetak nosel', 'cetak', 16, 'mesin', [], ['nosel', 'Nosel']],
      ['C', 'Rakit satelit', 'satelit', 8, 'tangan', [], ['satelit', 'Satelit']],
      ['D', 'Dinginkan bahan bakar', 'tangki', 26, 'mesin', [], ['tabung', 'Bahan bakar']],
      ['E', 'Pasang badan roket', 'landasan', 9, 'mesin', ['A'], null],
      ['F', 'Uji getar satelit', 'getar', 14, 'mesin', ['C'], ['satelitUji', 'Satelit lolos uji']],
      ['G', 'Rakit pendorong', 'mesin', 8, 'tangan', ['B'], ['pendorong', 'Mesin pendorong']],
      ['H', 'Pasang pendorong', 'landasan', 6, 'tangan', ['E', 'G'], null],
      ['I', 'Pasang satelit', 'landasan', 6, 'tangan', ['F', 'H'], null],
      ['J', 'Isi bahan bakar', 'landasan', 14, 'mesin', ['D', 'I'], null],
      ['K', 'Cek sistem', 'komputer', 11, 'mesin', ['H'], ['data', 'Data sistem']],
      ['L', 'Luncurkan roket', 'konsol', 4, 'tangan', ['J', 'K'], null],
    ],
    konsep: {
      judul: 'Fixed-position layout',
      isi: 'Roket, kapal, dan gedung terlalu besar untuk dipindahkan, sehingga pekerja dan alatnya yang mendatangi produk. Layout seperti ini disebut fixed-position layout. Kuncinya adalah menaruh alat yang paling sering dipakai paling dekat dengan produknya.',
    },
  },
];

/* Bentuk ringkas di atas diubah menjadi objek supaya enak dibaca kode lain. */
export const STAGE = DAFTAR.map(s => ({
  ...s,
  alat: s.alat.map(a => ({ w: 1, d: 1, model: a.id, ...a })),
  aktivitas: s.aktivitas.map(([id, nama, alat, detik, cara, syarat, hasil]) =>
    ({ id, nama, alat, detik, cara, syarat, hasil: hasil && { model: hasil[0], nama: hasil[1] } })),
}));
