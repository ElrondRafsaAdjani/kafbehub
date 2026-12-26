/*
  Stage 5, Junior Auditor: PT Beton Cakra Persada.
  Audit perusahaan konstruksi untuk syarat tender. Pendapatannya bergantung
  pada perkiraan kemajuan proyek, jadi hampir semua anomali baru terlihat
  setelah angka di kantor dibandingkan dengan keadaan di lapangan.
*/
import { baris, total, tabel, butir, meta, laporan, jumlah } from './bantu.js';

// Proyek: [id, nama, kontrak, selesai 2024 %, selesai 2025 %, menurut pengawas %, biaya sampai 2025, sisa biaya]
const proyek = [
  ['melati', 'Gedung Melati', 84000, 40, 75, 75, 55100, 18300],
  ['sari', 'Jembatan Sari', 120000, 20, 80, 55, 62900, 41700],
  ['dahlia', 'Rumah Sakit Dahlia', 60000, 0, 40, 40, 25800, 40700],
  ['kenari', 'Jalan Kenari', 36000, 50, 100, 100, 31200, 0],
];
const TAMBAH = 4600;
const pendapatan = (p) => p[2] * (p[4] - p[3]) / 100;
const biaya = [
  ['semen', '8 Okt', 'Semen dan pasir', 'SJB-104', 1150], ['keramik', '21 Okt', 'Keramik lantai', 'SJB-109', 890], ['besi', '6 Nov', 'Besi beton 320 ton', 'SJB-118', 4480],
  ['upah', '28 Nov', 'Upah tukang bulan November', 'Daftar upah', 1260], ['kaca', '9 Des', 'Kaca dan kusen jendela', 'SJB-127', 1740], ['lift', '18 Des', 'Pemasangan lift', 'BA-31', 2900],
];
const subkon = [
  ['tp1', '001/TP/2025', '14 Mar', 'CV Tiga Putra', 'Jembatan Sari', 2100], ['bm1', '0871/BM/25', '20 Apr', 'PT Baja Mandiri', 'Jembatan Sari', 5400], ['tp2', '002/TP/2025', '10 Jun', 'CV Tiga Putra', 'Jembatan Sari', 2650],
  ['ka1', 'INV-2231', '12 Agu', 'CV Karya Aspal', 'Jalan Kenari', 3300], ['tp3', '003/TP/2025', '5 Sep', 'CV Tiga Putra', 'Jembatan Sari', 2900], ['bm2', '1136/BM/25', '8 Okt', 'PT Baja Mandiri', 'Jembatan Sari', 6200], ['tp4', '004/TP/2025', '2 Des', 'CV Tiga Putra', 'Jembatan Sari', 3050],
];

