/*
  Stage 4, Junior Auditor: PT Kilat Elektro Raya.
  Audit untuk penawaran saham perdana. Jumlah anomali tidak diberitahukan, dan
  hampir semuanya baru terlihat setelah dua dokumen dibandingkan.
*/
import { baris, kepala, total, tabel, butir, meta, akunT, mutasi, jumlah, KOLOM_BANK, RATA_MUTASI } from './bantu.js';

const N = {
  kas: [18420, 12650], piutang: [46300, 28900], persediaan: [52800, 38400], muka: [1850, 1600], tetap: [41200, 36700],
  utangUsaha: [31600, 25200], utangPajak: [3150, 2100], akrual: [2480, 2050], bankPendek: [20000, 15000], bankPanjang: [18000, 12000],
  modal: [30000, 30000], saldoLaba: [55340, 31900],
};
const j = (...k) => [0, 1].map(i => jumlah(...k.map(x => N[x][i])));
const lancar = j('kas', 'piutang', 'persediaan', 'muka');
const aset = [0, 1].map(i => lancar[i] + N.tetap[i]);
const liab = j('utangUsaha', 'utangPajak', 'akrual', 'bankPendek', 'bankPanjang');
const ekuitas = j('modal', 'saldoLaba');

const L = {
  jual: [286400, 214500], hpp: [218900, 165200], bJual: [14200, 11300], bUmum: [13200, 10900], susut: [4300, 3800],
  untung: [380, 0], bunga: [3180, 2300], pajak: [7260, 4620],
};
const kotor = [0, 1].map(i => L.jual[i] - L.hpp[i]);
const usaha = [0, 1].map(i => kotor[i] - L.bJual[i] - L.bUmum[i] - L.susut[i]);
const sebelumPajak = [0, 1].map(i => usaha[i] + L.untung[i] - L.bunga[i]);
const bersih = [0, 1].map(i => sebelumPajak[i] - L.pajak[i]);
const DIVIDEN = 2300, BELI = 9120, JUAL_MOBIL = 700;
const naik = (k) => N[k][0] - N[k][1];
const operasi = bersih[0] + L.susut[0] - L.untung[0] - naik('piutang') - naik('persediaan') - naik('muka') + naik('utangUsaha') + naik('utangPajak') + naik('akrual');
const investasi = -BELI + JUAL_MOBIL;
const pendanaan = naik('bankPendek') + naik('bankPanjang') - DIVIDEN;

// Umur piutang: [id, nama, belum jatuh tempo, 1 sampai 30, 31 sampai 90, di atas 90]
const umur = [
  ['graha', 'PT Graha Megah Retail', 14600, 0, 0, 0],
  ['citra', 'PT Citra Rumah Cerdas', 0, 9800, 0, 0],
  ['terang', 'CV Toko Terang', 5000, 2150, 0, 0],
  ['mitra', 'PT Mitra Layar Kaca', 5200, 0, 0, 0],
  ['listrik', 'UD Listrik Jaya Abadi', 3950, 0, 1000, 0],
  ['lain', 'Pelanggan lain, 23 toko', 4200, 500, 0, 200],
];
const kolomUmur = (i) => jumlah(...umur.map(u => u[i]));
const CADANGAN = 300;

// Stok: [id, nama, unit di kartu, unit saat opname, harga pokok per unit, catatan opname]
const stok = [
  ['tv', 'TV LED 55 inci', 2150, 2950, 6, '800 unit sudah difakturkan, masih menunggu dikirim'],
  ['ac', 'AC Split 1 PK', 1250, 850, 3.2, ''],
  ['kulkas', 'Kulkas 2 Pintu', 1500, 1500, 4.4, ''],
  ['cuci', 'Mesin Cuci 8 kg', 2000, 2000, 4.7, ''],
  ['laptop', 'Laptop 14 inci', 1600, 1585, 7.5, '15 unit dipinjam untuk pameran, berita acara BA-07 terlampir'],
  ['dapur', 'Peralatan dapur kecil', 19750, 19750, 0.4, ''],
];
const unit = (n) => n.toLocaleString('id-ID');

const register = [
  ['f2218', 'F-12-2218', '10 Des 2025', 'CV Toko Terang', 'Rice cooker dan blender', 5000, 'SJ-1204'],
  ['f2226', 'F-12-2226', '13 Des 2025', 'Penjualan showroom, tunai', 'Aneka barang', 1870, 'SJ-1207'],
  ['f2240', 'F-12-2240', '18 Des 2025', 'UD Listrik Jaya Abadi', 'Mesin cuci, 640 unit', 3950, 'SJ-1212'],
  ['f2252', 'F-12-2252', '20 Des 2025', 'Penjualan showroom, tunai', 'Aneka barang', 2240, 'SJ-1215'],
  ['f2263', 'F-12-2263', '22 Des 2025', 'Pelanggan lain, 9 toko', 'Aneka barang', 4200, 'SJ-1219'],
  ['f2278', 'F-12-2278', '27 Des 2025', 'Penjualan showroom, tunai', 'Aneka barang', 2610, 'SJ-1223'],
  ['f2291', 'F-12-2291', '30 Des 2025', 'PT Graha Megah Retail', 'TV LED 55 inci, 800 unit', 6400, 'SJ-1231'],
  ['f2292', 'F-12-2292', '30 Des 2025', 'Penjualan showroom, tunai', 'Aneka barang', 1480, 'SJ-1230'],
];

