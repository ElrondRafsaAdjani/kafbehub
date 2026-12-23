/*
  Stage 8, Senior Auditor: PT Lumbung Farma Sentosa.
  Financial due diligence untuk calon pembeli. Tidak ada angka yang terang
  terangan salah: setiap temuan baru terlihat setelah beberapa dokumen
  dihubungkan. Semua nilai dalam jutaan rupiah.
*/
import { baris, kepala, total, tabel, butir, meta, mutasi, jumlah, KOLOM_BANK, RATA_MUTASI } from './bantu.js';

const N = {
  kas: [38600, 22100], piutang: [92400, 61300], piutangLain: [14200, 1900], persediaan: [57800, 49600], tetap: [84300, 79500],
  utangUsaha: [66700, 47200], akrual: [6900, 6100], utangPajak: [5340, 2500], bank: [60000, 40000], imbalan: [8200, 7200],
  modal: [50000, 50000], saldoLaba: [90160, 61400],
};
const j = (...k) => [0, 1].map(i => jumlah(...k.map(x => N[x][i])));
const lancar = j('kas', 'piutang', 'piutangLain', 'persediaan');
const aset = [0, 1].map(i => lancar[i] + N.tetap[i]);
const liab = j('utangUsaha', 'akrual', 'utangPajak', 'bank', 'imbalan');
const ekuitas = j('modal', 'saldoLaba');

// Urutan tahun: 2025, 2024, 2023
const L = {
  jual: [436200, 348500, 312000], hpp: [331500, 268300, 240200], bJual: [28600, 24900, 22400], bUmum: [24300, 21700, 19800],
  susut: [5200, 9900, 9600], bunga: [4600, 4200, 4000], pajak: [9240, 4290, 3520],
};
const T = [0, 1, 2];
const kotor = T.map(i => L.jual[i] - L.hpp[i]);
const usaha = T.map(i => kotor[i] - L.bJual[i] - L.bUmum[i] - L.susut[i]);
const sebelumPajak = T.map(i => usaha[i] - L.bunga[i]);
const bersih = T.map(i => sebelumPajak[i] - L.pajak[i]);
const ebitda = T.map(i => usaha[i] + L.susut[i]);
const Q = { tarik: [2600, 2300, 2100], banjir: [0, 1400, 0], pesangon: [1700, 0, 0] };
const ebitdaNormal = T.map(i => ebitda[i] + Q.tarik[i] + Q.banjir[i] + Q.pesangon[i]);

const DIVIDEN = 4000, BELI = 10000;
const naik = (k) => N[k][0] - N[k][1];
const operasi = bersih[0] + L.susut[0] - naik('piutang') - naik('piutangLain') - naik('persediaan') + naik('utangUsaha') + naik('akrual') + naik('utangPajak') + naik('imbalan');
const pendanaan = naik('bank') - DIVIDEN;

const bank = mutasi(12790, [
  ['konsul1', '3 Nov', 'CV Andalan Karya, jasa konsultasi pemasaran', 'TRF', -4500],
  ['karya1', '5 Nov', 'PT Karya Andalan Medika', 'FK-1102', 4500],
  ['apotek', '10 Nov', 'Apotek Rantai Sejahtera', 'FK-1041', 8200],
  ['pemasok1', '14 Nov', 'PT Prima Kimia Nusa, pembelian obat', 'TRF', -9600],
  ['cendana', '20 Nov', 'RS Cendana Sehat', 'FK-1037', 6300],
  ['gaji1', '25 Nov', 'Gaji karyawan November', 'PAYROLL', -2150],
  ['konsul2', '1 Des', 'CV Andalan Karya, jasa konsultasi pemasaran', 'TRF', -5200],
  ['karya2', '4 Des', 'PT Karya Andalan Medika', 'FK-1139', 5200],
  ['ongkir', '8 Des', 'PT Andalan Sehat Logistik, ongkos kirim', 'TRF', -640],
  ['dinas', '12 Des', 'Dinas Kesehatan Kota Arunika, uang muka tender', 'FK-1151', 5600],
  ['sewa', '15 Des', 'Ibu Meilani, sewa gudang Desember', 'TRF', -300],
  ['pemasok2', '18 Des', 'PT Prima Kimia Nusa, pembelian obat', 'TRF', -7900],
  ['gaji2', '22 Des', 'Gaji dan tunjangan Desember', 'PAYROLL', -2900],
  ['klinik', '29 Des', 'Klinik Keluarga Grup', 'FK-1066', 4100],
], '1 Nov');