export default {
  id: 'beton', nomor: 5, tingkat: 'junior', pajakFinal: 0.0265,
  klien: 'PT Beton Cakra Persada', judul: 'Jembatan di Atas Kertas', jenis: 'Audit untuk syarat tender',
  ringkas: 'Kontraktor ini ingin ikut tender jembatan nasional. Syaratnya, laporan keuangan harus diaudit. Di laporan, jembatan yang sekarang sudah 80% jadi.',
  tujuan: 'Panitia tender akan menilai kemampuan perusahaan dari laporan ini. Kalau angkanya keliru, jembatan berikutnya bisa dikerjakan perusahaan yang kehabisan uang.',
  suasana: 'proyek',

  dokumen: [
    { id: 'tugas', nama: 'Surat Tugas', kelompok: 'Penugasan', rupa: 'surat', hanyaBaca: true,
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Surat Tugas', sub: 'Ditujukan kepada Adit, Junior Auditor' },
      blok: [
        meta(['klien', 'Klien', 'PT Beton Cakra Persada'], ['jenis', 'Penugasan', 'Audit laporan keuangan tahun 2025'], ['guna', 'Dipakai untuk', 'Syarat tender jembatan nasional']),
        butir('Arahan dari Ratna, Audit Manager',
          ['a', 'Pendapatan konstruksi diakui sesuai kemajuan pekerjaan. Siapa yang menentukan kemajuannya?'],
          ['b', 'Pastikan setiap biaya dibebankan ke proyek yang benar.'],
          ['c', 'Bandingkan perkiraan biaya terbaru dengan nilai kontraknya.'],
          ['d', 'Jumlah temuan tidak ditentukan. Cari penjelasannya dulu sebelum menandai.']),
      ] },
    ...laporan({ pt: 'PT Beton Cakra Persada',
      neraca: {
        aset: [
          ['Aset lancar', [['kas', 'Kas dan bank', 9600, 7850], ['piutang', 'Piutang termin', 31200, 22400], ['kontrak', 'Aset kontrak, pekerjaan belum ditagih', 44700, 18300], ['persediaan', 'Persediaan material', 6900, 5200]]],
          ['Aset tidak lancar', [['tetap', 'Alat berat, neto', 19400, 18000]]],
        ],
        liabilitas: [['utangUsaha', 'Utang usaha', 35602, 21650], ['utangPajak', 'Utang pajak', 980, 760], ['muka', 'Uang muka dari pemilik proyek', 14200, 9800], ['bank', 'Utang bank', 28000, 10000]],
        ekuitas: [['modal', 'Modal saham', 20000, 20000], ['saldoLaba', 'Saldo laba', 13018, 9540]],
      },
      laba: [
        ['jual', 'Pendapatan konstruksi', 148000, 118000], ['hpp', 'Biaya proyek', -128000, -102400], ['=', 'kotor', 'Laba kotor'],
        ['umum', 'Beban umum dan administrasi', -8100, -7000], ['susut', 'Penyusutan alat berat', -2100, -1900], ['=', 'usaha', 'Laba usaha'],
        ['bunga', 'Beban bunga', -1400, -1073], ['=', 'sebelum', 'Laba sebelum pajak'], ['pajak', 'Pajak final konstruksi 2,65%', -3922, -3127], ['=', 'bersih', 'LABA BERSIH'],
      ],
      arus: {
        operasi: [['bersih', 'Laba bersih', 4478], ['susut', 'Penyusutan', 2100], ['piutang', 'Kenaikan piutang termin', -8800], ['kontrak', 'Kenaikan aset kontrak', -26400], ['persediaan', 'Kenaikan persediaan', -1700], ['utang', 'Kenaikan utang usaha', 13952], ['pajak', 'Kenaikan utang pajak', 220], ['muka', 'Kenaikan uang muka proyek', 4400]],
        investasi: [['alat', 'Pembelian alat berat', -3500]],
        pendanaan: [['bank', 'Tambahan utang bank', 18000], ['dividen', 'Pembayaran dividen', -1000]],
      } }),
    { id: 'calk', nama: 'CALK', kelompok: 'Laporan keuangan', rupa: 'catatan',
      kop: { atas: 'PT Beton Cakra Persada', judul: 'Catatan atas Laporan Keuangan', sub: '31 Desember 2025, dalam jutaan rupiah kecuali disebutkan lain' },
      blok: [
        butir('1. Umum', ['umum', 'Perusahaan mengerjakan gedung, jalan, dan jembatan. Pada 2025 ada empat proyek yang berjalan.']),
        butir('2. Pengakuan pendapatan', ['pendapatan', 'Pendapatan diakui sesuai persentase kemajuan pekerjaan yang disahkan konsultan pengawas.']),
        butir('3. Kas dan bank', ['kas', 'Kas proyek 100 dan rekening bank 9.500.']),
        butir('4. Aset kontrak', ['kontrak', 'Pekerjaan yang sudah selesai tetapi belum ditagih kepada pemilik proyek. Sebagian besar berasal dari Jembatan Sari.']),
        butir('5. Pekerjaan tambah', ['tambah', 'Pendapatan 2025 termasuk pekerjaan tambah 4.600 pada Gedung Melati.']),
        butir('6. Retensi', ['retensi', 'Pemilik proyek menahan 5% dari setiap termin sampai masa pemeliharaan berakhir. Hal ini lazim di jasa konstruksi.']),
        butir('7. Uang muka proyek', ['muka', 'Uang muka diterima untuk Rumah Sakit Dahlia dan akan dipotong dari termin berikutnya.']),
        butir('8. Utang bank', ['bank', 'Tambahan 18.000 dipakai untuk membeli alat berat dan membiayai Jembatan Sari. Bunga rata-rata 7,4% setahun.']),
        butir('9. Kontrak yang merugi', ['provisi', 'Manajemen berpendapat tidak ada kontrak yang diperkirakan merugi, sehingga tidak ada provisi yang dibentuk.']),
        butir('10. Pihak berelasi', ['relasi', 'Tidak ada transaksi dengan pihak berelasi, termasuk dengan karyawan kunci dan keluarganya.']),
        butir('11. Kenaikan pendapatan', ['naik', 'Pendapatan naik 25% karena Jembatan Sari dan Rumah Sakit Dahlia mulai dikerjakan penuh.']),
        butir('12. Dividen', ['dividen', 'Dividen 1.000 dibayar pada Juni 2025.']),
      ] },
    { id: 'proyek', nama: 'Daftar Proyek', kelompok: 'Bagian proyek', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Pendapatan per Proyek 2025', sub: 'Modul Proyek, dalam jutaan rupiah' },
      blok: [tabel(['Proyek', 'Nilai kontrak', 'Selesai akhir 2024', 'Selesai akhir 2025', 'Pendapatan 2025'], 'kaaaa', [
        ...proyek.map(p => baris(p[0], p[1], p[2], p[3] + '%', p[4] + '%', pendapatan(p))), baris('tambah', 'Pekerjaan tambah Gedung Melati', '', '', '', TAMBAH), total('jumlah', 'Jumlah', '', '', '', jumlah(...proyek.map(pendapatan)) + TAMBAH),
      ])] },
    { id: 'biaya', nama: 'Biaya Gedung Melati', kelompok: 'Bagian proyek', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Kartu Biaya Proyek Gedung Melati', sub: 'Oktober sampai Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Tanggal', 'Uraian', 'Bukti', 'Nilai'], 'kkka', [...biaya.map(b => baris(...b)), total('jumlah', 'Jumlah', '', '', jumlah(...biaya.map(b => b[4])))])] },
    { id: 'kirim', nama: 'Surat Jalan Material', kelompok: 'Bagian proyek', rupa: 'buku',
      kop: { atas: 'Gudang pusat PT Beton Cakra Persada', judul: 'Daftar Surat Jalan Material', sub: 'Oktober sampai Desember 2025' },
      blok: [tabel(['Nomor', 'Tanggal', 'Barang', 'Dikirim ke', 'Penerima'], 'kkkkk', [
        baris('s104', 'SJB-104', '8 Okt', 'Semen dan pasir', 'Gedung Melati', 'Wahyu'), baris('s109', 'SJB-109', '21 Okt', 'Keramik lantai', 'Gedung Melati', 'Wahyu'), baris('s113', 'SJB-113', '30 Okt', 'Marka jalan', 'Jalan Kenari', 'Sapto'),
        baris('s118', 'SJB-118', '6 Nov', 'Besi beton 320 ton', 'Jembatan Sari', 'Teddy'), baris('s121', 'SJB-121', '17 Nov', 'Balok girder 6 batang', 'Jembatan Sari', 'Teddy'), baris('s127', 'SJB-127', '9 Des', 'Kaca dan kusen jendela', 'Gedung Melati', 'Wahyu'),
      ])] },
    { id: 'rab', nama: 'Perkiraan Biaya Terbaru', kelompok: 'Bagian proyek', rupa: 'buku',
      kop: { atas: 'PT Beton Cakra Persada', judul: 'Perkiraan Biaya Sampai Selesai', sub: 'Diperbarui 20 Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Proyek', 'Nilai kontrak', 'Biaya sampai 2025', 'Sisa biaya', 'Jumlah biaya'], 'kaaaa', proyek.map(p => baris(p[0], p[1], p[2], p[6], p[7], p[6] + p[7])))] },
    { id: 'subkon', nama: 'Faktur Subkontraktor', kelompok: 'Bagian proyek', rupa: 'buku',
      kop: { atas: 'PT Beton Cakra Persada', judul: 'Register Faktur Subkontraktor', sub: 'Tahun 2025, dalam jutaan rupiah' },
      blok: [tabel(['Nomor faktur', 'Tanggal', 'Subkontraktor', 'Proyek', 'Nilai'], 'kkkka', [...subkon.map(s => baris(...s)), total('jumlah', 'Jumlah', '', '', '', jumlah(...subkon.map(s => s[5])))])] },
    { id: 'mitra', nama: 'Data Subkontraktor', kelompok: 'Bagian proyek', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Data Induk Subkontraktor', sub: 'Subkontraktor aktif tahun 2025' },
      blok: [tabel(['Nama', 'Alamat', 'Penanggung jawab', 'Pelanggan lain'], 'kkkk', [baris('tiga', 'CV Tiga Putra', 'Jl. Flamboyan 9', 'Nur Aini', 'Tidak ada'), baris('baja', 'PT Baja Mandiri', 'Kawasan Industri Timur 12', 'Yusuf Hakim', '14 perusahaan'), baris('aspal', 'CV Karya Aspal', 'Jl. Raya Selatan 88', 'Marwan', '6 perusahaan')])] },
    { id: 'karyawan', nama: 'Data Karyawan Kunci', kelompok: 'Surat dan data', rupa: 'buku',
      kop: { atas: 'Bagian personalia', judul: 'Data Karyawan Kunci', sub: 'Diperbarui Juli 2025' },
      blok: [tabel(['Nama', 'Jabatan', 'Alamat', 'Kontak darurat'], 'kkkk', [baris('wahyu', 'Wahyu Santoso', 'Manajer proyek Gedung Melati', 'Jl. Anggrek 21', 'Retno, istri'), baris('teddy', 'Teddy Gunawan', 'Manajer proyek Jembatan Sari', 'Jl. Flamboyan 9', 'Nur Aini, istri'), baris('sapto', 'Sapto Aji', 'Manajer proyek Jalan Kenari', 'Jl. Kutilang 4', 'Joko, kakak'), baris('laila', 'Laila Safitri', 'Manajer proyek Rumah Sakit Dahlia', 'Jl. Teratai 15', 'Hendro, suami')])] },
    { id: 'notulen', nama: 'Notulen Rapat Proyek', kelompok: 'Surat dan data', rupa: 'surat',
      kop: { atas: 'PT Beton Cakra Persada', judul: 'Notulen Rapat Proyek', sub: 'Rabu, 17 Desember 2025' },
      blok: [butir('Pembahasan',
        ['tender', 'Syarat tender jembatan nasional adalah pendapatan setahun minimal Rp140 miliar. Bagian keuangan diminta memastikan syaratnya terpenuhi.'],
        ['dahlia', 'Harga besi dan instalasi medis naik. Biaya Rumah Sakit Dahlia akan melampaui nilai kontrak, dan pemilik proyek menolak menaikkan harga.'],
        ['crane', 'Sewa crane Gedung Melati diperpanjang satu bulan karena pemasangan lift.'],
        ['hujan', 'Pekerjaan pondasi Jembatan Sari terhambat hujan selama November.'],
        ['kenari', 'Retensi Jalan Kenari akan cair Mei 2026 setelah masa pemeliharaan.'])] },
    { id: 'pengawas', nama: 'Laporan Pengawas', kelompok: 'Bukti dari luar', rupa: 'surat',
      kop: { atas: 'Konsultan pengawas independen', judul: 'Rekap Kemajuan Pekerjaan', sub: 'Hasil pemeriksaan lapangan, 31 Desember 2025' },
      blok: [tabel(['Proyek', 'Selesai', 'Catatan'], 'kak', [baris('melati', 'Gedung Melati', '75%', 'Tahap penyelesaian interior'), baris('sari', 'Jembatan Sari', '55%', 'Bentang tengah belum tersambung'), baris('dahlia', 'Rumah Sakit Dahlia', '40%', 'Struktur lantai dua selesai'), baris('kenari', 'Jalan Kenari', '100%', 'Selesai dan sudah diserahterimakan')])] },
    { id: 'surat', nama: 'Surat Pemilik Proyek', kelompok: 'Bukti dari luar', rupa: 'surat',
      kop: { atas: 'Diterima tim audit', judul: 'Jawaban Pemilik Proyek', sub: 'Desember 2025' },
      blok: [
        butir('Yayasan Melati Sejahtera, 22 Desember', ['melati', 'Usulan pekerjaan tambah senilai Rp4,6 miliar sudah kami terima. Kami belum menyetujuinya dan baru akan membahasnya pada rapat Februari 2026.']),
        butir('Dinas Pekerjaan Umum Arunika, 24 Desember', ['kenari', 'Jalan Kenari kami terima dalam keadaan baik pada 28 November 2025. Retensi 5% dibayarkan setelah enam bulan.']),
        butir('Rumah Sakit Dahlia, 29 Desember', ['dahlia', 'Kami membenarkan sudah membayar uang muka Rp14,2 miliar sesuai kontrak.']),
      ] },
  ],

  anomali: [
    { id: 'progres', judul: 'Jembatan 55% ditulis 80%',
      terima: ['proyek.sari', 'pengawas.sari', 'calk.pendapatan', 'neraca.kontrak', 'calk.kontrak'],
      penjelasan: 'Perusahaan mengakui kemajuan Jembatan Sari 80%, sedangkan konsultan pengawas hanya mengesahkan 55%. Selisih 25% dari kontrak Rp120 miliar berarti pendapatan terlalu tinggi Rp30 miliar. Tanpa angka itu, syarat tender Rp140 miliar tidak tercapai.',
      istilah: 'Pengakuan pendapatan sepanjang waktu berdasarkan kemajuan, diatur PSAK 115.',
      arah: 'Bandingkan persentase di daftar proyek dengan laporan orang yang memeriksa lapangan.' },
    { id: 'alih', judul: 'Biaya jembatan disembunyikan di proyek gedung',
      terima: ['biaya.besi', 'kirim.s118'],
      penjelasan: 'Besi beton 320 ton senilai Rp4,48 miliar dicatat sebagai biaya Gedung Melati, padahal surat jalan SJB-118 menunjukkan barangnya dikirim ke Jembatan Sari. Gedung Melati sudah tahap interior, jadi tidak butuh besi sebanyak itu. Dengan cara ini Jembatan Sari terlihat lebih untung.',
      istilah: 'Pengalihan biaya antar proyek, atau cost shifting.',
      arah: 'Cocokkan nomor bukti di kartu biaya dengan tujuan pengirimannya.' },
    { id: 'tambah', judul: 'Pekerjaan tambah yang belum disetujui',
      terima: ['proyek.tambah', 'surat.melati', 'calk.tambah'],
      penjelasan: 'Pendapatan Rp4,6 miliar dari pekerjaan tambah sudah dicatat, tetapi pemilik proyek menyatakan belum menyetujuinya. Selama belum ada persetujuan, belum ada hak untuk menagih.',
      istilah: 'Modifikasi kontrak menurut PSAK 115. Pendapatannya baru diakui setelah disetujui.',
      arah: 'Baca jawaban pemilik proyek, lalu bandingkan dengan pendapatan yang dicatat.' },
    { id: 'rugi', judul: 'Rumah sakit yang pasti merugi',
      terima: ['rab.dahlia', 'notulen.dahlia', 'calk.provisi'],
      penjelasan: 'Perkiraan biaya Rumah Sakit Dahlia Rp66,5 miliar, lebih besar daripada nilai kontraknya Rp60 miliar. Kerugian Rp6,5 miliar sudah bisa dipastikan sekarang. Baru Rp1,8 miliar yang ikut tercatat lewat pekerjaan tahun ini, jadi sisanya Rp4,7 miliar harus dicadangkan sekaligus. CALK justru menyatakan tidak ada kontrak yang merugi.',
      istilah: 'Provisi kontrak yang memberatkan, diatur PSAK 237.',
      arah: 'Bandingkan jumlah biaya sampai selesai dengan nilai kontrak setiap proyek.' },
    { id: 'subkon', judul: 'Subkontraktor milik istri manajer proyek',
      terima: ['mitra.tiga', 'subkon.tp1', 'subkon.tp2', 'subkon.tp3', 'subkon.tp4', 'karyawan.teddy', 'calk.relasi'],
      penjelasan: 'CV Tiga Putra beralamat sama dengan Teddy, manajer proyek Jembatan Sari, dan penanggung jawabnya adalah istrinya. Nomor fakturnya berurutan 001 sampai 004 sepanjang tahun, artinya perusahaan ini tidak punya pelanggan lain. Transaksi Rp10,7 miliar itu tidak diungkapkan.',
      istilah: 'Benturan kepentingan dan pengungkapan pihak berelasi (PSAK 224). Nomor faktur yang berurutan adalah tanda bahaya yang klasik.',
      arah: 'Perhatikan nomor faktur setiap subkontraktor, lalu cari tahu siapa pemiliknya.' },
  ],
  netral: ['labarugi.jual', 'labarugi.hpp', 'proyek.jumlah', 'biaya.jumlah', 'subkon.jumlah', 'calk.naik', 'notulen.tender', 'notulen.hujan', 'kirim.s121', 'rab.sari', 'aruskas.kontrak', 'aruskas.operasi', 'proyek.dahlia', 'pengawas.dahlia'],
  wajar: {
    'calk.retensi': 'Retensi 5% lazim di jasa konstruksi dan dibenarkan surat pemilik proyek.',
    'surat.kenari': 'Pemilik proyek membenarkan pekerjaannya selesai.',
    'neraca.muka': 'Rumah Sakit Dahlia membenarkan pembayaran uang muka Rp14,2 miliar.',
    'calk.muka': 'Cocok dengan surat dari Rumah Sakit Dahlia.',
    'proyek.melati': 'Kemajuan 75% sama dengan laporan pengawas.',
    'proyek.kenari': 'Selesai 100% dan sudah diserahterimakan.',
    'notulen.crane': 'Perpanjangan sewa crane sesuai dengan pemasangan lift.',
    'biaya.lift': 'Ada berita acaranya dan sesuai dengan tahap interior.',
    'subkon.bm2': 'PT Baja Mandiri melayani 14 perusahaan, jadi nomor fakturnya wajar melompat jauh.',
    'mitra.baja': 'Punya banyak pelanggan lain dan alamatnya tidak terkait karyawan.',
    'neraca.bank': 'Tambahan utang bank dijelaskan di CALK.',
    'labarugi.pajak': 'Jasa konstruksi memang dikenai pajak final dari pendapatan, bukan 22% dari laba.',
    'rab.melati': 'Jumlah biayanya masih di bawah nilai kontrak.',
  },

  adegan: {
    pembuka: [
      { latar: 'proyek', opsi: { papan: 'JEMBATAN SARI' }, lokasi: 'Lokasi proyek Jembatan Sari, pukul 10.00',
        tokoh: { teguh: { di: 'kiri' }, ratna: { di: 'kanan' }, adit: { di: 'jauh' } },
        langkah: [
          { k: 'lebar', siapa: 'teguh', teks: 'Hati-hati, tanahnya masih becek. Nah, itu jembatannya. Gagah, kan?', gerak: 'tunjuk', wajah: 'senyum' },
          { k: 'dekat:ratna', siapa: 'ratna', teks: 'Gagah, Pak. Bagian tengahnya memang belum tersambung, ya?', wajah: 'heran' },
          { k: 'dekat:teguh', siapa: 'teguh', teks: 'Tinggal sedikit lagi. Di kantor hitungannya sudah delapan puluh persen.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Pak, tender jembatan nasional itu pengumumannya kapan?', wajah: 'diam' },
          { k: 'dekat:teguh', siapa: 'teguh', teks: 'Akhir bulan ini. Makanya laporan auditnya kami tunggu sekali. Kalau menang, itu proyek terbesar seumur hidup saya.', wajah: 'cemas' },
        ] },
      { latar: 'rapat', opsi: { layar: 'naik', papan: 'BETON CAKRA PERSADA', judul: 'PENDAPATAN', angka: '+25,4%' }, lokasi: 'Kantor PT Beton Cakra Persada, siang harinya',
        tokoh: { intan: { di: 'ujung' }, ratna: { di: 'kiri1' }, adit: { di: 'kanan1' } },
        langkah: [
          { k: 'lebar', siapa: 'intan', teks: 'Ini dokumen semua proyek. Kalau butuh laporan konsultan pengawas, ada di map paling bawah.', gerak: 'jelaskan' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Terima kasih, Bu. Angka kemajuan proyeknya dihitung siapa?', wajah: 'diam' },
          { k: 'dekat:intan', siapa: 'intan', teks: 'Kalau itu, dari manajer proyek masing-masing. Saya hanya memasukkan ke sistem.', wajah: 'cemas' },
          { k: 'dekat:ratna', siapa: 'ratna', teks: 'Catat itu baik-baik, Dit. Di proyek, angka paling jujur biasanya ada di lapangan, bukan di kantor.', gerak: 'tunjuk' },
        ] },
    ],
    sukses: [
      { latar: 'rapat', opsi: { layar: 'turun', papan: 'BETON CAKRA PERSADA', judul: 'PENDAPATAN', angka: '-23,4%' }, lokasi: 'Kantor PT Beton Cakra Persada, minggu berikutnya',
        tokoh: { adit: { di: 'ujung' }, teguh: { di: 'kiri1', wajah: 'cemas' }, intan: { di: 'kanan1' } },
        langkah: [
          { k: 'lebar', siapa: 'adit', teks: 'Kalau dihitung menurut pengawas, pendapatannya sekitar seratus tiga belas miliar. Syarat tendernya belum terpenuhi, Pak.', gerak: 'jelaskan' },
          { k: 'dekat:teguh', siapa: 'teguh', teks: 'Berarti kami gugur sebelum bertanding.', gerak: 'lesu', wajah: 'cemas' },
          { k: 'dekat:intan', siapa: 'intan', teks: 'Mungkin lebih baik begitu, Pak. Jembatan yang ini saja belum selesai, dan kita baru tahu Teddy memakai perusahaan istrinya.', gerak: 'jelaskan' },
        ] },
      { latar: 'proyek', opsi: { papan: 'JEMBATAN SARI', selesai: true, pesta: true }, lokasi: 'Peresmian Jembatan Sari, setahun kemudian',
        tokoh: { teguh: { di: 'tengah' }, marlina: { di: 'kiri', gerak: 'tepuk', wajah: 'senyum' }, adit: { di: 'kanan', gerak: 'tepuk', wajah: 'senyum' } },
        langkah: [
          { k: 'lebar', siapa: 'teguh', teks: 'Jembatan Sari resmi dibuka! Kali ini benar-benar seratus persen.', gerak: 'angkat', wajah: 'senyum', bunyi: 'tepuk' },
          { k: 'dekat:marlina', siapa: 'marlina', teks: 'Tender berikutnya saya tunggu, Pak Teguh. Kontraktor yang berani jujur soal laporannya tidak banyak.', wajah: 'senyum' },
        ] },
    ],
    gagal: [
      { latar: 'proyek', opsi: { papan: 'JEMBATAN NASIONAL', hujan: true }, lokasi: 'Lokasi jembatan nasional, dua tahun kemudian',
        tokoh: { marlina: { di: 'kiri', wajah: 'marah' }, teguh: { di: 'kanan', gerak: 'lesu', wajah: 'cemas' } },
        langkah: [
          { k: 'lebar', siapa: 'marlina', teks: 'Sudah empat bulan tidak ada pekerja di sini, Pak Teguh. Uang mukanya ke mana?', gerak: 'tunjuk', wajah: 'marah', bunyi: 'petir' },
          { k: 'dekat:teguh', siapa: 'teguh', teks: 'Habis untuk menutup kerugian proyek yang lama, Bu. Dari awal kami memang tidak sanggup.', gerak: 'lesu', wajah: 'cemas' },
          { k: 'dekat:marlina', siapa: 'marlina', teks: 'Padahal laporan auditnya bilang perusahaan Bapak sehat.', gerak: 'lipat', wajah: 'marah', bunyi: 'gagal' },
        ] },
    ],
  },
  akhir: {
    sukses: { judul: 'Jembatan selesai lebih dulu', isi: 'Pendapatan PT Beton Cakra Persada dikoreksi dan perusahaan mundur dari tender. Setahun kemudian Jembatan Sari diresmikan, dan panitia tender mulai mempercayai mereka.' },
    gagal: { judul: 'Jembatan nasional terbengkalai', isi: 'Perusahaan memenangkan tender dengan laporan yang dibesarkan. Uang muka proyek baru habis untuk menutup kerugian lama, dan jembatannya berhenti di tengah jalan.' },
  },
};