const bankJanuari = mutasi(18370, [
  ['terang1', '5 Jan', 'Transfer masuk CV Toko Terang', 'F-11-2150', 2150],
  ['gaji', '7 Jan', 'Pembayaran gaji Desember', 'PAYROLL', -1420],
  ['listrik', '9 Jan', 'Transfer masuk UD Listrik Jaya Abadi', 'F-10-1988', 1000],
  ['citra', '12 Jan', 'Transfer masuk PT Citra Rumah Cerdas', 'F-11-2117', 9800],
  ['terang2', '14 Jan', 'Transfer masuk CV Toko Terang', 'F-12-2218', 5000],
  ['pajak', '15 Jan', 'Setoran pajak ke kas negara', 'NTPN', -3150],
  ['pemasok', '20 Jan', 'Pembayaran pemasok elektronik', 'TRF', -14600],
  ['graha', '9 Jan', 'Transfer masuk PT Graha Megah Retail', 'F-11-2054', 8200],
].sort((a, b) => parseInt(a[1], 10) - parseInt(b[1], 10)), '1 Jan');

export default {
  id: 'elektro', nomor: 4, tingkat: 'junior',
  klien: 'PT Kilat Elektro Raya', judul: 'Menjelang Lonceng Bursa', jenis: 'Audit untuk penawaran saham perdana (IPO)',
  ringkas: 'Distributor elektronik akan melantai di bursa bulan depan. Penjualannya naik 33% dan semua orang terburu-buru.',
  tujuan: 'Calon investor akan membeli saham berdasarkan laporan ini. Tim perlu memastikan pendapatan, piutang, dan kewajibannya disajikan apa adanya.',
  suasana: 'kantor',

  dokumen: [
    { id: 'tugas', nama: 'Surat Tugas', kelompok: 'Penugasan', rupa: 'surat',
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Surat Tugas', sub: 'Ditujukan kepada Junior Auditor' },
      blok: [
        meta(['klien', 'Klien', 'PT Kilat Elektro Raya'], ['jenis', 'Penugasan', 'Audit laporan keuangan tahun 2025 untuk IPO'], ['batas', 'Tenggat', 'Laporan ditandatangani Jumat ini']),
        butir('Arahan dari Ratna, Audit Manager',
          ['a', 'Uji pisah batas: penjualan akhir Desember harus benar-benar terjadi di bulan Desember.'],
          ['b', 'Bandingkan kartu stok dengan hasil hitung fisik di gudang.'],
          ['c', 'Baca notulen rapat. Keputusan direksi sering tidak sampai ke laporan keuangan.'],
          ['d', 'Jumlah temuan tidak ditentukan. Hal yang janggal belum tentu salah, jadi cari penjelasannya dulu sebelum menandai.']),
      ] },
    { id: 'neraca', nama: 'Neraca', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Kilat Elektro Raya', judul: 'Laporan Posisi Keuangan (Neraca)', sub: '31 Desember 2025 dan 2024, dalam jutaan rupiah' },
      blok: [tabel(['', '2025', '2024'], 'kaa', [
        kepala('Aset'), baris('kas', 'Kas dan setara kas', ...N.kas), baris('piutang', 'Piutang usaha, neto', ...N.piutang), baris('persediaan', 'Persediaan', ...N.persediaan), baris('muka', 'Biaya dibayar di muka', ...N.muka), total('lancar', 'Jumlah aset lancar', ...lancar), baris('tetap', 'Aset tetap, neto', ...N.tetap), total('aset', 'JUMLAH ASET', ...aset),
        kepala('Liabilitas'), baris('utangUsaha', 'Utang usaha', ...N.utangUsaha), baris('utangPajak', 'Utang pajak', ...N.utangPajak), baris('akrual', 'Beban akrual', ...N.akrual), baris('bankPendek', 'Utang bank jangka pendek', ...N.bankPendek), baris('bankPanjang', 'Utang bank jangka panjang', ...N.bankPanjang), total('liab', 'Jumlah liabilitas', ...liab),
        kepala('Ekuitas'), baris('modal', 'Modal saham', ...N.modal), baris('saldoLaba', 'Saldo laba', ...N.saldoLaba), total('ekuitas', 'Jumlah ekuitas', ...ekuitas),
        total('pasiva', 'JUMLAH LIABILITAS DAN EKUITAS', liab[0] + ekuitas[0], liab[1] + ekuitas[1]),
      ])] },
    { id: 'labarugi', nama: 'Laba Rugi', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Kilat Elektro Raya', judul: 'Laporan Laba Rugi', sub: 'Tahun 2025 dan 2024, dalam jutaan rupiah' },
      blok: [tabel(['', '2025', '2024'], 'kaa', [
        baris('jual', 'Penjualan neto', ...L.jual), baris('hpp', 'Harga pokok penjualan', ...L.hpp.map(n => -n)), total('kotor', 'Laba kotor', ...kotor),
        baris('bJual', 'Beban penjualan', ...L.bJual.map(n => -n)), baris('bUmum', 'Beban umum dan administrasi', ...L.bUmum.map(n => -n)), baris('susut', 'Penyusutan', ...L.susut.map(n => -n)), total('usaha', 'Laba usaha', ...usaha),
        baris('untung', 'Keuntungan penjualan aset tetap', ...L.untung), baris('bunga', 'Beban bunga', ...L.bunga.map(n => -n)), total('sebelum', 'Laba sebelum pajak', ...sebelumPajak), baris('pajak', 'Pajak penghasilan', ...L.pajak.map(n => -n)), total('bersih', 'LABA BERSIH', ...bersih),
      ])] },
    { id: 'aruskas', nama: 'Arus Kas', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Kilat Elektro Raya', judul: 'Laporan Arus Kas', sub: 'Tahun 2025, dalam jutaan rupiah' },
      blok: [tabel(['', '2025'], 'ka', [
        kepala('Aktivitas operasi'), baris('bersih', 'Laba bersih', bersih[0]), baris('susut', 'Penyusutan', L.susut[0]), baris('untung', 'Keuntungan penjualan aset tetap', -L.untung[0]), baris('piutang', 'Kenaikan piutang usaha', -naik('piutang')), baris('persediaan', 'Kenaikan persediaan', -naik('persediaan')), baris('muka', 'Kenaikan biaya dibayar di muka', -naik('muka')), baris('utang', 'Kenaikan utang usaha', naik('utangUsaha')), baris('pajak', 'Kenaikan utang pajak', naik('utangPajak')), baris('akrual', 'Kenaikan beban akrual', naik('akrual')), total('operasi', 'Kas dari operasi', operasi),
        kepala('Aktivitas investasi'), baris('beli', 'Pembelian aset tetap', -BELI), baris('jualaset', 'Hasil penjualan kendaraan', JUAL_MOBIL), total('investasi', 'Kas untuk investasi', investasi),
        kepala('Aktivitas pendanaan'), baris('pendek', 'Tambahan utang bank jangka pendek', naik('bankPendek')), baris('panjang', 'Tambahan utang bank jangka panjang', naik('bankPanjang')), baris('dividen', 'Pembayaran dividen', -DIVIDEN), total('pendanaan', 'Kas dari pendanaan', pendanaan),
        total('naik', 'Kenaikan kas', operasi + investasi + pendanaan), baris('awal', 'Kas awal tahun', N.kas[1]), total('akhir', 'KAS AKHIR TAHUN', N.kas[1] + operasi + investasi + pendanaan),
      ])] },
    { id: 'calk', nama: 'CALK', kelompok: 'Laporan keuangan', rupa: 'catatan',
      kop: { atas: 'PT Kilat Elektro Raya', judul: 'Catatan atas Laporan Keuangan', sub: '31 Desember 2025, dalam jutaan rupiah kecuali disebutkan lain' },
      blok: [
        butir('1. Umum', ['umum', 'Perusahaan menyalurkan barang elektronik rumah tangga dan berencana mencatatkan sahamnya di bursa pada Februari 2026.']),
        butir('2. Pengakuan pendapatan', ['pendapatan', 'Pendapatan diakui saat barang diterima pelanggan, dibuktikan dengan surat jalan yang ditandatangani penerima.']),
        butir('3. Kas dan setara kas', ['kas', 'Terdiri dari kas kecil 50 dan rekening Bank Cakrawala 18.370.']),
        butir('4. Piutang usaha', ['piutang', 'Piutang bruto 46.600 dikurangi cadangan kerugian 300. Piutang yang menunggak lebih dari 90 hari sudah dicadangkan seluruhnya.']),
        butir('5. Persediaan', ['persediaan', 'Dicatat sebesar yang lebih rendah antara biaya perolehan dan nilai realisasi neto. Jumlahnya didasarkan pada kartu stok.']),
        butir('6. Aset tetap', ['tetap', 'Penambahan selama 2025 sebesar 9.120. Satu truk lama dengan nilai buku 320 dijual seharga 700.']),
        butir('7. Utang bank', ['utang', 'Tambahan pinjaman 11.000 dipakai untuk modal kerja dan rak gudang otomatis, dengan jaminan bangunan gudang. Bunga rata-rata 9,8% setahun.']),
        butir('8. Penjualan', ['jual', 'Penjualan naik 33% setelah perusahaan ditunjuk sebagai distributor tunggal dua merek baru sejak April 2025.']),
        butir('9. Transaksi pihak berelasi', ['relasi', 'Perusahaan menyewa showroom dari PT Kilat Properti, yang dimiliki Direktur Utama, sebesar 600 setahun. Penilai independen menyatakan sewanya sesuai harga pasar.']),
        butir('10. Komitmen dan kontinjensi', ['kontinjensi', 'Pada tanggal pelaporan, perusahaan tidak memiliki penjaminan, perkara hukum, maupun liabilitas kontinjensi lainnya.']),
        butir('11. Dividen', ['dividen', 'Rapat pemegang saham 22 Mei 2025 menyetujui dividen 2.300.']),
      ] },
    { id: 'penjualan', nama: 'Register Penjualan', kelompok: 'Sistem dan pembukuan klien', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Register Penjualan Desember 2025', sub: 'Modul Penjualan, nilai dalam jutaan rupiah' },
      blok: [tabel(['Faktur', 'Tanggal faktur', 'Pelanggan', 'Barang', 'Nilai', 'Surat jalan'], 'kkkkak', [
        ...register.map(r => baris(...r)), total('jumlah', 'Jumlah', '', '', '', jumlah(...register.map(r => r[5])), ''),
      ])] },
    { id: 'suratjalan', nama: 'Daftar Surat Jalan', kelompok: 'Sistem dan pembukuan klien', rupa: 'buku',
      kop: { atas: 'Gudang PT Kilat Elektro Raya', judul: 'Daftar Surat Jalan', sub: '10 Desember 2025 sampai 8 Januari 2026' },
      blok: [tabel(['Nomor', 'Faktur', 'Keluar gudang', 'Diterima pelanggan', 'Penerima'], 'kkkkk', [
        baris('sj1204', 'SJ-1204', 'F-12-2218', '10 Des 2025', '11 Des 2025', 'Toko Terang, Yanto'),
        baris('sj1207', 'SJ-1207', 'F-12-2226', '13 Des 2025', '13 Des 2025', 'Showroom'),
        baris('sj1212', 'SJ-1212', 'F-12-2240', '18 Des 2025', '19 Des 2025', 'Listrik Jaya Abadi, Rudi'),
        baris('sj1215', 'SJ-1215', 'F-12-2252', '20 Des 2025', '20 Des 2025', 'Showroom'),
        baris('sj1219', 'SJ-1219', 'F-12-2263', '22 Des 2025', '24 Des 2025', '9 toko, tanda terima lengkap'),
        baris('sj1223', 'SJ-1223', 'F-12-2278', '27 Des 2025', '27 Des 2025', 'Showroom'),
        baris('sj1230', 'SJ-1230', 'F-12-2292', '30 Des 2025', '30 Des 2025', 'Showroom'),
        baris('sj1231', 'SJ-1231', 'F-12-2291', '6 Jan 2026', '7 Jan 2026', 'Graha Megah Retail, Dimas'),
        baris('sj1232', 'SJ-1232', 'F-01-0004', '7 Jan 2026', '8 Jan 2026', 'Citra Rumah Cerdas, Wati'),
      ])] },
    { id: 'umur', nama: 'Umur Piutang', kelompok: 'Sistem dan pembukuan klien', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Daftar Umur Piutang', sub: '31 Desember 2025, dalam jutaan rupiah' },
      blok: [
        tabel(['Pelanggan', 'Belum jatuh tempo', '1 sampai 30 hari', '31 sampai 90 hari', 'Di atas 90 hari', 'Jumlah'], 'kaaaaa', [
          ...umur.map(([id, nama, ...n]) => baris(id, nama, ...n, jumlah(...n))),
          total('bruto', 'Jumlah bruto', kolomUmur(2), kolomUmur(3), kolomUmur(4), kolomUmur(5), jumlah(...[2, 3, 4, 5].map(kolomUmur))),
          baris('cadangan', 'Cadangan kerugian', '', '', '', '', -CADANGAN),
          total('neto', 'Jumlah neto', '', '', '', '', jumlah(...[2, 3, 4, 5].map(kolomUmur)) - CADANGAN),
        ]),
        butir('Keterangan', ['termin', 'Termin pembayaran PT Graha Megah Retail 60 hari. Termin pelanggan lain 30 hari.']),
      ] },
    { id: 'bukupiutang', nama: 'Buku Piutang', kelompok: 'Sistem dan pembukuan klien', rupa: 'buku',
      kop: { atas: 'PT Kilat Elektro Raya', judul: 'Buku Besar Pembantu Piutang', sub: '1 Oktober sampai 31 Desember 2025, dalam jutaan rupiah' },
      blok: [
        akunT('PT Graha Megah Retail', [['grahaAwal', '1 Okt', 'Saldo awal, faktur F-09-1822', 7900], ['graha1', '12 Nov', 'Faktur F-11-2054', 8200], ['graha2', '30 Des', 'Faktur F-12-2291', 6400]], [['grahaBayar', '20 Nov', 'Pelunasan F-09-1822', 7900]]),
        akunT('PT Citra Rumah Cerdas', [['citraAwal', '1 Okt', 'Saldo awal, faktur F-09-1840', 6300], ['citra1', '25 Nov', 'Faktur F-11-2117', 9800]], [['citraBayar', '28 Okt', 'Pelunasan F-09-1840', 6300]]),
        akunT('PT Mitra Layar Kaca', [['mitraAwal', '1 Okt', 'Saldo awal, faktur F-11-0873 tanggal 14 Nov 2024', 5200]], []),
        akunT('UD Listrik Jaya Abadi', [['listrikAwal', '1 Okt', 'Saldo awal, faktur F-09-1861', 3100], ['listrik1', '9 Okt', 'Faktur F-10-1988', 1000], ['listrik2', '18 Des', 'Faktur F-12-2240', 3950]], [['listrikBayar', '15 Okt', 'Pelunasan F-09-1861', 3100]]),
      ] },
    { id: 'kartustok', nama: 'Kartu Stok', kelompok: 'Sistem dan pembukuan klien', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Rekap Kartu Stok', sub: '31 Desember 2025, nilai dalam jutaan rupiah' },
      blok: [tabel(['Barang', 'Unit', 'Harga pokok per unit', 'Nilai'], 'kaaa', [
        ...stok.map(([id, nama, n, , harga]) => baris(id, nama, unit(n), harga.toLocaleString('id-ID', { minimumFractionDigits: 1 }), Math.round(n * harga))),
        total('jumlah', 'Jumlah persediaan', '', '', jumlah(...stok.map(s => Math.round(s[2] * s[4])))),
      ])] },
    { id: 'aset', nama: 'Penambahan Aset Tetap', kelompok: 'Sistem dan pembukuan klien', rupa: 'buku',
      kop: { atas: 'PT Kilat Elektro Raya', judul: 'Daftar Penambahan dan Pelepasan Aset Tetap', sub: 'Tahun 2025, dalam jutaan rupiah' },
      blok: [
        tabel(['Tanggal', 'Uraian', 'Kelompok', 'Dokumen', 'Nilai'], 'kkkka', [
          baris('truk', '11 Mar', 'Truk pengiriman, 2 unit', 'Kendaraan', 'BPKB dan faktur', 1900),
          baris('forklift', '4 Apr', 'Forklift listrik, 2 unit', 'Peralatan', 'Faktur dan garansi', 1120),
          baris('rak', '20 Okt', 'Rak gudang otomatis', 'Peralatan', 'Kontrak dan berita acara', 3150),
          baris('genset', '3 Nov', 'Genset gudang', 'Peralatan', 'Faktur dan garansi', 550),
          baris('kampanye', '15 Des', 'Kampanye akhir tahun, televisi dan media sosial', 'Peralatan', 'Faktur agensi iklan', 2400),
          total('jumlah', '', 'Jumlah penambahan', '', '', 9120),
        ], 'Penambahan'),
        tabel(['Tanggal', 'Uraian', 'Nilai buku', 'Harga jual', 'Keuntungan'], 'kkaaa', [baris('jualtruk', '17 Jun', 'Truk lama tahun 2016', 320, 700, 380)], 'Pelepasan'),
      ] },
    { id: 'notulen', nama: 'Notulen Direksi', kelompok: 'Sistem dan pembukuan klien', rupa: 'surat',
      kop: { atas: 'PT Kilat Elektro Raya', judul: 'Notulen Rapat Direksi', sub: 'Kamis, 18 September 2025' },
      blok: [
        meta(['hadir', 'Hadir', 'Darmawan (Direktur Utama), Siska (Direktur Keuangan), Yoga (Direktur Operasional)']),
        butir('Keputusan rapat',
          ['ipo', 'Pencatatan saham ditargetkan Februari 2026. Seluruh divisi diminta menjaga pertumbuhan penjualan sampai akhir tahun.'],
          ['rak', 'Pembelian rak gudang otomatis Rp3,15 miliar disetujui, dibiayai pinjaman bank jangka panjang.'],
          ['jaminan', 'Perusahaan bersedia menjadi penjamin pinjaman PT Kilat Properti di Bank Lentera sebesar Rp15 miliar. Dokumen ditandatangani hari ini oleh Direktur Utama.'],
          ['iklan', 'Anggaran kampanye iklan akhir tahun Rp2,4 miliar disetujui.'],
          ['pajak', 'Kekurangan pajak bulan Agustus sudah disetor dan tidak ada sanksi yang tersisa.']),
      ] },
    { id: 'opname', nama: 'Hasil Hitung Gudang', kelompok: 'Bukti dari luar', rupa: 'buku',
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Berita Acara Stock Opname', sub: 'Dihitung bersama tim audit, 31 Desember 2025' },
      blok: [tabel(['Barang', 'Unit terhitung', 'Catatan'], 'kak', stok.map(([id, nama, , n, , catatan]) => baris(id, nama, unit(n), catatan || 'Tidak ada catatan')))] },
    { id: 'konfirmasi', nama: 'Konfirmasi Piutang', kelompok: 'Bukti dari luar', rupa: 'surat',
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Rekap Jawaban Konfirmasi Piutang', sub: 'Saldo per 31 Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Pelanggan', 'Menurut klien', 'Menurut pelanggan', 'Jawaban'], 'kaak', [
        baris('graha', 'PT Graha Megah Retail', 14600, 8200, 'Barang faktur F-12-2291 baru kami terima bulan Januari.'),
        baris('citra', 'PT Citra Rumah Cerdas', 9800, 9800, 'Setuju. Akan dibayar 12 Januari.'),
        baris('terang', 'CV Toko Terang', 7150, 7150, 'Setuju.'),
        baris('mitra', 'PT Mitra Layar Kaca', 5200, 'Tidak ada', 'Surat kembali. Alamat sudah kosong.'),
        baris('listrik', 'UD Listrik Jaya Abadi', 4950, 4950, 'Setuju.'),
      ])] },
    { id: 'bank', nama: 'Rekening Koran Januari', kelompok: 'Bukti dari luar', rupa: 'bank',
      kop: { atas: 'Bank Cakrawala', judul: 'Rekening Koran', sub: 'PT Kilat Elektro Raya, Januari 2026, dalam jutaan rupiah' },
      blok: [tabel(KOLOM_BANK, RATA_MUTASI, bankJanuari.baris)] },
  ],

  anomali: [
    { id: 'pisahbatas', judul: 'Penjualan Januari dicatat di bulan Desember',
      terima: ['penjualan.f2291', 'suratjalan.sj1231', 'bukupiutang.graha2', 'konfirmasi.graha', 'opname.tv', 'umur.graha', 'calk.pendapatan'],
      penjelasan: 'Faktur F-12-2291 senilai Rp6,4 miliar tertanggal 30 Desember, tetapi surat jalannya menunjukkan barang baru diterima 7 Januari 2026. Menurut kebijakan perusahaan sendiri, pendapatan baru boleh diakui saat barang diterima. Itu sebabnya 800 unit TV masih terhitung di gudang.',
      istilah: 'Pengujian pisah batas atau cut-off. Dasarnya PSAK 115 tentang Pendapatan dari Kontrak dengan Pelanggan.',
      arah: 'Cocokkan faktur beberapa hari terakhir Desember dengan tanggal barang diterima.' },
    { id: 'piutangmacet', judul: 'Piutang macet disamarkan sebagai piutang lancar',
      terima: ['umur.mitra', 'bukupiutang.mitraAwal', 'konfirmasi.mitra', 'calk.piutang', 'umur.cadangan'],
      penjelasan: 'PT Mitra Layar Kaca berutang Rp5,2 miliar dari faktur 14 November 2024. Umurnya sudah lebih dari 400 hari, tetapi daftar umur piutang menulisnya belum jatuh tempo. Surat konfirmasinya kembali karena alamatnya kosong. Cadangan kerugiannya belum dibuat.',
      istilah: 'Cadangan kerugian piutang, diatur PSAK 109. Mengirim surat ke pelanggan disebut konfirmasi eksternal.',
      arah: 'Bandingkan umur piutang dengan tanggal faktur di buku piutang.' },
    { id: 'stok', judul: '400 unit AC tidak ada di gudang',
      terima: ['kartustok.ac', 'opname.ac'],
      penjelasan: 'Kartu stok mencatat 1.250 unit AC, sedangkan hitungan fisik hanya menemukan 850 unit tanpa penjelasan apa pun. Persediaan lebih tinggi Rp1,28 miliar dari yang sebenarnya ada.',
      istilah: 'Stock opname, yaitu menghitung fisik persediaan lalu membandingkannya dengan catatan.',
      arah: 'Bandingkan jumlah unit di kartu stok dengan hasil hitung gudang, lalu baca catatannya.' },
    { id: 'iklan', judul: 'Biaya iklan dicatat sebagai aset tetap',
      terima: ['aset.kampanye'],
      penjelasan: 'Kampanye iklan Rp2,4 miliar masuk kelompok Peralatan. Iklan yang sudah tayang tidak punya wujud dan tidak bisa dipakai lagi tahun depan, jadi seharusnya langsung menjadi beban penjualan. Akibatnya laba 2025 terlalu tinggi.',
      istilah: 'Kapitalisasi beban. Syarat aset tetap ada di PSAK 216.',
      arah: 'Periksa satu per satu apa saja yang dimasukkan sebagai aset tetap tahun ini.' },
    { id: 'jaminan', judul: 'Penjaminan Rp15 miliar tidak diungkapkan',
      terima: ['notulen.jaminan', 'calk.kontinjensi'],
      penjelasan: 'Notulen 18 September mencatat perusahaan menjamin pinjaman PT Kilat Properti milik Direktur Utama sebesar Rp15 miliar. CALK nomor 10 justru menyatakan tidak ada penjaminan. Kalau PT Kilat Properti gagal bayar, investor yang ikut menanggung.',
      istilah: 'Liabilitas kontinjensi (PSAK 237) dan pengungkapan pihak berelasi (PSAK 224).',
      arah: 'Baca keputusan direksi, lalu cari apakah semuanya muncul di CALK.' },
  ],
  netral: ['calk.persediaan', 'neraca.piutang', 'neraca.persediaan', 'neraca.tetap', 'labarugi.jual', 'labarugi.bJual', 'aset.jumlah', 'kartustok.jumlah', 'penjualan.jumlah', 'umur.bruto', 'umur.neto', 'kartustok.tv', 'notulen.iklan', 'calk.tetap', 'aruskas.beli', 'aruskas.piutang', 'aruskas.persediaan'],
  wajar: {
    'calk.jual': 'Kenaikannya punya sebab yang jelas: penunjukan sebagai distributor tunggal dua merek sejak April.',
    'calk.relasi': 'Transaksi dengan pihak berelasi boleh terjadi. Yang penting diungkapkan dan harganya wajar, dan keduanya sudah dipenuhi.',
    'opname.laptop': 'Selisih 15 unit sudah dijelaskan berita acara BA-07.',
    'kartustok.laptop': 'Selisih 15 unit sudah dijelaskan berita acara BA-07.',
    'umur.citra': 'Menunggak beberapa hari, tetapi sudah dibayar lunas 12 Januari di rekening koran.',
    'konfirmasi.citra': 'Pelanggan setuju dan sudah membayar pada 12 Januari.',
    'labarugi.untung': 'Cocok dengan penjualan truk lama: harga jual 700 dikurangi nilai buku 320.',
    'aset.jualtruk': 'Perhitungannya benar dan uangnya muncul di arus kas.',
    'aset.rak': 'Pembeliannya disetujui direksi serta didukung kontrak dan berita acara.',
    'neraca.bankPendek': 'Tambahan utang bank dijelaskan di CALK nomor 7.',
    'neraca.bankPanjang': 'Tambahan utang bank dijelaskan di CALK nomor 7.',
    'suratjalan.sj1232': 'Fakturnya juga tertanggal Januari 2026, jadi periodenya sudah benar.',
    'notulen.pajak': 'Pajaknya sudah disetor dan tidak ada kewajiban yang tersisa.',
    'bank.pajak': 'Nilainya sama dengan utang pajak di neraca.',
  },
  petunjuk: [
    'Kebijakan pendapatan di CALK nomor 2 menyebut kapan penjualan boleh diakui. Uji dengan Daftar Surat Jalan.',
    'Dokumen yang dibuat pihak luar lebih kuat daripada catatan klien. Baca Konfirmasi Piutang dan Hasil Hitung Gudang.',
    'Tidak semua masalah berupa angka. Bandingkan keputusan di Notulen Direksi dengan CALK.',
  ],

  adegan: {
    pembuka: [
      { latar: 'rapat', opsi: { layar: 'naik', papan: 'KILAT ELEKTRO RAYA', angka: '+33,5%' }, lokasi: 'Kantor pusat PT Kilat Elektro Raya, lantai 12',
        tokoh: { darmawan: { di: 'ujung' }, siska: { di: 'kiri1' }, ratna: { di: 'kanan1' }, anda: { di: 'kanan2' } },
        langkah: [
          { k: 'lebar', siapa: 'darmawan', teks: 'Bulan depan kami melantai di bursa. Penjualan naik tiga puluh tiga persen!', gerak: 'angkat', wajah: 'senyum' },
          { k: 'dekat:siska', siapa: 'siska', teks: 'Investor sudah menunggu. Kami berharap auditnya selesai Jumat ini.', wajah: 'cemas' },
          { k: 'dekat:ratna', siapa: 'ratna', teks: 'Kami bekerja cepat, Pak, tetapi tidak akan melewatkan apa pun.', wajah: 'diam' },
          { k: 'dekat:darmawan', siapa: 'darmawan', teks: 'Tentu, tentu. Tidak ada yang kami sembunyikan.', gerak: 'jelaskan', wajah: 'senyum' },
        ] },
      { latar: 'gudang', opsi: {}, lokasi: 'Gudang utama, 31 Desember 2025',
        tokoh: { ratna: { di: 'kiri' }, anda: { di: 'kanan' } },
        langkah: [
          { k: 'lebar', siapa: 'ratna', teks: 'Hitungan gudangnya sudah kamu catat? Jangan percaya angka di sistem sebelum kamu lihat sendiri barangnya.', gerak: 'tunjuk' },
          { k: 'dekat:anda', siapa: 'anda', teks: 'Sudah, Bu. Ada beberapa yang ganjil, tetapi saya cek dulu penjelasannya.', gerak: 'pikir', wajah: 'heran' },
          { k: 'dekat:ratna', siapa: 'ratna', teks: 'Tepat. Kali ini saya tidak akan bilang ada berapa masalahnya. Kamu Junior Auditor sekarang.', gerak: 'lipat', wajah: 'senyum' },
        ] },
    ],
    sukses: [
      { latar: 'kantor', opsi: { waktu: 'malam' }, lokasi: 'KAP Hantu Biru dan Rekan, Kamis malam',
        tokoh: { ratna: { di: 'depan' }, anda: { di: 'meja' } },
        langkah: [
          { k: 'lebar', siapa: 'ratna', teks: 'Penjaminan lima belas miliar, dan penjualan yang barangnya masih di gudang. Kerja bagus.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:anda', siapa: 'anda', teks: 'Mereka mau mengoreksi laporannya, Bu. Labanya turun, tetapi angkanya benar.', wajah: 'senyum' },
        ] },
      { latar: 'bursa', opsi: { naik: true, papan: 'KLER' }, lokasi: 'Hari pertama pencatatan saham',
        tokoh: { darmawan: { di: 'gong' }, siska: { di: 'kiri', gerak: 'tepuk', wajah: 'senyum' }, ratna: { di: 'kanan', gerak: 'tepuk', wajah: 'senyum' }, anda: { di: 'podium', gerak: 'tepuk', wajah: 'senyum' } },
        langkah: [
          { k: 'lebar', siapa: 'darmawan', teks: 'Dengan ini, PT Kilat Elektro Raya resmi menjadi perusahaan terbuka!', gerak: 'tunjuk', wajah: 'senyum', bunyi: 'gong', pesta: true },
          { k: 'dekat:siska', siapa: 'siska', teks: 'Investor bilang mereka justru percaya karena kami berani mengoreksi laporan.', gerak: 'tepuk', wajah: 'senyum', bunyi: 'tepuk' },
        ] },
    ],
    gagal: [
      { latar: 'bursa', opsi: { naik: false, papan: 'KLER' }, lokasi: 'Lantai bursa, empat bulan setelah IPO',
        tokoh: { siska: { di: 'kiri', gerak: 'lesu', wajah: 'cemas' }, darmawan: { di: 'gong', wajah: 'cemas' } },
        langkah: [
          { k: 'lebar', siapa: 'siska', teks: 'PT Kilat Properti gagal bayar. Kita ditagih lima belas miliar, Pak.', gerak: 'jelaskan', wajah: 'kaget', bunyi: 'gagal' },
          { k: 'dekat:darmawan', siapa: 'darmawan', teks: 'Saham kita turun tujuh puluh persen. Perdagangannya dihentikan.', gerak: 'lesu', wajah: 'cemas' },
        ] },
      { latar: 'kantor', opsi: { waktu: 'malam', hujan: true }, lokasi: 'KAP Hantu Biru dan Rekan, malam itu',
        tokoh: { ratna: { di: 'depan' }, anda: { di: 'meja', gerak: 'lesu' } },
        langkah: [
          { k: 'lebar', siapa: 'ratna', teks: 'Otoritas pasar modal meminta kertas kerja kita. Notulennya ada di map itu sejak awal.', gerak: 'tunjuk', wajah: 'marah', bunyi: 'telepon' },
          { k: 'dekat:anda', siapa: 'anda', teks: 'Saya membacanya, Bu. Saya hanya tidak membandingkannya dengan CALK.', gerak: 'lesu', wajah: 'cemas' },
        ] },
    ],
  },
  akhir: {
    sukses: { judul: 'IPO berjalan dengan laporan yang jujur', isi: 'Laba PT Kilat Elektro Raya dikoreksi turun dan penjaminannya diungkapkan. Investor tetap membeli karena tahu apa yang mereka beli.' },
    gagal: { judul: 'Saham dihentikan empat bulan setelah IPO', isi: 'Penjaminan Rp15 miliar jatuh tempo dan investor merasa ditipu. Otoritas pasar modal memeriksa perusahaan, direksi, dan kantor audit Anda.' },
  },
};