const register = [
  ['f1088', 'FK-1088', '21 Okt', 'RS Cendana Sehat', 12300, 'SJ-3310'],
  ['f1102', 'FK-1102', '29 Okt', 'PT Karya Andalan Medika', 4500, 'Menyusul'],
  ['f1120', 'FK-1120', '18 Nov', 'Apotek Rantai Sejahtera', 15800, 'SJ-3352'],
  ['f1139', 'FK-1139', '27 Nov', 'PT Karya Andalan Medika', 5200, 'Menyusul'],
  ['f1151', 'FK-1151', '5 Des', 'Dinas Kesehatan Kota Arunika', 28000, 'SJ-3371 dan kontrak tender'],
  ['f1158', 'FK-1158', '11 Des', 'Klinik Keluarga Grup', 9600, 'SJ-3380'],
  ['f1177', 'FK-1177', '28 Des', 'PT Nadi Distribusi', 18600, 'SJ-3402'],
];
const umur = [
  ['dinas', 'Dinas Kesehatan Kota Arunika', 22400, 0, 0],
  ['nadi', 'PT Nadi Distribusi', 18600, 0, 0],
  ['apotek', 'Apotek Rantai Sejahtera', 0, 15800, 0],
  ['cendana', 'RS Cendana Sehat', 12300, 0, 0],
  ['klinik', 'Klinik Keluarga Grup', 9600, 0, 0],
  ['lain', 'Pelanggan lain, 61 apotek dan klinik', 11900, 1900, 900],
];
const kolomUmur = (i) => jumlah(...umur.map(u => u[i]));
const retur = [
  ['r1', '12 Jan 2026', 'Apotek Rantai Sejahtera', 'FK-1120', 'Kemasan rusak', 210],
  ['r2', '19 Jan 2026', 'PT Nadi Distribusi', 'FK-1177', 'Tidak terjual', 8400],
  ['r3', '2 Feb 2026', 'PT Nadi Distribusi', 'FK-1177', 'Tidak terjual', 6500],
  ['r4', '6 Feb 2026', 'RS Cendana Sehat', 'FK-1088', 'Salah kirim', 95],
];
// Aset: nilai buku 2024, umur 2024, umur 2025, susut 2024, susut 2025, tambahan 2025
const asetTetap = [
  ['bangunan', 'Bangunan gudang', 26000, '20 tahun', '20 tahun', 2000, 2000, 0],
  ['mesin', 'Mesin pendingin dan rak', 40300, '8 tahun', '20 tahun', 5500, 2100, 10000],
  ['kendaraan', 'Kendaraan distribusi', 12000, '8 tahun', '20 tahun', 2000, 700, 0],
  ['kantor', 'Peralatan kantor', 1200, '4 tahun', '4 tahun', 400, 400, 0],
];

