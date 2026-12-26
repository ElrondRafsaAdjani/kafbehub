/*
  Stage 2, Audit Intern: PT Kardus Rapi Sentosa.
  Audit gaji dan kas kecil di pabrik kardus keluarga. Tiga anomali.
*/
import { baris, total, tabel, butir, meta, mutasi, laporan, jumlah, uang, KOLOM_BUKU, RATA_MUTASI } from './bantu.js';

const UPAH_LEMBUR = 30000;
// [kode, nama, bagian, gaji pokok, jam lembur di daftar gaji, jam lembur di absensi, hari hadir, mulai bekerja, keterangan absensi, rekening, atas nama]
const orang = [
  ['K-01', 'Sugeng', 'Kepala pabrik', 7500000, 0, 0, 22, 'Februari 2014', '', '0417-1102', 'Sugeng Riyadi'],
  ['K-02', 'Marni', 'Produksi', 4200000, 12, 12, 22, 'Mei 2016', '', '0417-1187', 'Marni Astuti'],
  ['K-03', 'Dedi', 'Produksi', 4200000, 80, 8, 21, 'Januari 2018', '', '0417-1340', 'Dedi Kurnia'],
  ['K-04', 'Tatik', 'Produksi', 4200000, 0, 0, 6, 'Agustus 2015', 'Cuti melahirkan sejak 9 Desember, gaji tetap dibayar', '0417-1295', 'Tatik Handayani'],
  ['K-05', 'Ujang', 'Gudang', 4000000, 14, 14, 22, 'Maret 2019', '', '0417-1533', 'Ujang Suherman'],
  ['K-06', 'Slamet', 'Pengemudi', 4300000, 20, 20, 22, 'Juli 2017', 'Lembur untuk pengiriman akhir tahun', '0417-1410', 'Slamet Widodo'],
  ['K-07', 'Rini', 'Administrasi', 4500000, 0, 0, 22, 'April 2020', '', '0417-1688', 'Rini Puspita'],
  ['K-08', 'Doni', 'Personalia', 5000000, 0, 0, 20, 'November 2021', '', '0417-2208', 'Doni Saputra'],
  ['K-09', 'Wati', 'Produksi', 4200000, 6, 6, 22, 'Desember 2025', 'Karyawan baru, menggantikan Tatik selama cuti', '0417-2341', 'Wati Lestariningsih'],
  ['K-10', 'Eko', 'Produksi', 4200000, 8, 8, 22, 'Juni 2022', '', '0417-2095', 'Eko Prasetyo'],
  ['K-11', 'Bagus Pratama', 'Produksi', 4200000, 16, null, null, null, '', '0417-2208', 'Doni Saputra'],
];
const id = (o) => o[0].toLowerCase().replace('-', '');
const dibayar = (o) => o[3] + o[4] * UPAH_LEMBUR;
const nyata = orang.filter(o => o[5] !== null);

const kasKecil = mutasi(2000000, [
  ['isi', '2 Des', 'Pengisian kas kecil dari bank', 'KK-120', 6000000],
  ['bensin', '5 Des', 'Bensin truk pengiriman', 'KK-121', -650000],
  ['atk', '9 Des', 'Alat tulis kantor', 'KK-122', -280000],
  ['konsumsi', '13 Des', 'Konsumsi rapat keselamatan kerja', 'KK-123', -420000],
  ['servis', '18 Des', 'Servis forklift', 'KK-124', -950000],
  ['bingkisan', '23 Des', 'Bingkisan akhir tahun karyawan', 'KK-125', -1200000],
  ['listrik', '29 Des', 'Token listrik dan air minum', 'KK-126', -350000],
], '1 Des');
const pecahan = [[100000, 8], [50000, 5], [20000, 3], [10000, 4]];

