/*
  Stage 3, Audit Intern: PT Kopi Fajar Abadi.
  Due diligence pertama, untuk rencana penggabungan dengan Kedai Kopi Senja
  dari tutorial. Tiga anomali, semuanya tentang apa yang belum dicatat.
*/
import { baris, total, tabel, butir, meta, laporan, jumlah } from './bantu.js';

// Aset: [id, nama, harga, umur, susut 2024, susut 2025, nilai buku]
const aset = [
  ['mesin', 'Mesin espresso, 2 unit', 240, 8, 30, 3, 177],
  ['furnitur', 'Meja, kursi, dan rak', 120, 6, 20, 20, 60],
  ['renovasi', 'Renovasi ruangan', 300, 5, 60, 60, 120],
  ['motor', 'Motor antar', 36, 6, 6, 6, 18],
];
const kolom = (i) => jumlah(...aset.map(a => a[i]));

export default {
  id: 'fajar', nomor: 3, tingkat: 'intern',
  klien: 'PT Kopi Fajar Abadi', judul: 'Dua Kedai, Satu Papan Nama', jenis: 'Due diligence untuk penggabungan usaha',
  ringkas: 'Kedai Kopi Senja dan Kopi Fajar ingin bergabung. Laba Kopi Fajar naik dua kali lipat tahun ini, dan pembagian sahamnya dihitung dari situ.',
  tujuan: 'Bu Laras perlu tahu keadaan Kopi Fajar yang sebenarnya sebelum menandatangani perjanjian penggabungan.',
  suasana: 'ramai',

  dokumen: [
    { id: 'tugas', nama: 'Surat Tugas', kelompok: 'Penugasan', rupa: 'surat', hanyaBaca: true,
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Surat Tugas', sub: 'Ditujukan kepada Adit, Audit Intern' },
      blok: [
        meta(['klien', 'Bekerja untuk', 'Kedai Kopi Senja'], ['target', 'Yang diperiksa', 'PT Kopi Fajar Abadi'], ['jenis', 'Penugasan', 'Due diligence untuk penggabungan usaha']),
        butir('Arahan dari Ratna, Audit Manager',
          ['a', 'Uang yang sudah diterima belum tentu pendapatan. Lihat apa yang masih harus diserahkan kepada pelanggan.'],
          ['b', 'Hitung ulang penyusutannya: harga beli dibagi umur manfaat.'],
          ['c', 'Bandingkan utang di buku klien dengan surat dari pemasoknya.'],
          ['d', 'Ada 3 anomali di dokumen ini.']),
      ] },
    ...laporan({ pt: 'PT Kopi Fajar Abadi',
      neraca: {
        aset: [
          ['Aset lancar', [['kas', 'Kas dan bank', 518, 318], ['piutang', 'Piutang usaha', 64, 40], ['persediaan', 'Persediaan', 86, 70], ['muka', 'Sewa dibayar di muka', 90, 90]]],
          ['Aset tidak lancar', [['tetap', 'Aset tetap, neto', 375, 464]]],
        ],
        liabilitas: [['utangUsaha', 'Utang usaha', 86, 78], ['utangPajak', 'Utang pajak', 42, 25], ['terimaMuka', 'Pendapatan diterima di muka', 0, 0], ['utangBank', 'Utang bank', 180, 240]],
        ekuitas: [['modal', 'Modal saham', 300, 300], ['saldoLaba', 'Saldo laba', 525, 339]],
      },
      laba: [
        ['jual', 'Penjualan', 3480, 2650], ['hpp', 'Biji kopi, susu, dan kemasan', -1320, -1020], ['=', 'kotor', 'Laba kotor'],
        ['gaji', 'Gaji barista', -720, -590], ['sewa', 'Sewa tempat', -360, -330], ['listrik', 'Listrik dan air', -148, -126], ['pasar', 'Pemasaran', -92, -74], ['susut', 'Penyusutan', -89, -116], ['lain', 'Beban lain', -30, -20], ['=', 'usaha', 'Laba usaha'],
        ['bunga', 'Beban bunga', -21, -24], ['=', 'sebelum', 'Laba sebelum pajak'], ['pajak', 'Pajak penghasilan', -154, -77], ['=', 'bersih', 'LABA BERSIH'],
      ],
      arus: {
        operasi: [['bersih', 'Laba bersih', 546], ['susut', 'Penyusutan', 89], ['piutang', 'Kenaikan piutang usaha', -24], ['persediaan', 'Kenaikan persediaan', -16], ['utang', 'Kenaikan utang usaha', 8], ['pajak', 'Kenaikan utang pajak', 17]],
        investasi: [],
        pendanaan: [['bank', 'Pembayaran utang bank', -60], ['dividen', 'Pembayaran dividen', -360]],
      } }),
    { id: 'calk', nama: 'CALK', kelompok: 'Laporan keuangan', rupa: 'catatan',
      kop: { atas: 'PT Kopi Fajar Abadi', judul: 'Catatan atas Laporan Keuangan', sub: '31 Desember 2025, dalam jutaan rupiah kecuali disebutkan lain' },
      blok: [
        butir('1. Umum', ['umum', 'Perusahaan mengelola tiga kedai kopi yang dibuka pada awal 2023.']),
        butir('2. Pengakuan penjualan', ['penjualan', 'Penjualan diakui saat minuman diserahkan kepada pelanggan.']),
        butir('3. Aset tetap', ['tetap', 'Disusutkan dengan metode garis lurus tanpa nilai sisa. Tidak ada pembelian maupun penjualan aset selama 2025.']),
        butir('4. Sewa dibayar di muka', ['muka', 'Sewa tempat dibayar setiap tiga bulan. Saldo 90 adalah sewa Januari sampai Maret 2026.']),
        butir('5. Utang bank', ['bank', 'Dicicil 60 per tahun dan lunas pada 2028.']),
        butir('6. Kenaikan penjualan', ['naik', 'Penjualan naik 31% karena layanan antar dan program voucher langganan yang diluncurkan bulan Desember.']),
        butir('7. Dividen', ['dividen', 'Dibagikan 360 pada bulan Agustus 2025.']),
      ] },
    { id: 'voucher', nama: 'Penjualan Voucher', kelompok: 'Pembukuan klien', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Voucher Langganan 2026', sub: 'Dijual bulan Desember 2025, nilai dalam jutaan rupiah' },
      blok: [
        tabel(['Gelombang', 'Tanggal jual', 'Lembar', 'Nilai', 'Dicatat sebagai'], 'kkaak', [baris('g1', 'Gelombang 1', '6 Des 2025', '150', 90, 'Penjualan'), baris('g2', 'Gelombang 2', '20 Des 2025', '250', 150, 'Penjualan'), total('jumlah', 'Jumlah', '', '400', 240, '')]),
        butir('Ketentuan voucher', ['syarat', 'Satu voucher berlaku untuk satu kopi setiap hari kerja, mulai 1 Januari sampai 31 Desember 2026.'], ['refund', 'Voucher bisa diuangkan kembali kalau kedainya tutup permanen.']),
      ] },
    { id: 'aset', nama: 'Daftar Aset', kelompok: 'Pembukuan klien', rupa: 'buku',
      kop: { atas: 'PT Kopi Fajar Abadi', judul: 'Daftar Aset Tetap', sub: 'Semua dibeli Januari 2023, dalam jutaan rupiah' },
      blok: [tabel(['Aset', 'Harga beli', 'Umur manfaat', 'Susut 2024', 'Susut 2025', 'Nilai buku'], 'kakaaa', [
        ...aset.map(([i, n, h, u, a, b, nb]) => baris(i, n, h, u + ' tahun', a, b, nb)), total('jumlah', 'Jumlah', kolom(2), '', kolom(4), kolom(5), kolom(6)),
      ])] },
    { id: 'utang', nama: 'Daftar Utang', kelompok: 'Pembukuan klien', rupa: 'buku',
      kop: { atas: 'PT Kopi Fajar Abadi', judul: 'Daftar Utang Usaha', sub: '31 Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Pemasok', 'Faktur', 'Nilai'], 'kka', [baris('biji', 'PT Biji Nusantara', 'BN-742', 52), baris('susu', 'CV Susu Segar', 'SS-118', 14), baris('kemasan', 'PT Kemasan Hijau', 'KH-55', 20), total('jumlah', 'Jumlah', '', 86)])] },
    { id: 'gudang', nama: 'Catatan Barang Masuk', kelompok: 'Pembukuan klien', rupa: 'buku',
      kop: { atas: 'Gudang Kopi Fajar', judul: 'Catatan Penerimaan Barang', sub: 'Desember 2025' },
      blok: [tabel(['Tanggal', 'Pemasok', 'Barang', 'Faktur'], 'kkkk', [baris('m1', '3 Des', 'PT Biji Nusantara', 'Biji kopi 400 kg', 'BN-742'), baris('m2', '10 Des', 'CV Susu Segar', 'Susu 900 liter', 'SS-118'), baris('m3', '15 Des', 'PT Kemasan Hijau', 'Gelas kertas 20.000 buah', 'KH-55'), baris('m4', '20 Des', 'PT Biji Nusantara', 'Biji kopi 770 kg', 'BN-771')])] },
    { id: 'pemasok', nama: 'Surat Pemasok', kelompok: 'Bukti dari luar', rupa: 'surat',
      kop: { atas: 'PT Biji Nusantara', judul: 'Pernyataan Saldo Piutang', sub: 'Kepada tim audit, saldo per 31 Desember 2025, dalam jutaan rupiah' },
      blok: [
        tabel(['Faktur', 'Tanggal', 'Nilai', 'Keterangan'], 'kkak', [baris('bn742', 'BN-742', '2 Des 2025', 52, 'Belum dibayar'), baris('bn771', 'BN-771', '19 Des 2025', 100, 'Belum dibayar'), total('jumlah', 'Jumlah yang belum dibayar', '', 152, '')]),
        butir('', ['pesan', 'PT Kopi Fajar Abadi adalah pelanggan yang tertib. Kedua faktur ini belum jatuh tempo.']),
      ] },
  ],

  anomali: [
    { id: 'voucher', clue: 'Pelanggan sudah membayar, tetapi kopinya belum satu gelas pun diseduh.',
      judul: 'Voucher tahun depan dicatat sebagai penjualan tahun ini',
      terima: ['voucher.g1', 'voucher.g2', 'voucher.jumlah', 'voucher.syarat', 'calk.penjualan', 'neraca.terimaMuka'],
      penjelasan: 'Voucher Rp240 juta dijual bulan Desember, tetapi baru bisa dipakai mulai 1 Januari 2026. Menurut kebijakan perusahaan sendiri, penjualan diakui saat minuman diserahkan. Uang itu seharusnya menjadi pendapatan diterima di muka, yaitu utang berupa kopi kepada pelanggan.',
      istilah: 'Pendapatan diterima di muka, atau liabilitas kontrak menurut PSAK 115.',
      arah: 'Periksa kapan voucher boleh dipakai, lalu bandingkan dengan aturan pengakuan penjualan di CALK.' },
    { id: 'susut', clue: 'Mesin yang sama, umur yang sama, tetapi keausannya tahun ini jauh lebih kecil. Coba hitung ulang.',
      judul: 'Penyusutan mesin espresso kurang satu nol',
      terima: ['aset.mesin', 'aset.jumlah', 'labarugi.susut'],
      penjelasan: 'Mesin espresso seharga Rp240 juta dengan umur 8 tahun disusutkan Rp30 juta per tahun, seperti yang dicatat pada 2024. Tahun 2025 hanya dicatat Rp3 juta, sehingga laba terlalu tinggi Rp27 juta.',
      istilah: 'Perhitungan ulang penyusutan garis lurus: harga beli dibagi umur manfaat.',
      arah: 'Bandingkan penyusutan 2025 dengan 2024 untuk setiap aset.' },
    { id: 'utang', clue: 'Pemasok hafal siapa yang masih berutang kepadanya. Pembeli kadang lupa.',
      judul: 'Utang Rp100 juta belum dicatat',
      terima: ['pemasok.bn771', 'pemasok.jumlah', 'utang.biji', 'gudang.m4', 'neraca.utangUsaha'],
      penjelasan: 'PT Biji Nusantara menyatakan ada dua faktur yang belum dibayar dengan jumlah Rp152 juta. Kopi Fajar hanya mencatat satu, yaitu Rp52 juta. Barang dari faktur BN-771 sudah diterima 20 Desember, jadi utangnya harus dicatat.',
      istilah: 'Liabilitas yang belum dicatat. Cara menemukannya adalah meminta pernyataan saldo langsung dari pemasok.',
      arah: 'Cocokkan daftar utang dengan surat pemasok dan catatan barang masuk.' },
  ],
  netral: ['labarugi.jual', 'calk.naik', 'labarugi.bersih', 'labarugi.usaha', 'labarugi.sebelum', 'utang.jumlah', 'neraca.tetap', 'aruskas.susut', 'voucher.refund', 'calk.tetap', 'pemasok.pesan'],
  wajar: {
    'neraca.muka': 'Sewa dibayar tiga bulan di muka, dan CALK nomor 4 menjelaskannya.',
    'calk.muka': 'Saldo 90 cocok dengan sewa 360 setahun untuk tiga bulan.',
    'labarugi.sewa': 'Kenaikan sewanya kecil dan sesuai dengan sewa per tiga bulan.',
    'labarugi.gaji': 'Naik sejalan dengan bertambahnya layanan antar.',
    'pemasok.bn742': 'Faktur ini sudah tercatat di daftar utang.',
    'utang.susu': 'Fakturnya cocok dengan catatan barang masuk.',
    'utang.kemasan': 'Fakturnya cocok dengan catatan barang masuk.',
    'aset.renovasi': 'Harga 300 dibagi 5 tahun memang 60 per tahun.',
    'aset.furnitur': 'Harga 120 dibagi 6 tahun memang 20 per tahun.',
    'aset.motor': 'Harga 36 dibagi 6 tahun memang 6 per tahun.',
    'aruskas.dividen': 'Dividennya dijelaskan di CALK nomor 7.',
  },

  adegan: {
    pembuka: [
      { latar: 'toko', opsi: { jenis: 'kopi', papan: 'KEDAI KOPI SENJA', waktu: 'siang' }, lokasi: 'Kedai Kopi Senja, Sabtu sore',
        tokoh: { laras: { di: 'kasir' }, adit: { di: 'pelanggan' }, ratna: { di: 'kiri' } },
        langkah: [
          { k: 'lebar', siapa: 'laras', teks: 'Nah, ini dia Mas Adit, yang dulu menyelamatkan buku kas saya! Kopi susu seperti biasa?', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Boleh, Bu. Tetapi Bu Ratna bilang, kali ini urusannya lebih besar dari kopi.', wajah: 'senyum' },
          { k: 'dekat:laras', siapa: 'laras', teks: 'Damar, pemilik Kopi Fajar, mengajak kami bergabung. Tiga kedainya ramai terus, dan labanya naik dua kali lipat.', gerak: 'jelaskan' },
          { k: 'dekat:ratna', siapa: 'ratna', teks: 'Dan pembagian sahamnya dihitung dari laba itu. Jadi wajar kalau Bu Laras ingin angkanya dilihat dulu.', wajah: 'diam' },
        ] },
      { latar: 'toko', opsi: { jenis: 'kopi', papan: 'KOPI FAJAR', waktu: 'siang' }, lokasi: 'Kopi Fajar, hari Senin',
        tokoh: { damar: { di: 'kasir' }, ratna: { di: 'pelanggan' }, adit: { di: 'kiri' } },
        langkah: [
          { k: 'lebar', siapa: 'damar', teks: 'Silakan duduk. Maaf berisik, voucher langganan kami baru habis terjual. Empat ratus lembar!', gerak: 'angkat', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Wah, laris. Sudah banyak yang dipakai, Mas?', wajah: 'senyum' },
          { k: 'dekat:damar', siapa: 'damar', teks: 'Belum, kan baru berlaku tahun depan. Pokoknya uangnya sudah masuk, sudah saya catat semua.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:ratna', siapa: 'ratna', teks: 'Catatannya kami pinjam sebentar, ya. Dit, tolong periksa yang teliti. Saya menghitung ada tiga hal yang perlu dibereskan.', gerak: 'tunjuk' },
        ] },
    ],
    sukses: [
      { latar: 'toko', opsi: { jenis: 'kopi', papan: 'KOPI FAJAR', waktu: 'siang' }, lokasi: 'Kopi Fajar, seminggu kemudian',
        tokoh: { damar: { di: 'kasir' }, laras: { di: 'pelanggan' }, adit: { di: 'kiri' } },
        langkah: [
          { k: 'lebar', siapa: 'damar', teks: 'Jadi uang voucher itu sebenarnya utang kopi? Aduh, saya kira itu sudah untung.', gerak: 'pikir', wajah: 'kaget' },
          { k: 'dekat:laras', siapa: 'laras', teks: 'Tenang, saya dulu juga salah mencatat. Yang penting sekarang kita sama-sama tahu angkanya.', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Setelah dikoreksi, Kopi Fajar tetap untung. Pembagian sahamnya saja yang perlu dihitung ulang.', gerak: 'jelaskan', wajah: 'senyum' },
        ] },
      { latar: 'toko', opsi: { jenis: 'kopi', papan: 'SENJA DAN FAJAR', waktu: 'siang', pesta: true }, lokasi: 'Hari pertama dengan papan nama baru',
        tokoh: { laras: { di: 'pelanggan' }, damar: { di: 'kasir', gerak: 'tepuk', wajah: 'senyum' }, adit: { di: 'kiri', gerak: 'tepuk', wajah: 'senyum' }, ratna: { di: 'kanan', gerak: 'tepuk', wajah: 'senyum' } },
        langkah: [
          { k: 'lebar', siapa: 'laras', teks: 'Senja dan Fajar resmi buka! Yang membawa voucher silakan antre di sebelah kiri.', gerak: 'angkat', wajah: 'senyum', bunyi: 'tepuk' },
        ] },
    ],
    gagal: [
      { latar: 'toko', opsi: { jenis: 'kopi', papan: 'SENJA DAN FAJAR', waktu: 'malam', tutup: true }, lokasi: 'Senja dan Fajar, tiga bulan setelah bergabung',
        tokoh: { laras: { di: 'pelanggan', wajah: 'cemas' }, damar: { di: 'kasir', gerak: 'lesu', wajah: 'cemas' } },
        langkah: [
          { k: 'lebar', siapa: 'laras', teks: 'Setiap hari ratusan orang datang membawa voucher, tetapi tidak ada uang yang masuk. Biji kopinya pakai apa?', gerak: 'jelaskan', wajah: 'marah' },
          { k: 'dekat:damar', siapa: 'damar', teks: 'Uang vouchernya sudah habis untuk dividen, Bu. Dan ada tagihan seratus juta yang saya lupa.', gerak: 'lesu', wajah: 'cemas' },
          { k: 'dekat:laras', siapa: 'laras', teks: 'Kenapa tidak ada yang memberi tahu saya sebelum tanda tangan?', gerak: 'lesu', wajah: 'cemas', bunyi: 'gagal' },
        ] },
    ],
  },
  akhir: {
    sukses: { judul: 'Senja dan Fajar resmi bergabung', isi: 'Voucher, penyusutan, dan utang yang terlewat dikoreksi sebelum perjanjian ditandatangani. Kedua kedai bergabung dengan pembagian saham yang adil.' },
    gagal: { judul: 'Penggabungan yang terburu-buru', isi: 'Bu Laras baru mengetahui kewajiban voucher dan utang pemasok setelah bergabung. Tiga bulan kemudian kedainya kehabisan uang untuk membeli biji kopi.' },
  },
};
