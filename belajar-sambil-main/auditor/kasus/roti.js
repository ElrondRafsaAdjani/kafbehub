/*
  Stage 1, Audit Intern: PT Roti Awan Pagi.
  Audit umum pertama untuk pengajuan kredit bank. Pemain diberi tahu bahwa ada
  tiga kesalahan. Satuan laporan keuangan juta rupiah, mutasi bank rupiah penuh.
*/
import { baris, kepala, total, tabel, butir, meta, mutasi, jumlah, KOLOM_BANK, KOLOM_BUKU, RATA_MUTASI } from './bantu.js';

const N = {
  kas: [1480, 1210], piutang: [640, 520], persediaan: [385, 310],
  tanah: [15500, 500], bangunan: [2850, 3000], peralatan: [1960, 1340],
  utangUsaha: [730, 610], utangPajak: [145, 120], utangBank: [2400, 2000],
  modal: [2000, 2000], surplus: [15000, 0], saldoLaba: [2540, 2150],
};
const j = (...k) => [0, 1].map(i => jumlah(...k.map(x => N[x][i])));
const lancar = j('kas', 'piutang', 'persediaan');
const tetap = j('tanah', 'bangunan', 'peralatan');
const aset = [0, 1].map(i => lancar[i] + tetap[i]);
const liab = j('utangUsaha', 'utangPajak', 'utangBank');
const ekuitas = j('modal', 'surplus', 'saldoLaba');

const L = {
  jual: [14350, 10250], hpp: [8460, 6080],
  gaji: [2640, 1930], sewa: [780, 520], listrik: [410, 300], susut: [430, 360], pasar: [265, 190], lain: [150, 90],
  bunga: [215, 180], pajak: [220, 132],
};
const kotor = [0, 1].map(i => L.jual[i] - L.hpp[i]);
const beban = [0, 1].map(i => jumlah(...['gaji', 'sewa', 'listrik', 'susut', 'pasar', 'lain'].map(k => L[k][i])));
const usaha = [0, 1].map(i => kotor[i] - beban[i]);
const sebelumPajak = [0, 1].map(i => usaha[i] - L.bunga[i]);
const bersih = [0, 1].map(i => sebelumPajak[i] - L.pajak[i]);
const DIVIDEN = 390, BELI_ALAT = 900, PINJAM = 400;
const naik = (k) => N[k][0] - N[k][1];
const arusOperasi = bersih[0] + L.susut[0] - naik('piutang') - naik('persediaan') + naik('utangUsaha') + naik('utangPajak');
const arusBersih = arusOperasi - BELI_ALAT + PINJAM - DIVIDEN;

const buku = mutasi(742400000, [
  ['setor1', '3 Des', 'Setoran penjualan outlet minggu 1', 'BM-1201', 286500000],
  ['terigu1', '5 Des', 'Bayar PT Terigu Makmur, faktur TM-1187', 'BK-1203', -142800000],
  ['listrik', '8 Des', 'Bayar listrik dan air outlet', 'BK-1205', -36200000],
  ['setor2', '10 Des', 'Setoran penjualan outlet minggu 2', 'BM-1206', 301200000],
  ['telur', '12 Des', 'Bayar CV Telur Segar, faktur TS-0452', 'BK-1208', -64500000],
  ['cicilan', '15 Des', 'Cicilan pokok dan bunga bank', 'BK-1210', -45000000],
  ['setor3', '17 Des', 'Setoran penjualan outlet minggu 3', 'BM-1212', 318900000],
  ['terigu2', '19 Des', 'Bayar PT Terigu Makmur, faktur TM-1187', 'BK-1214', -142800000],
  ['gaji', '22 Des', 'Gaji karyawan Desember', 'BK-1216', -232000000],
  ['setor4', '24 Des', 'Setoran penjualan outlet minggu 4', 'BM-1218', 342600000],
  ['sewa', '27 Des', 'Sewa outlet Desember', 'BK-1221', -65000000],
  ['mentega', '29 Des', 'Bayar CV Lemak Nabati, faktur LN-310', 'BK-1223', -98300000],
  ['setor5', '31 Des', 'Setoran penjualan outlet', 'Memo', 300000000],
], '1 Des');
const bank = mutasi(742400000, [
  ['setor1', '3 Des', 'Setoran tunai outlet', 'STR 0312', 286500000],
  ['terigu1', '5 Des', 'Transfer PT Terigu Makmur', 'TRF TM-1187', -142800000],
  ['listrik', '8 Des', 'Pembayaran listrik dan air', 'AUTODEBIT', -36200000],
  ['setor2', '10 Des', 'Setoran tunai outlet', 'STR 1012', 301200000],
  ['telur', '12 Des', 'Transfer CV Telur Segar', 'TRF TS-0452', -64500000],
  ['cicilan', '15 Des', 'Angsuran kredit', 'AUTODEBIT', -45000000],
  ['setor3', '17 Des', 'Setoran tunai outlet', 'STR 1712', 318900000],
  ['terigu2', '19 Des', 'Transfer PT Terigu Makmur', 'TRF TM-1187', -142800000],
  ['gaji', '22 Des', 'Pembayaran gaji massal', 'PAYROLL', -232000000],
  ['setor4', '24 Des', 'Setoran tunai outlet', 'STR 2412', 342600000],
  ['sewa', '27 Des', 'Transfer sewa outlet', 'TRF', -65000000],
  ['mentega', '29 Des', 'Transfer CV Lemak Nabati', 'TRF LN-310', -98300000],
], '1 Des');