export default {
  id: 'kardus', nomor: 2, tingkat: 'intern',
  klien: 'PT Kardus Rapi Sentosa', judul: 'Nama yang Tak Pernah Datang', jenis: 'Audit laporan keuangan',
  ringkas: 'Pak Hasan akan menyerahkan pabrik kardusnya kepada putrinya. Sebelum itu, ia ingin tahu apakah uang gajinya sampai ke orang yang benar.',
  tujuan: 'Pabrik ini akan berpindah ke generasi kedua pada bulan Januari. Tim perlu memastikan pembayaran gaji dan kas kecilnya bersih.',
  suasana: 'gudang',

  dokumen: [
    { id: 'tugas', nama: 'Surat Tugas', kelompok: 'Penugasan', rupa: 'surat', hanyaBaca: true,
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Surat Tugas', sub: 'Ditujukan kepada Adit, Audit Intern' },
      blok: [
        meta(['klien', 'Klien', 'PT Kardus Rapi Sentosa'], ['jenis', 'Penugasan', 'Audit laporan keuangan tahun 2025'], ['guna', 'Dipakai untuk', 'Serah terima perusahaan kepada penerus']),
        butir('Arahan dari Bimo, Senior Auditor',
          ['a', 'Pastikan setiap nama di daftar gaji benar-benar karyawan yang datang bekerja.'],
          ['b', 'Cocokkan jam lembur yang dibayar dengan absensi. Upah lembur Rp30.000 per jam.'],
          ['c', 'Bandingkan buku kas kecil dengan hasil hitung uangnya.'],
          ['d', 'Ada 3 anomali. Satu anomali boleh didukung lebih dari satu bukti.']),
      ] },
    ...laporan({ pt: 'PT Kardus Rapi Sentosa',
      neraca: {
        aset: [
          ['Aset lancar', [['kas', 'Kas dan bank', 920, 760], ['piutang', 'Piutang usaha', 1150, 980], ['persediaan', 'Persediaan', 740, 690]]],
          ['Aset tidak lancar', [['tanah', 'Tanah', 1200, 1200], ['tetap', 'Bangunan dan mesin, neto', 2460, 2600]]],
        ],
        liabilitas: [['utangUsaha', 'Utang usaha', 584, 580], ['utangPajak', 'Utang pajak', 88, 66], ['utangBank', 'Utang bank', 1100, 1500]],
        ekuitas: [['modal', 'Modal saham', 1500, 1500], ['saldoLaba', 'Saldo laba', 3198, 2584]],
      },
      laba: [
        ['jual', 'Penjualan', 9860, 9120], ['hpp', 'Bahan baku dan produksi', -6720, -6260], ['=', 'kotor', 'Laba kotor'],
        ['gaji', 'Gaji dan lembur', -690, -612], ['listrik', 'Listrik dan air', -365, -340], ['angkut', 'Pengiriman', -298, -276], ['susut', 'Penyusutan', -240, -230], ['lain', 'Beban lain', -137, -152], ['=', 'usaha', 'Laba usaha'],
        ['bunga', 'Beban bunga', -110, -150], ['=', 'sebelum', 'Laba sebelum pajak'], ['pajak', 'Pajak penghasilan', -286, -242], ['=', 'bersih', 'LABA BERSIH'],
      ],
      arus: {
        operasi: [['bersih', 'Laba bersih', 1014], ['susut', 'Penyusutan', 240], ['piutang', 'Kenaikan piutang usaha', -170], ['persediaan', 'Kenaikan persediaan', -50], ['utang', 'Kenaikan utang usaha', 4], ['pajak', 'Kenaikan utang pajak', 22]],
        investasi: [['mesin', 'Pembelian mesin potong', -100]],
        pendanaan: [['bank', 'Pembayaran utang bank', -400], ['dividen', 'Pembayaran dividen', -400]],
      } }),
    { id: 'calk', nama: 'CALK', kelompok: 'Laporan keuangan', rupa: 'catatan',
      kop: { atas: 'PT Kardus Rapi Sentosa', judul: 'Catatan atas Laporan Keuangan', sub: '31 Desember 2025, dalam jutaan rupiah kecuali disebutkan lain' },
      blok: [
        butir('1. Umum', ['umum', 'Perusahaan memproduksi kardus kemasan sejak 2009. Seluruh saham dimiliki keluarga Hasan.']),
        butir('2. Karyawan', ['karyawan', 'Pada 31 Desember 2025 perusahaan mempekerjakan 10 karyawan. Satu karyawan produksi baru masuk pada bulan Desember.']),
        butir('3. Kas dan bank', ['kas', 'Rekening bank 916 dan kas kecil 4.']),
        butir('4. Piutang usaha', ['piutang', 'Berasal dari dua pabrik makanan yang membayar setiap akhir bulan berikutnya.']),
        butir('5. Mesin', ['mesin', 'Satu mesin potong dibeli pada April 2025 seharga 100.']),
        butir('6. Utang bank', ['bank', 'Dicicil 400 per tahun dan akan lunas pada 2028.']),
        butir('7. Beban gaji', ['gaji', 'Naik 13% karena penyesuaian upah minimum dan lembur menjelang akhir tahun.']),
        butir('8. Dividen', ['dividen', 'Rapat keluarga 3 Mei 2025 menyetujui dividen 400.']),
      ] },
    { id: 'gaji', nama: 'Daftar Gaji', kelompok: 'Bagian personalia', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Daftar Gaji Desember 2025', sub: 'Disusun oleh Doni, bagian personalia, dalam rupiah' },
      blok: [tabel(['Kode', 'Nama', 'Bagian', 'Gaji pokok', 'Jam lembur', 'Upah lembur', 'Dibayar'], 'kkkaaaa', [
        ...orang.map(o => baris(id(o), o[0], o[1], o[2], o[3], String(o[4]), o[4] * UPAH_LEMBUR, dibayar(o))),
        total('jumlah', 'Jumlah', '', '', jumlah(...orang.map(o => o[3])), '', jumlah(...orang.map(o => o[4] * UPAH_LEMBUR)), jumlah(...orang.map(dibayar))),
      ])] },
    { id: 'karyawan', nama: 'Daftar Karyawan', kelompok: 'Bagian personalia', rupa: 'buku',
      kop: { atas: 'PT Kardus Rapi Sentosa', judul: 'Daftar Karyawan Tetap', sub: 'Disimpan oleh kepala pabrik, 31 Desember 2025' },
      blok: [tabel(['Kode', 'Nama', 'Jabatan', 'Mulai bekerja'], 'kkkk', [...nyata.map(o => baris(id(o), o[0], o[1], o[2], o[7])), total('jumlah', 'Jumlah', nyata.length + ' orang', '', '')])] },
    { id: 'absensi', nama: 'Absensi', kelompok: 'Bagian personalia', rupa: 'buku',
      kop: { atas: 'Mesin sidik jari pabrik', judul: 'Rekap Absensi Desember 2025', sub: '22 hari kerja' },
      blok: [tabel(['Kode', 'Nama', 'Hari hadir', 'Jam lembur', 'Keterangan'], 'kkaak', nyata.map(o => baris(id(o), o[0], o[1], String(o[6]), String(o[5]), o[8] || 'Tidak ada')))] },
    { id: 'kaskecil', nama: 'Buku Kas Kecil', kelompok: 'Pembukuan klien', rupa: 'buku',
      kop: { atas: 'PT Kardus Rapi Sentosa', judul: 'Buku Kas Kecil', sub: 'Desember 2025, dalam rupiah' },
      blok: [tabel(KOLOM_BUKU.map(k => k === 'Debit' ? 'Masuk' : k === 'Kredit' ? 'Keluar' : k), RATA_MUTASI, kasKecil.baris)] },
    { id: 'hitung', nama: 'Hasil Hitung Kas', kelompok: 'Bukti dari luar', rupa: 'surat',
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Berita Acara Hitung Kas Kecil', sub: '31 Desember 2025 pukul 16.00, dalam rupiah' },
      blok: [
        tabel(['Pecahan', 'Lembar', 'Nilai'], 'kaa', [...pecahan.map(([p, n]) => baris('p' + p, uang(p), String(n), p * n)), total('jumlah', 'Uang yang ada di kotak kas', '', jumlah(...pecahan.map(([p, n]) => p * n)))]),
        butir('Keterangan', ['ket', 'Dihitung oleh Rini dan disaksikan tim audit. Tidak ada nota yang belum dicatat.']),
      ] },
    { id: 'transfer', nama: 'Transfer Gaji', kelompok: 'Bukti dari luar', rupa: 'bank',
      kop: { atas: 'Bank Cakrawala', judul: 'Rincian Pembayaran Gaji Massal', sub: 'PT Kardus Rapi Sentosa, 24 Desember 2025, dalam rupiah' },
      blok: [tabel(['Rekening tujuan', 'Atas nama', 'Nilai'], 'kka', [...[...orang].sort((a, b) => a[9] < b[9] ? -1 : a[9] > b[9] ? 1 : 0).map(o => baris(id(o), o[9], o[10], dibayar(o))), total('jumlah', 'Jumlah', '', jumlah(...orang.map(dibayar)))])] },
  ],

  anomali: [
    { id: 'hantu', clue: 'Setiap karyawan punya wajah dan jam datang. Ada satu nama yang hanya muncul saat gajian.',
      judul: 'Karyawan yang tidak pernah ada',
      terima: ['gaji.k11', 'transfer.k11', 'calk.karyawan', 'karyawan.jumlah'],
      penjelasan: 'Daftar gaji memuat 11 nama, sedangkan perusahaan hanya punya 10 karyawan. Bagus Pratama tidak ada di daftar karyawan maupun absensi. Gajinya masuk ke rekening 0417-2208 milik Doni, staf personalia yang menyusun daftar gaji itu sendiri.',
      istilah: 'Karyawan fiktif atau ghost employee. Cara menemukannya adalah mencocokkan daftar gaji dengan absensi dan rekening tujuan.',
      arah: 'Cocokkan nama di daftar gaji dengan daftar karyawan, lalu lihat ke rekening siapa uangnya masuk.' },
    { id: 'lembur', clue: 'Orang yang lembur pasti tercatat jam pulangnya. Kalau upahnya besar, jam kerjanya mestinya juga banyak.',
      judul: 'Lembur 8 jam dibayar 80 jam',
      terima: ['gaji.k03', 'absensi.k03', 'transfer.k03'],
      penjelasan: 'Absensi mencatat Dedi lembur 8 jam, tetapi daftar gaji menulis 80 jam. Ia menerima Rp2.400.000 untuk lembur yang seharusnya Rp240.000. Kelebihannya Rp2.160.000.',
      istilah: 'Pengujian perhitungan ulang, atau recalculation. Angka yang kelebihan satu nol paling mudah ditemukan dengan cara ini.',
      arah: 'Bandingkan jam lembur di daftar gaji dengan jam lembur di absensi, orang demi orang.' },
    { id: 'kurang', clue: 'Uang tunai bisa dihitung dengan tangan. Hasil hitungannya semestinya sama dengan catatan.',
      judul: 'Kas kecil kurang Rp3 juta',
      terima: ['kaskecil.akhir', 'hitung.jumlah', 'hitung.ket', 'calk.kas'],
      penjelasan: 'Buku kas kecil menunjukkan saldo Rp4.150.000, tetapi uang di kotak kas hanya Rp1.150.000. Berita acara menyebut tidak ada nota yang belum dicatat, jadi Rp3.000.000 hilang tanpa penjelasan.',
      istilah: 'Kas opname, yaitu menghitung fisik uang lalu membandingkannya dengan buku.',
      arah: 'Saldo akhir buku kas kecil seharusnya sama dengan uang yang dihitung.' },
  ],
  netral: ['gaji.jumlah', 'transfer.jumlah', 'gaji.k08', 'transfer.k08', 'karyawan.k03', 'karyawan.k08', 'absensi.k08', 'labarugi.gaji', 'neraca.kas', 'calk.gaji', 'hitung.p100000', 'hitung.p50000', 'hitung.p20000', 'hitung.p10000'],
  wajar: {
    'absensi.k04': 'Tatik sedang cuti melahirkan. Gajinya memang tetap dibayar.',
    'gaji.k04': 'Tatik sedang cuti melahirkan, jadi gajinya tetap dibayar walaupun jarang hadir.',
    'gaji.k09': 'Wati karyawan baru, tercatat di daftar karyawan dan hadir 22 hari.',
    'karyawan.k09': 'Wati memang baru masuk bulan Desember untuk menggantikan Tatik.',
    'gaji.k06': 'Lembur Slamet 20 jam sama dengan absensinya.',
    'absensi.k06': 'Lemburnya cocok dengan daftar gaji dan alasannya jelas.',
    'gaji.k01': 'Gaji kepala pabrik memang lebih besar dan orangnya hadir setiap hari.',
    'kaskecil.bingkisan': 'Bingkisan akhir tahun adalah pengeluaran yang lazim dan bernomor bukti.',
    'kaskecil.servis': 'Pengeluarannya punya nomor bukti dan sesuai dengan kegiatan pabrik.',
  },

  adegan: {
    pembuka: [
      { latar: 'gudang', opsi: {}, lokasi: 'Pabrik PT Kardus Rapi Sentosa, Rabu pukul 09.10',
        tokoh: { hasan: { di: 'kiri' }, bimo: { di: 'kanan' }, adit: { di: 'jauh' } },
        langkah: [
          { k: 'lebar', siapa: 'hasan', teks: 'Awas kepalanya, tumpukannya tinggi. Semua kardus ini dipesan pabrik biskuit untuk tahun baru.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:bimo', siapa: 'bimo', teks: 'Enam belas tahun Bapak bangun ini sendirian. Sekarang mau diserahkan ke putri Bapak, ya?', wajah: 'senyum' },
          { k: 'dekat:hasan', siapa: 'hasan', teks: 'Iya, Nirmala. Bulan Januari. Lutut saya sudah tidak kuat naik turun tangga.', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Ada yang membuat Bapak khawatir sebelum serah terima?', wajah: 'diam' },
          { k: 'dekat:hasan', siapa: 'hasan', teks: 'Uang gaji. Orangnya segitu-gitu saja, tetapi setiap bulan rasanya makin besar. Saya tidak enak kalau menuduh.', gerak: 'pikir', wajah: 'cemas' },
        ] },
      { latar: 'kantor', opsi: { waktu: 'siang' }, lokasi: 'KAP Hantu Biru dan Rekan, Jumat pagi',
        tokoh: { bimo: { di: 'depan' }, adit: { di: 'meja' } },
        langkah: [
          { k: 'lebar', siapa: 'bimo', teks: 'Dit, daftar gaji, absensi, dan bukti transfernya sudah masuk. Kas kecilnya juga sudah kita hitung waktu tutup buku.', gerak: 'jelaskan' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Jadi saya cocokkan namanya satu per satu, Kak?', wajah: 'diam' },
          { k: 'dekat:bimo', siapa: 'bimo', teks: 'Satu per satu. Gaji itu soal orang, bukan cuma angka. Ada tiga hal yang mengganjal di sini.', gerak: 'tunjuk' },
        ] },
    ],
    sukses: [
      { latar: 'kantor', opsi: { waktu: 'siang' }, lokasi: 'KAP Hantu Biru dan Rekan, tiga hari kemudian',
        tokoh: { hasan: { di: 'depan' }, adit: { di: 'samping' } },
        langkah: [
          { k: 'lebar', siapa: 'hasan', teks: 'Jadi selama ini saya menggaji Doni dua kali, Mas Adit?', wajah: 'kaget' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Betul, Pak. Nama Bagus Pratama tidak pernah absen, dan rekeningnya milik Doni.', gerak: 'jelaskan' },
          { k: 'dekat:hasan', siapa: 'hasan', teks: 'Saya kecewa, tetapi lebih baik tahu sekarang daripada Nirmala yang menemukannya nanti.', gerak: 'pikir', wajah: 'cemas' },
        ] },
      { latar: 'gudang', opsi: { pesta: true }, lokasi: 'Hari serah terima, bulan Januari',
        tokoh: { nirmala: { di: 'kiri' }, hasan: { di: 'kanan', gerak: 'tepuk', wajah: 'senyum' }, adit: { di: 'jauh', gerak: 'tepuk', wajah: 'senyum' } },
        langkah: [
          { k: 'lebar', siapa: 'nirmala', teks: 'Mulai bulan ini daftar gaji diperiksa dua orang, dan absensinya saya lihat sendiri.', gerak: 'jelaskan', wajah: 'senyum', bunyi: 'tepuk' },
          { k: 'dekat:hasan', siapa: 'hasan', teks: 'Nah, itu baru anak saya. Ayo makan siang dulu, Mas Adit. Kali ini kuitansinya saya simpan!', gerak: 'angkat', wajah: 'senyum' },
        ] },
    ],
    gagal: [
      { latar: 'gudang', opsi: {}, lokasi: 'Pabrik PT Kardus Rapi Sentosa, enam bulan kemudian',
        tokoh: { nirmala: { di: 'kiri', wajah: 'cemas' }, hasan: { di: 'kanan', gerak: 'lesu', wajah: 'cemas' } },
        langkah: [
          { k: 'lebar', siapa: 'nirmala', teks: 'Yah, sekarang ada empat nama di daftar gaji yang tidak dikenal siapa pun di pabrik.', gerak: 'tunjuk', wajah: 'marah' },
          { k: 'dekat:hasan', siapa: 'hasan', teks: 'Bukannya waktu itu sudah diperiksa Mas Adit?', gerak: 'lesu', wajah: 'kaget' },
          { k: 'dekat:nirmala', siapa: 'nirmala', teks: 'Sudah, dan katanya bersih. Doni juga sudah berhenti sejak minggu lalu, Yah.', wajah: 'cemas', bunyi: 'gagal' },
        ] },
    ],
  },
  akhir: {
    sukses: { judul: 'Pabrik berpindah tangan dengan bersih', isi: 'Karyawan fiktif, kelebihan lembur, dan kas yang hilang diselesaikan sebelum serah terima. Nirmala memulai masa kepemimpinannya dengan daftar gaji yang benar.' },
    gagal: { judul: 'Daftar gajinya terus bertambah', isi: 'Enam bulan setelah serah terima, muncul empat nama yang tidak dikenal siapa pun. Doni sudah berhenti, dan uangnya tidak kembali.' },
  },
};