export default {
  id: 'farma', nomor: 8, tingkat: 'senior',
  klien: 'PT Lumbung Farma Sentosa', judul: 'Harga Sebuah Kepercayaan', jenis: 'Financial due diligence untuk akuisisi',
  ringkas: 'Grup Bahari Utama siap membeli distributor obat ini seharga Rp390 miliar. Laporannya rapi. Terlalu rapi.',
  tujuan: 'Kali ini Anda bekerja untuk calon pembeli. Setiap masalah yang ditemukan akan mengubah harga, atau membatalkan pembeliannya.',
  suasana: 'hujan',

  dokumen: [
    { id: 'tugas', nama: 'Surat Tugas', kelompok: 'Penugasan', rupa: 'surat',
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Surat Tugas', sub: 'Ditujukan kepada Senior Auditor, diperbantukan ke tim Transaction Advisory' },
      blok: [
        meta(['pembeli', 'Bekerja untuk', 'Grup Bahari Utama, calon pembeli'], ['target', 'Perusahaan target', 'PT Lumbung Farma Sentosa'], ['harga', 'Harga penawaran', 'Rp390 miliar, sekitar 7 kali EBITDA dinormalisasi'], ['waktu', 'Waktu pemeriksaan', 'Februari 2026']),
        butir('Arahan dari Surya, Partner',
          ['a', 'Ini bukan audit. Kita tidak memberi opini. Kita mencari hal yang membuat harga itu tidak layak dibayar.'],
          ['b', 'Pastikan laba 2025 bisa terulang tahun depan, dan kasnya benar bisa dipakai.'],
          ['c', 'Hubungkan orang, alamat, dan tanggal. Masalahnya jarang terlihat di satu dokumen.'],
          ['d', 'Semua nilai di dokumen ini dalam jutaan rupiah.']),
      ] },
    { id: 'neraca', nama: 'Neraca', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Lumbung Farma Sentosa', judul: 'Laporan Posisi Keuangan (Neraca)', sub: '31 Desember 2025 dan 2024, dalam jutaan rupiah' },
      blok: [tabel(['', '2025', '2024'], 'kaa', [
        kepala('Aset'), baris('kas', 'Kas dan setara kas', ...N.kas), baris('piutang', 'Piutang usaha, neto', ...N.piutang), baris('piutangLain', 'Piutang lain-lain', ...N.piutangLain), baris('persediaan', 'Persediaan', ...N.persediaan), total('lancar', 'Jumlah aset lancar', ...lancar), baris('tetap', 'Aset tetap, neto', ...N.tetap), total('aset', 'JUMLAH ASET', ...aset),
        kepala('Liabilitas'), baris('utangUsaha', 'Utang usaha', ...N.utangUsaha), baris('akrual', 'Beban akrual', ...N.akrual), baris('utangPajak', 'Utang pajak', ...N.utangPajak), baris('bank', 'Utang bank', ...N.bank), baris('imbalan', 'Liabilitas imbalan kerja', ...N.imbalan), total('liab', 'Jumlah liabilitas', ...liab),
        kepala('Ekuitas'), baris('modal', 'Modal saham', ...N.modal), baris('saldoLaba', 'Saldo laba', ...N.saldoLaba), total('ekuitas', 'Jumlah ekuitas', ...ekuitas),
        total('pasiva', 'JUMLAH LIABILITAS DAN EKUITAS', liab[0] + ekuitas[0], liab[1] + ekuitas[1]),
      ])] },
    { id: 'labarugi', nama: 'Laba Rugi 3 Tahun', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Lumbung Farma Sentosa', judul: 'Laporan Laba Rugi', sub: 'Tahun 2025, 2024, dan 2023, dalam jutaan rupiah' },
      blok: [tabel(['', '2025', '2024', '2023'], 'kaaa', [
        baris('jual', 'Penjualan neto', ...L.jual), baris('hpp', 'Harga pokok penjualan', ...L.hpp.map(n => -n)), total('kotor', 'Laba kotor', ...kotor),
        baris('bJual', 'Beban penjualan', ...L.bJual.map(n => -n)), baris('bUmum', 'Beban umum dan administrasi', ...L.bUmum.map(n => -n)), baris('susut', 'Penyusutan', ...L.susut.map(n => -n)), total('usaha', 'Laba usaha', ...usaha),
        baris('bunga', 'Beban bunga', ...L.bunga.map(n => -n)), total('sebelum', 'Laba sebelum pajak', ...sebelumPajak), baris('pajak', 'Pajak penghasilan', ...L.pajak.map(n => -n)), total('bersih', 'LABA BERSIH', ...bersih),
      ])] },
    { id: 'aruskas', nama: 'Arus Kas', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'PT Lumbung Farma Sentosa', judul: 'Laporan Arus Kas', sub: 'Tahun 2025, dalam jutaan rupiah' },
      blok: [tabel(['', '2025'], 'ka', [
        kepala('Aktivitas operasi'), baris('bersih', 'Laba bersih', bersih[0]), baris('susut', 'Penyusutan', L.susut[0]), baris('piutang', 'Kenaikan piutang usaha', -naik('piutang')), baris('piutangLain', 'Kenaikan piutang lain-lain', -naik('piutangLain')), baris('persediaan', 'Kenaikan persediaan', -naik('persediaan')), baris('utang', 'Kenaikan utang usaha', naik('utangUsaha')), baris('akrual', 'Kenaikan beban akrual', naik('akrual')), baris('pajak', 'Kenaikan utang pajak', naik('utangPajak')), baris('imbalan', 'Kenaikan imbalan kerja', naik('imbalan')), total('operasi', 'Kas dari operasi', operasi),
        kepala('Aktivitas investasi'), baris('beli', 'Pembelian mesin pendingin', -BELI),
        kepala('Aktivitas pendanaan'), baris('pinjam', 'Tambahan utang bank', naik('bank')), baris('dividen', 'Pembayaran dividen', -DIVIDEN), total('pendanaan', 'Kas dari pendanaan', pendanaan),
        total('naik', 'Kenaikan kas', operasi - BELI + pendanaan), baris('awal', 'Kas awal tahun', N.kas[1]), total('akhir', 'KAS AKHIR TAHUN', N.kas[1] + operasi - BELI + pendanaan),
      ])] },
    { id: 'calk', nama: 'CALK', kelompok: 'Laporan keuangan', rupa: 'catatan',
      kop: { atas: 'PT Lumbung Farma Sentosa', judul: 'Catatan atas Laporan Keuangan', sub: '31 Desember 2025, dalam jutaan rupiah kecuali disebutkan lain' },
      blok: [
        butir('1. Umum', ['umum', 'Perusahaan menyalurkan obat dan alat kesehatan. Pemegang saham utamanya PT Lentera Keluarga, milik keluarga Wiratama, sebesar 80%.']),
        butir('2. Pengakuan pendapatan', ['pendapatan', 'Pendapatan diakui saat barang diterima pelanggan. Penjualan bersifat final. Retur hanya diterima untuk barang rusak atau salah kirim.']),
        butir('3. Kas dan setara kas', ['kas', 'Kas kecil 100, giro Bank Cakrawala 13.500, dan deposito Bank Cakrawala 25.000. Tidak ada kas yang dibatasi penggunaannya.']),
        butir('4. Piutang usaha', ['piutang', 'Piutang bruto 93.400 dikurangi cadangan kerugian 1.000. Piutang Dinas Kesehatan sudah dikurangi uang muka tender 5.600.']),
        butir('5. Piutang lain-lain', ['piutangLain', 'Pinjaman karyawan dan uang muka perjalanan 2.200, serta tagihan kepada pihak ketiga 12.000 yang akan ditagih selama 2026.']),
        butir('6. Persediaan', ['persediaan', 'Obat kedaluwarsa senilai 1.900 sudah dimusnahkan dan dibebankan pada Desember 2025, disaksikan petugas berwenang.']),
        butir('7. Aset tetap', ['tetap', 'Disusutkan dengan metode garis lurus. Tidak ada perubahan estimasi akuntansi selama tahun berjalan.']),
        butir('8. Utang usaha', ['utangUsaha', 'Pemasok utama memperpanjang termin pembayaran dari 60 menjadi 75 hari sejak Juli 2025.']),
        butir('9. Utang bank', ['bank', 'Tambahan kredit modal kerja 20.000 dari Bank Cakrawala dengan jaminan persediaan. Bunga rata-rata 9,2% setahun.']),
        butir('10. Imbalan kerja', ['imbalan', 'Dihitung oleh aktuaris independen.']),
        butir('11. Pihak berelasi', ['relasi', 'Perusahaan menyewa gudang milik Ibu Meilani, istri Direktur Utama, sebesar 3.600 setahun. Penilai independen menyatakan sewanya wajar. Tidak ada transaksi pihak berelasi lain.']),
        butir('12. Penjualan', ['jual', 'Penjualan naik 25%, terutama karena memenangkan tender Dinas Kesehatan Kota Arunika.']),
        butir('13. Kontinjensi', ['kontinjensi', 'Tidak terdapat perkara hukum, sengketa pajak, maupun liabilitas kontinjensi.']),
      ] },
    { id: 'qoe', nama: 'EBITDA Dinormalisasi', kelompok: 'Laporan keuangan', rupa: 'laporan',
      kop: { atas: 'Disusun oleh pihak penjual', judul: 'Perhitungan EBITDA Dinormalisasi', sub: 'Dasar harga penawaran, dalam jutaan rupiah' },
      blok: [
        tabel(['', '2025', '2024', '2023'], 'kaaa', [
          baris('usaha', 'Laba usaha', ...usaha), baris('susut', 'Penyusutan', ...L.susut), total('ebitda', 'EBITDA', ...ebitda),
          kepala('Ditambah kembali, biaya yang hanya sekali terjadi'), baris('tarik', 'Biaya penarikan produk cacat', ...Q.tarik), baris('banjir', 'Kerugian banjir gudang timur', ...Q.banjir), baris('pesangon', 'Pesangon penutupan gudang timur', ...Q.pesangon),
          total('normal', 'EBITDA DINORMALISASI', ...ebitdaNormal),
        ]),
        butir('Keterangan penjual', ['ket', 'Seluruh biaya yang ditambahkan kembali bersifat sekali terjadi dan tidak akan muncul lagi setelah akuisisi.']),
      ] },
    { id: 'penjualan', nama: 'Register Penjualan Besar', kelompok: 'Sistem target', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Faktur di Atas Rp4 Miliar', sub: 'Oktober sampai Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Faktur', 'Tanggal', 'Pelanggan', 'Nilai', 'Bukti kirim'], 'kkkak', [...register.map(r => baris(...r)), total('jumlah', 'Jumlah', '', '', jumlah(...register.map(r => r[4])), '')])] },
    { id: 'retur', nama: 'Daftar Retur', kelompok: 'Sistem target', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Retur Penjualan', sub: '1 Januari sampai 10 Februari 2026, dalam jutaan rupiah' },
      blok: [tabel(['Tanggal', 'Pelanggan', 'Faktur asal', 'Alasan', 'Nilai'], 'kkkka', [...retur.map(r => baris(...r)), total('jumlah', 'Jumlah', '', '', '', jumlah(...retur.map(r => r[5])))])] },
    { id: 'umur', nama: 'Umur Piutang', kelompok: 'Sistem target', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Daftar Umur Piutang', sub: '31 Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Pelanggan', 'Belum jatuh tempo', '1 sampai 60 hari', 'Di atas 60 hari', 'Jumlah'], 'kaaaa', [
        ...umur.map(([id, nama, ...n]) => baris(id, nama, ...n, jumlah(...n))),
        total('bruto', 'Jumlah bruto', kolomUmur(2), kolomUmur(3), kolomUmur(4), jumlah(kolomUmur(2), kolomUmur(3), kolomUmur(4))),
        baris('cadangan', 'Cadangan kerugian', '', '', '', -1000), total('neto', 'Jumlah neto', '', '', '', jumlah(kolomUmur(2), kolomUmur(3), kolomUmur(4)) - 1000),
      ])] },
    { id: 'jurnal', nama: 'Jurnal Akhir Tahun', kelompok: 'Sistem target', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Jurnal Umum', sub: '28 sampai 31 Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Nomor', 'Waktu', 'Pengguna', 'Debit', 'Kredit', 'Nilai', 'Lampiran'], 'kkkkkak', [
        baris('j8790', 'JU-8790', '28 Des 10.12', 'SISTEM', 'Beban penyusutan', 'Akumulasi penyusutan', 433, 'Otomatis bulanan'),
        baris('j8803', 'JU-8803', '30 Des 14.05', 'STAF.RINA', 'Beban persediaan usang', 'Persediaan', 1900, 'Berita acara pemusnahan'),
        baris('j8815', 'JU-8815', '31 Des 09.40', 'STAF.RINA', 'Beban listrik dan air', 'Beban akrual', 310, 'Tagihan Desember'),
        baris('j8829', 'JU-8829', '31 Des 16.22', 'STAF.BAYU', 'Uang muka penjualan', 'Piutang usaha', 5600, 'Kontrak tender'),
        baris('j8841', 'JU-8841', '31 Des 23.47', 'DIR.FELICIA', 'Piutang lain-lain', 'Penjualan', 12000, 'Tidak ada'),
        baris('j8842', 'JU-8842', '31 Des 23.58', 'SISTEM', 'Ikhtisar laba rugi', 'Saldo laba', 32760, 'Tutup buku otomatis'),
      ])] },
    { id: 'mitra', nama: 'Data Induk Mitra', kelompok: 'Sistem target', rupa: 'sistem',
      kop: { atas: 'NusaERP', judul: 'Data Induk Pemasok dan Pelanggan', sub: 'Mitra dengan transaksi di atas Rp500 juta' },
      blok: [tabel(['Kode', 'Nama', 'Jenis', 'Alamat', 'Penanggung jawab'], 'kkkkk', [
        baris('p014', 'P-014', 'CV Andalan Karya', 'Pemasok jasa', 'Jl. Kenanga 17 Blok C', 'Herman Salim'),
        baris('p022', 'P-022', 'PT Andalan Sehat Logistik', 'Pemasok jasa', 'Jl. Pelabuhan 8', 'Dewi Kartika'),
        baris('p031', 'P-031', 'PT Prima Kimia Nusa', 'Pemasok obat', 'Kawasan Industri Arunika 5', 'Tono Wibisono'),
        baris('c102', 'C-102', 'RS Cendana Sehat', 'Pelanggan', 'Jl. Cendana 2', 'dr. Paramita'),
        baris('c107', 'C-107', 'PT Karya Andalan Medika', 'Pelanggan', 'Jl. Kenanga 17 Blok C', 'Herman Salim'),
        baris('c111', 'C-111', 'PT Nadi Distribusi', 'Pelanggan', 'Jl. Merdeka 40', 'Lukman Hadi'),
        baris('c118', 'C-118', 'Apotek Rantai Sejahtera', 'Pelanggan', 'Jl. Pahlawan 77', 'Sari Utami'),
        baris('c125', 'C-125', 'Dinas Kesehatan Kota Arunika', 'Pelanggan', 'Jl. Balai Kota 1', 'Panitia tender'),
      ])] },
    { id: 'aset', nama: 'Daftar Penyusutan', kelompok: 'Sistem target', rupa: 'buku',
      kop: { atas: 'PT Lumbung Farma Sentosa', judul: 'Daftar Aset Tetap dan Penyusutan', sub: 'Tahun 2025 dan 2024, dalam jutaan rupiah' },
      blok: [tabel(['Kelompok aset', 'Umur manfaat 2024', 'Umur manfaat 2025', 'Susut 2024', 'Susut 2025', 'Nilai buku 2025'], 'kkkaaa', [
        ...asetTetap.map(([id, nama, nb, u24, u25, s24, s25, tambah]) => baris(id, nama, u24, u25, s24, s25, nb + tambah - s25)),
        total('jumlah', 'Jumlah', '', '', jumlah(...asetTetap.map(a => a[5])), jumlah(...asetTetap.map(a => a[6])), jumlah(...asetTetap.map(a => a[2] + a[7] - a[6]))),
      ])] },
    { id: 'notulen', nama: 'Notulen Direksi', kelompok: 'Surat dan percakapan', rupa: 'surat',
      kop: { atas: 'PT Lumbung Farma Sentosa', judul: 'Notulen Rapat Direksi', sub: 'Senin, 15 Desember 2025' },
      blok: [
        meta(['hadir', 'Hadir', 'Wiratama (Direktur Utama), Felicia (Direktur Keuangan), Gunawan (Direktur Penjualan)']),
        butir('Pembahasan',
          ['laba', 'Laba bersih 2025 ditargetkan minimal Rp32 miliar agar harga jual perusahaan tercapai.'],
          ['umur', 'Umur manfaat mesin pendingin dan kendaraan disesuaikan menjadi 20 tahun, berlaku mulai tahun buku 2025.'],
          ['pajak', 'Surat dari kantor pajak tanggal 9 Desember dibahas. Direktur Keuangan diminta mengurusnya, dan hal ini belum perlu disampaikan kepada calon pembeli.'],
          ['timur', 'Pesangon karyawan gudang timur selesai dibayar. Gudang tersebut resmi ditutup.'],
          ['sewa', 'Sewa gudang milik Ibu Meilani diperpanjang dua tahun dengan harga yang sama.']),
      ] },
    { id: 'surel', nama: 'Arsip Email', kelompok: 'Surat dan percakapan', rupa: 'surel',
      kop: { atas: 'Arsip email perusahaan', judul: 'Email Terpilih', sub: 'Dibuka dengan izin manajemen target' },
      blok: [
        butir('27 Desember 2025, Gunawan kepada Lukman Hadi (PT Nadi Distribusi)',
          ['nadi1', 'Terima kasih sudah bersedia menerima barang Rp18,6 miliar sebelum tutup tahun. Ini sangat membantu kami.'],
          ['nadi2', 'Sesuai pembicaraan kita, barang yang tidak laku sampai akhir Februari boleh dikembalikan seluruhnya. Mohon hal ini tidak dituliskan di kontrak.']),
        butir('29 Desember 2025, Kepala Gudang kepada Rina',
          ['gudang', 'Obat kedaluwarsa sudah dimusnahkan hari ini. Berita acaranya saya kirim supaya bisa dicatat sebelum tutup buku.']),
        butir('30 Desember 2025, Bagian SDM kepada Felicia',
          ['sdm', 'Seluruh pesangon gudang timur sudah diterima 48 karyawan. Tidak ada tuntutan yang tersisa.']),
      ] },
    { id: 'pajak', nama: 'Surat Kantor Pajak', kelompok: 'Bukti dari luar', rupa: 'surat',
      kop: { atas: 'Kantor Pelayanan Pajak Arunika', judul: 'Surat Ketetapan Pajak Kurang Bayar', sub: '9 Desember 2025' },
      blok: [
        meta(['wajib', 'Wajib pajak', 'PT Lumbung Farma Sentosa'], ['masa', 'Jenis dan tahun pajak', 'PPN tahun 2023']),
        tabel(['Rincian', 'Dalam jutaan rupiah'], 'ka', [baris('pokok', 'Pokok pajak yang kurang dibayar', 8200), baris('sanksi', 'Sanksi administrasi', 3500), total('jumlah', 'Jumlah yang harus dibayar', 11700)]),
        butir('', ['tempo', 'Jumlah tersebut wajib dilunasi paling lambat 8 Januari 2026.']),
      ] },
    { id: 'konfirmasi', nama: 'Konfirmasi Bank', kelompok: 'Bukti dari luar', rupa: 'bank',
      kop: { atas: 'Bank Cakrawala', judul: 'Jawaban Konfirmasi Bank', sub: 'Posisi 31 Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(['Rekening', 'Saldo', 'Keterangan bank'], 'kak', [
        baris('giro', 'Giro perusahaan', 13500, 'Tidak ada pembatasan'),
        baris('deposito', 'Deposito berjangka', 25000, 'Diblokir sebagai jaminan kredit atas nama PT Lentera Keluarga'),
        baris('kredit', 'Kredit modal kerja', -60000, 'Lancar, dijamin dengan persediaan'),
      ])] },
    { id: 'bank', nama: 'Rekening Koran', kelompok: 'Bukti dari luar', rupa: 'bank',
      kop: { atas: 'Bank Cakrawala', judul: 'Rekening Koran', sub: 'PT Lumbung Farma Sentosa, November dan Desember 2025, dalam jutaan rupiah' },
      blok: [tabel(KOLOM_BANK, RATA_MUTASI, bank.baris)] },
  ],

  anomali: [
    { id: 'putar', judul: 'Penjualan semu lewat dana yang diputar',
      terima: ['bank.konsul1', 'bank.karya1', 'bank.konsul2', 'bank.karya2', 'mitra.p014', 'mitra.c107', 'penjualan.f1102', 'penjualan.f1139'],
      penjelasan: 'Setiap kali perusahaan membayar CV Andalan Karya, uang dengan nilai yang sama kembali dalam dua sampai tiga hari sebagai pelunasan dari PT Karya Andalan Medika. Alamat dan penanggung jawab keduanya sama, dan bukti kirim barangnya tidak pernah ada. Penjualan Rp9,7 miliar itu hanya uang sendiri yang berputar.',
      istilah: 'Round-tripping. Cara menemukannya adalah mencocokkan data induk pemasok dengan data induk pelanggan.',
      arah: 'Cari pasangan uang keluar dan uang masuk yang nilainya sama di rekening koran, lalu periksa siapa mereka.' },
    { id: 'deposito', judul: 'Deposito Rp25 miliar tidak bebas dipakai',
      terima: ['konfirmasi.deposito', 'calk.kas', 'neraca.kas'],
      penjelasan: 'Bank menyatakan deposito Rp25 miliar diblokir sebagai jaminan kredit PT Lentera Keluarga, pemegang saham perusahaan. CALK justru menulis tidak ada kas yang dibatasi. Pembeli akan mengira menerima kas Rp38,6 miliar, padahal yang bebas hanya Rp13,6 miliar.',
      istilah: 'Kas yang dibatasi penggunaannya, atau restricted cash. Penjaminan untuk pemegang saham juga wajib diungkapkan menurut PSAK 224.',
      arah: 'Bandingkan catatan kas di CALK dengan jawaban langsung dari bank.' },
    { id: 'titip', judul: 'Penjualan akhir tahun dengan janji retur',
      terima: ['surel.nadi1', 'surel.nadi2', 'penjualan.f1177', 'retur.r2', 'retur.r3', 'umur.nadi', 'calk.pendapatan'],
      penjelasan: 'Barang Rp18,6 miliar dikirim ke PT Nadi Distribusi tiga hari sebelum tutup buku, dengan janji lisan boleh dikembalikan. Sampai Februari, Rp14,9 miliar sudah kembali. CALK menyebut penjualan bersifat final. Penjualan ini sebenarnya barang titipan.',
      istilah: 'Channel stuffing dengan side letter. Hak retur harus diperhitungkan menurut PSAK 115.',
      arah: 'Periksa retur setelah akhir tahun, lalu cari kesepakatan yang tidak tertulis di kontrak.' },
    { id: 'berulang', judul: 'Biaya "sekali terjadi" muncul tiga tahun berturut-turut',
      terima: ['qoe.tarik', 'qoe.ket', 'qoe.normal'],
      penjelasan: 'Penjual menambahkan kembali biaya penarikan produk karena dianggap hanya sekali terjadi. Kenyataannya biaya itu muncul pada 2023, 2024, dan 2025, bahkan terus naik. Dengan pengali 7, penyesuaian Rp2,6 miliar ini saja membuat harga lebih mahal sekitar Rp18 miliar.',
      istilah: 'Quality of earnings, yaitu menguji apakah laba bisa terulang.',
      arah: 'Uji apakah setiap penyesuaian EBITDA memang hanya terjadi satu kali.' },
    { id: 'skp', judul: 'Tagihan pajak Rp11,7 miliar disembunyikan',
      terima: ['pajak.jumlah', 'pajak.pokok', 'pajak.sanksi', 'pajak.tempo', 'pajak.masa', 'notulen.pajak', 'calk.kontinjensi'],
      penjelasan: 'Surat ketetapan pajak tanggal 9 Desember menagih Rp11,7 miliar. Direksi membahasnya dan sepakat belum memberi tahu calon pembeli, sedangkan CALK menyatakan tidak ada sengketa pajak. Setelah akuisisi, pembelilah yang menanggungnya.',
      istilah: 'Liabilitas yang tidak dicatat. Aturannya ada di PSAK 237.',
      arah: 'Bandingkan surat dari pihak luar dengan catatan kontinjensi di CALK.' },
    { id: 'umurmanfaat', judul: 'Umur mesin diperpanjang supaya laba naik',
      terima: ['aset.mesin', 'aset.kendaraan', 'aset.jumlah', 'labarugi.susut', 'calk.tetap', 'notulen.umur', 'notulen.laba'],
      penjelasan: 'Umur manfaat mesin pendingin dan kendaraan diubah dari 8 menjadi 20 tahun, sehingga penyusutan turun dari Rp9,9 miliar menjadi Rp5,2 miliar walaupun ada mesin baru. CALK menyatakan tidak ada perubahan estimasi. Notulen menunjukkan alasannya: mengejar target laba.',
      istilah: 'Perubahan estimasi akuntansi, yang wajib diungkapkan menurut PSAK 208.',
      arah: 'Penyusutan turun padahal aset bertambah. Cari tahu sebabnya.' },
    { id: 'jurnalmalam', judul: 'Jurnal penjualan Rp12 miliar menjelang tengah malam',
      terima: ['jurnal.j8841', 'neraca.piutangLain', 'calk.piutangLain', 'aruskas.piutangLain'],
      penjelasan: 'Direktur Keuangan memasukkan sendiri jurnal penjualan Rp12 miliar pada 31 Desember pukul 23.47, tanpa lampiran, dengan lawan akun piutang lain-lain. Tidak ada faktur, barang, maupun nama pelanggannya. Tanpa jurnal ini target laba tidak tercapai.',
      istilah: 'Management override of controls. Karena itu jurnal manual akhir tahun selalu diperiksa.',
      arah: 'Perhatikan siapa yang membuat jurnal, pukul berapa, dan apa lampirannya.' },
  ],
  netral: ['neraca.piutang', 'labarugi.jual', 'labarugi.bersih', 'labarugi.usaha', 'labarugi.sebelum', 'aruskas.operasi', 'aruskas.piutang', 'penjualan.jumlah', 'retur.jumlah', 'umur.bruto', 'umur.neto', 'neraca.utangPajak', 'neraca.lancar', 'neraca.tetap', 'aruskas.susut', 'qoe.ebitda', 'qoe.susut', 'qoe.usaha', 'mitra.c111', 'calk.umum', 'tugas.harga', 'jurnal.j8790'],
  wajar: {
    'calk.relasi': 'Sewa gudang milik istri Direktur Utama sudah diungkapkan dan dinilai wajar oleh penilai independen.',
    'bank.sewa': 'Rp300 juta sebulan cocok dengan sewa Rp3,6 miliar setahun di CALK.',
    'notulen.sewa': 'Harga sewanya tetap dan transaksinya sudah diungkapkan di CALK.',
    'bank.ongkir': 'Namanya mirip, tetapi PT Andalan Sehat Logistik punya alamat dan penanggung jawab yang berbeda.',
    'mitra.p022': 'Namanya mirip, tetapi alamat dan penanggung jawabnya berbeda dari dua mitra yang bermasalah.',
    'qoe.banjir': 'Kerugian banjir hanya muncul pada 2024, jadi memang sekali terjadi.',
    'qoe.pesangon': 'Gudang timur sudah ditutup dan pesangonnya lunas, jadi tidak akan terulang.',
    'jurnal.j8803': 'Pemusnahan obat didukung berita acara dan dijelaskan di CALK.',
    'jurnal.j8829': 'Uang muka tender memang harus mengurangi piutang, dan kontraknya ada.',
    'jurnal.j8842': 'Tutup buku otomatis oleh sistem. Nilainya sama dengan laba bersih.',
    'jurnal.j8815': 'Tagihan Desember memang harus diakui di bulan Desember, dan tagihannya terlampir.',
    'penjualan.f1151': 'Nilainya besar, tetapi didukung kontrak tender dan surat jalan.',
    'umur.dinas': 'Piutangnya cocok: faktur 28.000 dikurangi uang muka 5.600.',
    'bank.dinas': 'Uang muka tender ini dijelaskan di CALK nomor 4.',
    'calk.jual': 'Kenaikan karena tender memang benar adanya dan didukung kontrak.',
    'neraca.utangUsaha': 'Kenaikannya dijelaskan oleh termin pemasok yang lebih panjang.',
    'calk.persediaan': 'Pemusnahannya didukung berita acara, jurnal, dan email.',
    'retur.r1': 'Retur kecil karena kemasan rusak sesuai kebijakan perusahaan.',
    'retur.r4': 'Retur kecil karena salah kirim sesuai kebijakan perusahaan.',
    'neraca.bank': 'Tambahan utang bank dijelaskan di CALK dan cocok dengan konfirmasi bank.',
  },
  petunjuk: [
    'Di Rekening Koran ada dua pasang transaksi yang nilainya persis sama dan jaraknya hanya beberapa hari. Cari tahu siapa mereka di Data Induk Mitra.',
    'Notulen Direksi menyebut target laba. Tanyakan pada diri sendiri: apa saja yang bisa dilakukan untuk mencapainya sebelum 31 Desember?',
    'Harga perusahaan dihitung dari EBITDA Dinormalisasi. Setiap baris yang ditambahkan kembali perlu diuji.',
  ],

  adegan: {
    pembuka: [
      { latar: 'kantor', opsi: { waktu: 'malam', hujan: true }, lokasi: 'KAP Hantu Biru dan Rekan, pukul 21.15',
        tokoh: { surya: { di: 'depan' }, anda: { di: 'meja', gerak: 'ketik' } },
        langkah: [
          { k: 'lebar', siapa: 'surya', teks: 'Grup Bahari mau membeli PT Lumbung Farma Sentosa. Harganya tiga ratus sembilan puluh miliar.', bunyi: 'petir' },
          { k: 'dekat:anda', siapa: 'anda', teks: 'Berarti ini bukan audit, Pak. Ini due diligence.', gerak: 'diam', wajah: 'heran' },
          { k: 'dekat:surya', siapa: 'surya', teks: 'Betul. Klien kita pembelinya. Kalau ada yang disembunyikan, kita harus menemukannya sebelum uangnya berpindah.', gerak: 'tunjuk' },
          { k: 'lebar', siapa: 'surya', teks: 'Kamu Senior Auditor sekarang. Kasus ini saya serahkan ke kamu.', gerak: 'lipat', wajah: 'senyum' },
        ] },
      { latar: 'rapat', opsi: { layar: 'naik', papan: 'LUMBUNG FARMA SENTOSA', waktu: 'malam', angka: '+25,2%' }, lokasi: 'Kantor PT Lumbung Farma Sentosa',
        tokoh: { wiratama: { di: 'ujung' }, felicia: { di: 'kiri1' }, nadine: { di: 'kanan1' }, anda: { di: 'kanan2' } },
        langkah: [
          { k: 'lebar', siapa: 'wiratama', teks: 'Laba kami naik dua kali lipat. Jujur saja, tiga ratus sembilan puluh miliar itu murah.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:nadine', siapa: 'nadine', teks: 'Karena itu kami membawa tim pemeriksa, Pak Wiratama.', wajah: 'diam' },
          { k: 'dekat:felicia', siapa: 'felicia', teks: 'Semua dokumen sudah kami siapkan. Kalau ada yang kurang, langsung tanya saya. Jangan tanya staf.', wajah: 'cemas' },
          { k: 'dekat:anda', siapa: 'anda', teks: 'Baik, Bu. Saya mulai malam ini.', wajah: 'heran' },
        ] },
    ],
    sukses: [
      { latar: 'rapat', opsi: { layar: 'turun', papan: 'GRUP BAHARI UTAMA', judul: 'EBITDA', angka: '-32,4%' }, lokasi: 'Kantor Grup Bahari Utama, seminggu kemudian',
        tokoh: { anda: { di: 'ujung' }, nadine: { di: 'kiri1' }, surya: { di: 'kanan1' } },
        langkah: [
          { k: 'lebar', siapa: 'anda', teks: 'Penjualannya sebagian berputar, sebagian titipan, dan dua belas miliar tidak pernah ada.', gerak: 'tunjuk' },
          { k: 'dekat:nadine', siapa: 'nadine', teks: 'Kami hampir membayar lebih seratus dua puluh miliar. Laporkan ini ke pihak berwajib.', gerak: 'pikir', wajah: 'kaget' },
        ] },
      { latar: 'luar', opsi: { polisi: true, hujan: true, papan: 'LUMBUNG FARMA' }, lokasi: 'Kantor PT Lumbung Farma Sentosa, pukul 22.30',
        tokoh: { wiratama: { di: 'tengah', gerak: 'borgol', wajah: 'cemas' }, polisi: { di: 'polisi1' }, felicia: { di: 'kiri', gerak: 'lesu', wajah: 'cemas' }, anda: { di: 'kanan' } },
        langkah: [
          { k: 'lebar', siapa: 'polisi', teks: 'Bapak Wiratama, Anda ditahan atas dugaan pemalsuan laporan keuangan.', gerak: 'jelaskan', bunyi: 'sirine' },
          { k: 'dekat:wiratama', siapa: 'wiratama', teks: 'Siapa yang menemukan jurnal itu?', gerak: 'borgol', wajah: 'marah' },
          { k: 'dekat:anda', siapa: 'anda', teks: 'Pukul dua puluh tiga lewat empat puluh tujuh, Pak. Jam itu terlalu sepi untuk menjual barang.', gerak: 'lipat', wajah: 'diam', bunyi: 'petir' },
        ] },
      { latar: 'rapat', opsi: { layar: 'naik', papan: 'PENANDATANGANAN AKUISISI', pesta: true, angka: '+25,2%' }, lokasi: 'Dua bulan kemudian',
        tokoh: { nadine: { di: 'ujung' }, surya: { di: 'kiri1', gerak: 'tepuk', wajah: 'senyum' }, anda: { di: 'kanan1', gerak: 'tepuk', wajah: 'senyum' } },
        langkah: [
          { k: 'lebar', siapa: 'nadine', teks: 'Akuisisi kami lanjutkan dengan direksi baru, dan harganya dua ratus enam puluh lima miliar. Terima kasih.', gerak: 'angkat', wajah: 'senyum', bunyi: 'tepuk' },
        ] },
    ],
    gagal: [
      { latar: 'sidang', opsi: {}, lokasi: 'Ruang sidang, setahun setelah akuisisi',
        tokoh: { hakim: { di: 'hakim' }, anda: { di: 'saksi', wajah: 'cemas' }, nadine: { di: 'penggugat', wajah: 'marah' }, surya: { di: 'tergugat', wajah: 'cemas' } },
        langkah: [
          { k: 'lebar', siapa: 'hakim', teks: 'Sidang gugatan Grup Bahari Utama terhadap KAP Hantu Biru dan Rekan dibuka.', bunyi: 'palu' },
          { k: 'dekat:nadine', siapa: 'nadine', teks: 'Kami membayar tiga ratus sembilan puluh miliar untuk perusahaan yang labanya karangan.', gerak: 'tunjuk', wajah: 'marah' },
          { k: 'dekat:hakim', siapa: 'hakim', teks: 'Saudara saksi, jurnal itu ada di dokumen Anda. Mengapa tidak dilaporkan?', gerak: 'tunjuk' },
          { k: 'dekat:anda', siapa: 'anda', teks: 'Saya melihatnya, Yang Mulia. Saya mengira itu hal biasa.', gerak: 'lesu', wajah: 'cemas' },
        ] },
      { latar: 'luar', opsi: { hujan: true, papan: 'LUMBUNG FARMA' }, lokasi: 'Kantor PT Lumbung Farma Sentosa, malam itu',
        tokoh: { nadine: { di: 'tengah', gerak: 'lesu', wajah: 'cemas' } },
        langkah: [
          { k: 'lebar', siapa: 'nadine', teks: 'Kasnya diblokir, pajaknya ditagih, dan pemilik lamanya sudah di luar negeri.', gerak: 'lesu', wajah: 'cemas', bunyi: 'petir' },
        ] },
    ],
  },
  akhir: {
    sukses: { judul: 'Akuisisi dilanjutkan dengan harga yang benar', isi: 'Direksi lama ditahan atas dugaan pemalsuan laporan keuangan. Grup Bahari Utama membeli perusahaan itu seharga Rp265 miliar, bukan Rp390 miliar.' },
    gagal: { judul: 'Pembeli menggugat kantor audit Anda', isi: 'Grup Bahari Utama membayar Rp390 miliar untuk laba yang ternyata karangan. Pemilik lama menghilang, dan kantor Anda berhadapan dengan gugatan di pengadilan.' },
  },
};