export default {
  id: 'roti', nomor: 1, tingkat: 'intern',
  klien: 'PT Roti Awan Pagi', judul: 'Roti yang Mengembang Terlalu Cepat', jenis: 'Audit laporan keuangan',
  ringkas: 'Jaringan toko roti mengajukan kredit bank untuk membuka lima outlet baru. Bank meminta laporan keuangan yang sudah diaudit.',
  tujuan: 'Bank akan memakai laporan ini untuk memutuskan kredit Rp5 miliar. Tim perlu memastikan angkanya wajar.',
  suasana: 'hujan',

  dokumen: [
    { id: 'tugas', nama: 'Surat Tugas', kelompok: 'Penugasan', rupa: 'surat', hanyaBaca: true,
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Surat Tugas', sub: 'Ditujukan kepada Adit, Audit Intern' },
      blok: [
        meta(['klien', 'Klien', 'PT Roti Awan Pagi'], ['jenis', 'Penugasan', 'Audit laporan keuangan tahun 2025'], ['guna', 'Dipakai untuk', 'Pengajuan kredit Rp5 miliar ke Bank Cakrawala']),
        butir('Arahan dari Bimo, Senior Auditor',
          ['a', 'Bandingkan angka 2025 dengan 2024. Setiap lonjakan harus ada penjelasannya di CALK.'],
          ['b', 'Cocokkan buku besar bank dengan rekening koran, baris demi baris.'],
          ['c', 'Satu anomali bisa muncul di beberapa dokumen. Kumpulkan baris yang menunjukkan masalah yang sama sebagai bukti untuk satu anomali.'],
          ['d', 'Ada 3 anomali di dokumen ini. Tandai semuanya sebelum laporan diserahkan.']),
      ] },
    { id: 'neraca', nama: 'Neraca', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Roti Awan Pagi', judul: 'Laporan Posisi Keuangan (Neraca)', sub: '31 Desember 2025 dan 2024, dalam jutaan rupiah' },
      blok: [tabel(['', '2025', '2024'], 'kaa', [
        kepala('Aset lancar'), baris('kas', 'Kas dan bank', ...N.kas), baris('piutang', 'Piutang usaha', ...N.piutang), baris('persediaan', 'Persediaan', ...N.persediaan), total('lancar', 'Jumlah aset lancar', ...lancar),
        kepala('Aset tidak lancar'), baris('tanah', 'Tanah', ...N.tanah), baris('bangunan', 'Bangunan, neto', ...N.bangunan), baris('peralatan', 'Peralatan dan kendaraan, neto', ...N.peralatan), total('tetap', 'Jumlah aset tidak lancar', ...tetap),
        total('aset', 'JUMLAH ASET', ...aset),
        kepala('Liabilitas'), baris('utangUsaha', 'Utang usaha', ...N.utangUsaha), baris('utangPajak', 'Utang pajak', ...N.utangPajak), baris('utangBank', 'Utang bank', ...N.utangBank), total('liab', 'Jumlah liabilitas', ...liab),
        kepala('Ekuitas'), baris('modal', 'Modal saham', ...N.modal), baris('surplus', 'Surplus revaluasi', ...N.surplus), baris('saldoLaba', 'Saldo laba', ...N.saldoLaba), total('ekuitas', 'Jumlah ekuitas', ...ekuitas),
        total('pasiva', 'JUMLAH LIABILITAS DAN EKUITAS', liab[0] + ekuitas[0], liab[1] + ekuitas[1]),
      ])] },
    { id: 'labarugi', nama: 'Laba Rugi', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Roti Awan Pagi', judul: 'Laporan Laba Rugi', sub: 'Tahun 2025 dan 2024, dalam jutaan rupiah' },
      blok: [tabel(['', '2025', '2024'], 'kaa', [
        baris('jual', 'Penjualan', ...L.jual), baris('hpp', 'Harga pokok penjualan', ...L.hpp.map(n => -n)), total('kotor', 'Laba kotor', ...kotor),
        kepala('Beban usaha'), baris('gaji', 'Gaji karyawan', ...L.gaji.map(n => -n)), baris('sewa', 'Sewa outlet', ...L.sewa.map(n => -n)), baris('listrik', 'Listrik dan air', ...L.listrik.map(n => -n)), baris('susut', 'Penyusutan', ...L.susut.map(n => -n)), baris('pasar', 'Pemasaran', ...L.pasar.map(n => -n)), baris('lain', 'Beban lain', ...L.lain.map(n => -n)),
        total('usaha', 'Laba usaha', ...usaha), baris('bunga', 'Beban bunga', ...L.bunga.map(n => -n)), total('sebelum', 'Laba sebelum pajak', ...sebelumPajak), baris('pajak', 'Pajak penghasilan', ...L.pajak.map(n => -n)), total('bersih', 'LABA BERSIH', ...bersih),
      ])] },
    { id: 'aruskas', nama: 'Arus Kas', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Roti Awan Pagi', judul: 'Laporan Arus Kas', sub: 'Tahun 2025, dalam jutaan rupiah' },
      blok: [tabel(['', '2025'], 'ka', [
        kepala('Aktivitas operasi'), baris('bersih', 'Laba bersih', bersih[0]), baris('susut', 'Penyusutan', L.susut[0]), baris('piutang', 'Kenaikan piutang usaha', -naik('piutang')), baris('persediaan', 'Kenaikan persediaan', -naik('persediaan')), baris('utang', 'Kenaikan utang usaha', naik('utangUsaha')), baris('pajak', 'Kenaikan utang pajak', naik('utangPajak')), total('operasi', 'Kas dari operasi', arusOperasi),
        kepala('Aktivitas investasi'), baris('alat', 'Pembelian peralatan dan kendaraan', -BELI_ALAT),
        kepala('Aktivitas pendanaan'), baris('pinjam', 'Penerimaan utang bank, neto', PINJAM), baris('dividen', 'Pembayaran dividen', -DIVIDEN),
        total('naik', 'Kenaikan kas dan bank', arusBersih), baris('awal', 'Kas dan bank awal tahun', N.kas[1]), total('akhir', 'KAS DAN BANK AKHIR TAHUN', N.kas[1] + arusBersih),
      ])] },
    { id: 'calk', nama: 'CALK', kelompok: 'Laporan keuangan', rupa: 'catatan',
      kop: { atas: 'PT Roti Awan Pagi', judul: 'Catatan atas Laporan Keuangan', sub: '31 Desember 2025, dalam jutaan rupiah kecuali disebutkan lain' },
      blok: [
        butir('1. Umum', ['umum', 'Perusahaan memproduksi dan menjual roti melalui 9 outlet. Dua outlet terbaru dibuka pada Maret 2025.']),
        butir('2. Kebijakan akuntansi', ['kebijakan', 'Aset tetap dicatat sebesar biaya perolehan dikurangi akumulasi penyusutan. Tanah dicatat sebesar biaya perolehan dan tidak disusutkan.']),
        butir('3. Kas dan bank', ['kas', 'Terdiri dari kas kecil 15 dan rekening Bank Cakrawala 1.465.']),
        butir('4. Piutang usaha', ['piutang', 'Berasal dari hotel dan kafe yang memesan roti setiap hari. Seluruhnya dilunasi pada Januari 2026.']),
        butir('5. Aset tetap', ['tanah', 'Selama 2025 tidak ada pembelian, penjualan, maupun penilaian kembali atas tanah.'], ['alat', 'Penambahan peralatan dan kendaraan sebesar 900 berupa dua oven, satu mesin adonan, dan satu mobil antar untuk outlet baru.']),
        butir('6. Utang bank', ['utang', 'Fasilitas baru 800 dicairkan pada Februari 2025 untuk outlet baru. Pokok yang dibayar selama tahun berjalan 400. Bunga 9% setahun.']),
        butir('7. Penjualan', ['jual', 'Penjualan naik 40% karena dua outlet baru beroperasi sejak Maret dan pesanan hotel bertambah. Beban sewa dan gaji naik karena alasan yang sama.']),
        butir('8. Dividen', ['dividen', 'Rapat pemegang saham 12 Mei 2025 menyetujui dividen 390, dibayar pada bulan yang sama.']),
      ] },
    { id: 'bukubank', nama: 'Buku Besar Bank', kelompok: 'Pembukuan klien', rupa: 'buku',
      kop: { atas: 'PT Roti Awan Pagi', judul: 'Buku Besar, Akun Bank Cakrawala', sub: 'Desember 2025, dalam rupiah' },
      blok: [tabel(KOLOM_BUKU, RATA_MUTASI, buku.baris)] },
    { id: 'aset', nama: 'Daftar Aset Tetap', kelompok: 'Pembukuan klien', rupa: 'buku',
      kop: { atas: 'PT Roti Awan Pagi', judul: 'Daftar Aset Tetap', sub: '31 Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Aset', 'Tahun beli', 'Harga beli', 'Akumulasi susut', 'Nilai buku'], 'ktaaa', [
        baris('tanah', 'Tanah pabrik, 400 m²', '2018', 500, 0, 500),
        baris('bangunan', 'Bangunan pabrik dan gudang', '2018', 4050, -1200, 2850),
        baris('lama', 'Peralatan dan kendaraan lama', '2018 sampai 2024', 2480, -1360, 1120),
        baris('oven', 'Oven deck, 2 unit', '2025', 420, -28, 392),
        baris('mixer', 'Mesin adonan', '2025', 180, -12, 168),
        baris('mobil', 'Mobil antar', '2025', 300, -20, 280),
        total('jumlah', 'Jumlah', '', 7930, -2620, 5310),
      ])] },
    { id: 'bank', nama: 'Rekening Koran', kelompok: 'Bukti dari luar', rupa: 'bank',
      kop: { atas: 'Bank Cakrawala', judul: 'Rekening Koran', sub: 'PT Roti Awan Pagi, Desember 2025, dalam rupiah' },
      blok: [tabel(KOLOM_BANK, RATA_MUTASI, bank.baris)] },
  ],

  anomali: [
    { id: 'tanah', clue: 'Harta perusahaan jarang melonjak begitu saja. Kalau tidak ada yang membeli apa pun, dari mana angkanya?',
      judul: 'Nilai tanah naik 3.000% tanpa dasar',
      terima: ['neraca.tanah', 'neraca.surplus', 'calk.tanah', 'calk.kebijakan', 'aset.tanah'],
      penjelasan: 'Tanah melonjak dari Rp500 juta menjadi Rp15,5 miliar dalam setahun. CALK menyatakan tidak ada pembelian maupun penilaian kembali, dan daftar aset tetap masih mencatat Rp500 juta. Kenaikan itu membuat perusahaan terlihat jauh lebih kaya di mata bank.',
      istilah: 'Prosedur analitis, yaitu mencari perubahan yang tidak wajar antar tahun. Aturan nilainya ada di PSAK 216 tentang Aset Tetap.',
      arah: 'Bandingkan aset tidak lancar tahun 2025 dengan 2024, lalu cari penjelasannya di CALK.' },
    { id: 'setoran', clue: 'Bank tidak pernah lupa mencatat uang yang benar-benar masuk. Catatan klien belum tentu sejujur itu.',
      judul: 'Setoran Rp300 juta tidak pernah masuk bank',
      terima: ['bukubank.setor5', 'bukubank.akhir', 'bank.akhir', 'neraca.kas', 'calk.kas'],
      penjelasan: 'Buku besar mencatat setoran Rp300.000.000 pada 31 Desember dengan bukti berupa memo, bukan slip setoran. Rekening koran tidak memuatnya, sehingga saldo buku Rp1.465.000.000 berbeda dengan saldo bank Rp1.165.000.000.',
      istilah: 'Rekonsiliasi bank, yaitu mencocokkan saldo buku dengan saldo bank.',
      arah: 'Saldo akhir buku besar bank dan rekening koran seharusnya sama.' },
    { id: 'ganda', clue: 'Pemasok senang kalau dibayar tepat waktu. Lebih senang lagi kalau dibayar lebih dari sekali.',
      judul: 'Satu faktur dibayar dua kali',
      terima: ['bukubank.terigu1', 'bukubank.terigu2', 'bank.terigu1', 'bank.terigu2'],
      penjelasan: 'Faktur TM-1187 dari PT Terigu Makmur sebesar Rp142.800.000 dibayar pada 5 Desember dan dibayar lagi pada 19 Desember. Buku dan bank sama-sama mencatatnya, jadi mencocokkan saldo saja tidak cukup untuk menemukannya.',
      istilah: 'Pembayaran ganda. Penyebabnya biasanya faktur yang tidak diberi cap lunas.',
      arah: 'Perhatikan nomor faktur di setiap pembayaran, bukan hanya nilainya.' },
  ],
  netral: ['neraca.tetap', 'neraca.aset', 'neraca.lancar', 'neraca.ekuitas', 'neraca.pasiva', 'aruskas.akhir', 'aset.jumlah'],
  wajar: {
    'labarugi.jual': 'Penjualan naik 40%, tetapi CALK nomor 7 menjelaskannya: dua outlet baru beroperasi sejak Maret.',
    'calk.jual': 'Alasan kenaikannya masuk akal dan sejalan dengan bertambahnya outlet.',
    'labarugi.sewa': 'Beban sewa naik karena ada dua outlet baru.',
    'labarugi.gaji': 'Beban gaji naik karena ada dua outlet baru.',
    'neraca.peralatan': 'Kenaikannya cocok dengan pembelian Rp900 juta di daftar aset tetap dan arus kas.',
    'neraca.utangBank': 'Kenaikan Rp400 juta cocok dengan fasilitas baru di CALK nomor 6.',
    'bukubank.sewa': 'Sewa Desember dibayar di bulan Desember dan muncul juga di rekening koran.',
  },

  adegan: {
    pembuka: [
      { latar: 'kantor', opsi: { waktu: 'malam', hujan: true }, lokasi: 'KAP Hantu Biru dan Rekan, pukul 19.40',
        tokoh: { bimo: { di: 'depan' }, adit: { di: 'meja', gerak: 'ketik' } },
        langkah: [
          { k: 'lebar', siapa: 'bimo', teks: 'Masih di sini, Dit? Bagus. Saya butuh bantuan untuk klien baru kita, PT Roti Awan Pagi.', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Toko roti yang antreannya selalu panjang itu, Kak?', gerak: 'diam', wajah: 'senyum' },
          { k: 'dekat:bimo', siapa: 'bimo', teks: 'Itu dia. Mereka mau membuka lima outlet baru, dan modalnya dari kredit bank lima miliar.', gerak: 'jelaskan' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Dan banknya minta laporan keuangan yang sudah diaudit dulu.', gerak: 'pikir' },
          { k: 'lebar', siapa: 'bimo', teks: 'Tepat. Besok pagi kita temui direkturnya di outlet pusat. Pulanglah, sebelum hujannya makin deras.', gerak: 'tunjuk', wajah: 'senyum', bunyi: 'petir' },
        ] },
      { latar: 'toko', opsi: { jenis: 'roti', papan: 'ROTI AWAN PAGI', waktu: 'siang' }, lokasi: 'Outlet pusat PT Roti Awan Pagi, keesokan paginya',
        tokoh: { lestari: { di: 'kasir' }, bimo: { di: 'pelanggan' }, adit: { di: 'kiri' } },
        langkah: [
          { k: 'lebar', siapa: 'lestari', teks: 'Selamat datang di Roti Awan Pagi! Maaf ramai, dari subuh antreannya belum putus.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:bimo', siapa: 'bimo', teks: 'Justru pertanda bagus, Bu. Penjualan tahun ini memang naik, ya?', wajah: 'senyum' },
          { k: 'dekat:lestari', siapa: 'lestari', teks: 'Naik empat puluh persen, sejak dua outlet baru buka bulan Maret. Uang masuk terus, saya sendiri sampai kaget!', gerak: 'angkat', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Wah, selamat, Bu. Jadi kredit bank ini untuk lima outlet berikutnya?', wajah: 'senyum' },
          { k: 'dekat:lestari', siapa: 'lestari', teks: 'Iya, mumpung sedang ramai. Laporannya disusun staf keuangan saya. Katanya, dengan laporan seperti itu bank pasti setuju.', gerak: 'jelaskan' },
          { k: 'dekat:bimo', siapa: 'bimo', teks: 'Pasti setuju? Kalau begitu, boleh kami lihat dokumennya, Bu?', gerak: 'pikir', wajah: 'heran' },
          { k: 'dekat:lestari', siapa: 'lestari', teks: 'Silakan, semuanya ada di ruang belakang. Terus terang, saya lebih paham adonan daripada angka.', wajah: 'cemas' },
          { k: 'lebar', siapa: 'bimo', teks: 'Dit, auditin Dit. Saya sudah membaca sekilas, dan ada tiga hal yang tidak masuk akal. Temukan semuanya.', gerak: 'tunjuk' },
        ] },
    ],
    sukses: [
      { latar: 'rapat', opsi: { layar: 'naik', papan: 'BANK CAKRAWALA', angka: '+40,0%' }, lokasi: 'Bank Cakrawala, dua minggu kemudian',
        tokoh: { hendra: { di: 'ujung' }, lestari: { di: 'kiri1' }, bimo: { di: 'kanan1' }, adit: { di: 'kanan2' } },
        langkah: [
          { k: 'lebar', siapa: 'hendra', teks: 'Laporan hasil koreksi sudah kami terima. Nilai tanahnya kembali wajar dan kasnya cocok.', gerak: 'jelaskan' },
          { k: 'dekat:lestari', siapa: 'lestari', teks: 'Saya malu, tetapi lega. Pembayaran ganda itu juga sudah dikembalikan pemasok.', wajah: 'senyum' },
          { k: 'dekat:hendra', siapa: 'hendra', teks: 'Justru karena laporannya jujur, kreditnya kami setujui.', gerak: 'jabat', wajah: 'senyum', bunyi: 'tepuk' },
        ] },
      { latar: 'toko', opsi: { jenis: 'roti', papan: 'ROTI AWAN PAGI', waktu: 'siang', pesta: true }, lokasi: 'Pembukaan outlet kesepuluh',
        tokoh: { lestari: { di: 'pelanggan', gerak: 'angkat', wajah: 'senyum' }, adit: { di: 'kiri', gerak: 'tepuk', wajah: 'senyum' }, bimo: { di: 'kanan', gerak: 'tepuk', wajah: 'senyum' } },
        langkah: [
          { k: 'lebar', siapa: 'lestari', teks: 'Outlet kesepuluh resmi dibuka! Roti pertama untuk Mas Adit dan timnya.', gerak: 'angkat', wajah: 'senyum', bunyi: 'tepuk' },
        ] },
    ],
    gagal: [
      { latar: 'rapat', opsi: { layar: 'turun', papan: 'BANK CAKRAWALA', judul: 'NILAI TANAH', angka: '-96,8%' }, lokasi: 'Bank Cakrawala, tiga bulan kemudian',
        tokoh: { hendra: { di: 'ujung' }, lestari: { di: 'kiri1' }, bimo: { di: 'kanan1' }, adit: { di: 'kanan2' } },
        langkah: [
          { k: 'lebar', siapa: 'hendra', teks: 'Kami menilai ulang jaminannya. Tanah itu nilainya lima ratus juta, bukan lima belas miliar.', gerak: 'tunjuk', wajah: 'marah' },
          { k: 'dekat:lestari', siapa: 'lestari', teks: 'Tapi laporannya sudah diaudit!', gerak: 'jelaskan', wajah: 'kaget' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Kesalahan itu ada di depan mata saya, dan saya melewatkannya.', gerak: 'lesu', wajah: 'cemas' },
        ] },
      { latar: 'toko', opsi: { jenis: 'roti', papan: 'ROTI AWAN PAGI', waktu: 'malam', tutup: true, hujan: true }, lokasi: 'Outlet pusat, malam itu',
        tokoh: { lestari: { di: 'pelanggan', gerak: 'lesu', wajah: 'cemas' } },
        langkah: [
          { k: 'lebar', siapa: 'lestari', teks: 'Kreditnya ditarik. Lima outlet itu tidak akan pernah buka.', gerak: 'lesu', wajah: 'cemas', bunyi: 'petir' },
        ] },
    ],
  },
  akhir: {
    sukses: { judul: 'Kredit disetujui, outlet kesepuluh dibuka', isi: 'Nilai tanah, saldo bank, dan pembayaran ganda dikoreksi sebelum laporan terbit. Bank Cakrawala menyetujui kredit karena laporannya bisa dipercaya.' },
    gagal: { judul: 'Bank menarik kreditnya', isi: 'Laporan terbit dengan angka yang keliru. Tiga bulan kemudian bank menilai ulang jaminan, menemukan selisihnya, dan menarik kredit PT Roti Awan Pagi.' },
  },
};
