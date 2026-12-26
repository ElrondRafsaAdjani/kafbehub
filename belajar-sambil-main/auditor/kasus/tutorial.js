/*
  Tutorial: Kedai Kopi Senja. Dua kesalahan, dituntun Si Hantu Biru.
*/
import { baris, total, tabel, butir, meta, mutasi, KOLOM_BANK, KOLOM_BUKU, RATA_MUTASI, jumlah } from './bantu.js';

const umum = {
  setor1: ['setor1', '5 Des', 'Setoran penjualan minggu 1', 'S-01', 6200000],
  setor2: ['setor2', '12 Des', 'Setoran penjualan minggu 2', 'S-02', 5900000],
  sewa:   ['sewa', '20 Des', 'Sewa tempat Desember', 'K-02', -3000000],
  setor3: ['setor3', '26 Des', 'Setoran penjualan minggu 3 dan 4', 'S-03', 11400000],
  gaji:   ['gaji', '28 Des', 'Gaji dua barista', 'K-04', -5000000],
};
const buku = mutasi(10000000, [
  umum.setor1,
  ['kopi', '8 Des', 'Beli biji kopi 40 kg', 'K-01', -8400000],
  umum.setor2, umum.sewa,
  ['servis', '22 Des', 'Servis mesin espresso', 'K-03', -2500000],
  umum.setor3, umum.gaji,
], '1 Des');
const bank = mutasi(10000000, [
  umum.setor1,
  ['kopi', '8 Des', 'Transfer ke Pemasok Biji Kopi', 'TRF', -4800000],
  umum.setor2, umum.sewa, umum.setor3, umum.gaji,
].map(([id, t, k, , n]) => [id, t, k, n > 0 ? 'SETOR' : 'TRF', n]), '1 Des');

const nota = [['nota1', '8 Des', 'Pemasok Biji Kopi', 'Biji kopi 40 kg @ Rp120.000', 4800000],
  ['nota2', '20 Des', 'Pemilik gedung', 'Sewa tempat bulan Desember', 3000000],
  ['nota3', '28 Des', 'Dua barista', 'Tanda terima gaji Desember', 5000000]];

export default {
  id: 'tutorial', nomor: 0, tingkat: 'tutorial',
  klien: 'Kedai Kopi Senja', judul: 'Hari Pertama', jenis: 'Latihan',
  ringkas: 'Kas kedai kopi terasa lebih tipis dari seharusnya. Belajar memakai meja audit bersama Si Hantu Biru.',
  tujuan: 'Pemilik kedai akan mengajak teman menjadi rekan usaha. Ia ingin memastikan catatan kasnya benar lebih dulu.',
  suasana: 'kantor',

  dokumen: [
    { id: 'tugas', nama: 'Surat Tugas', kelompok: 'Penugasan', rupa: 'surat', hanyaBaca: true,
      kop: { atas: 'KAP Hantu Biru dan Rekan', judul: 'Surat Tugas', sub: 'Latihan untuk Adit, Audit Intern baru' },
      blok: [
        meta(['klien', 'Klien', 'Kedai Kopi Senja'], ['periode', 'Periode', 'Desember 2025'], ['lingkup', 'Lingkup', 'Pencatatan kas satu bulan']),
        butir('Yang perlu dilakukan',
          ['a', 'Cocokkan setiap baris di buku kas dengan rekening koran dan nota.'],
          ['b', 'Tandai baris yang tidak cocok sebagai anomali. Ada 2 anomali yang perlu ditemukan.']),
      ] },
    { id: 'kas', nama: 'Buku Kas', kelompok: 'Pembukuan klien', rupa: 'buku',
      kop: { atas: 'Kedai Kopi Senja', judul: 'Buku Kas', sub: 'Desember 2025, dalam rupiah' },
      blok: [tabel(KOLOM_BUKU.map(k => k === 'Debit' ? 'Masuk' : k === 'Kredit' ? 'Keluar' : k), RATA_MUTASI, buku.baris)] },
    { id: 'bank', nama: 'Rekening Koran', kelompok: 'Bukti dari luar', rupa: 'bank',
      kop: { atas: 'Bank Cakrawala', judul: 'Rekening Koran', sub: 'Kedai Kopi Senja, Desember 2025, dalam rupiah' },
      blok: [tabel(KOLOM_BANK, RATA_MUTASI, bank.baris)] },
    { id: 'nota', nama: 'Kumpulan Nota', kelompok: 'Bukti dari luar', rupa: 'buku',
      kop: { atas: 'Kedai Kopi Senja', judul: 'Kumpulan Nota Pengeluaran', sub: 'Desember 2025, dalam rupiah' },
      blok: [tabel(['Tanggal', 'Penerima', 'Rincian', 'Nilai'], 'kkka', [
        ...nota.map(n => baris(...n)), total('jumlah', '', 'Jumlah nota', '', jumlah(...nota.map(n => n[4]))),
      ])] },
  ],

  anomali: [
    { id: 'tukar', clue: 'Dua digit yang bertukar tempat bisa membuat belanjaan terlihat jauh lebih mahal. Bukti dari luar jarang ikut salah ketik.',
      judul: 'Angka pembelian biji kopi tertukar',
      terima: ['kas.kopi', 'bank.kopi', 'nota.nota1'],
      penjelasan: 'Buku kas mencatat Rp8.400.000, padahal bank dan nota sama-sama menunjukkan Rp4.800.000. Angka 8 dan 4 tertukar saat dicatat, sehingga kas terlihat lebih kecil Rp3.600.000.',
      istilah: 'Kesalahan transposisi. Cara menemukannya adalah vouching, yaitu mencocokkan catatan dengan bukti aslinya.',
      arah: 'Bandingkan pembelian biji kopi di buku kas dengan rekening koran.' },
    { id: 'servis', clue: 'Uang yang benar-benar keluar selalu meninggalkan jejak di bank. Ada satu pengeluaran yang tidak punya jejak.',
      judul: 'Pengeluaran servis tanpa bukti',
      terima: ['kas.servis'],
      penjelasan: 'Servis mesin Rp2.500.000 tercatat di buku kas, tetapi uangnya tidak pernah keluar dari bank dan notanya tidak ada.',
      istilah: 'Pengeluaran fiktif, atau setidaknya pengeluaran yang belum didukung bukti.',
      arah: 'Cari pengeluaran di buku kas yang tidak punya pasangan di rekening koran.' },
  ],
  netral: ['kas.akhir', 'bank.akhir', 'nota.jumlah'],
  wajar: {},

  // Langkah tuntunan. "tunggu" adalah syarat untuk maju. Kalau pemain menandai
  // baris yang tepat dengan cara yang belum tepat, yang tampil adalah "keliru".
  tuntunan: [
    { teks: 'Sekarang kita praktik. Semua dokumen klien ada di daftar ini. Buka Buku Kas dulu.', sorot: { dokumen: 'kas' }, tunggu: { jenis: 'buka', id: 'kas' } },
    { teks: 'Setiap baris bisa diklik. Coba klik baris Beli biji kopi.', sorot: { komponen: 'kas.kopi' }, tunggu: { jenis: 'klik', id: 'kas.kopi' } },
    { teks: 'Menu ini berisi semua yang bisa dilakukan pada satu baris. Pilih salah satu warna highlight supaya baris ini mudah ditemukan lagi.', sorot: { pilih: '#menuSorot' }, tunggu: { jenis: 'sorot', id: 'kas.kopi' } },
    { teks: 'Bagus. Sekarang cocokkan dengan bukti dari luar. Buka Rekening Koran, lalu cari pembayaran biji kopi.', sorot: { dokumen: 'bank' }, tunggu: { jenis: 'buka', id: 'bank' } },
    { teks: 'Bank hanya mengeluarkan Rp4.800.000, sedangkan buku kas menulis Rp8.400.000. Angkanya tertukar. Klik barisnya, lalu pilih Tandai sebagai anomali.', sorot: { komponen: 'bank.kopi' }, tunggu: { jenis: 'tandai', anomali: 'tukar' } },
    { teks: 'Anomali 1 tercatat. Satu anomali boleh punya lebih dari satu bukti, dan baris biji kopi di Buku Kas menunjukkan masalah yang sama. Buka Buku Kas lagi.', sorot: { dokumen: 'kas' }, tunggu: { jenis: 'buka', id: 'kas' },
      lain: { bila: 'kas.kopi', teks: 'Anomali 1 tercatat. Satu anomali boleh punya lebih dari satu bukti, dan transfer biji kopi di Rekening Koran menunjukkan masalah yang sama. Buka Rekening Koran lagi.', sorot: { dokumen: 'bank' }, tunggu: { jenis: 'buka', id: 'bank' } } },
    { teks: 'Klik Beli biji kopi, lalu pilih Tambahkan ke Anomali 1. Kedua baris itu akan dihitung sebagai satu anomali, bukan dua.', sorot: { komponen: 'kas.kopi', pilih: '#menuGabung' }, tunggu: { jenis: 'gabung', anomali: 'tukar' },
      lain: { bila: 'kas.kopi', teks: 'Klik Transfer ke Pemasok Biji Kopi, lalu pilih Tambahkan ke Anomali 1. Kedua baris itu akan dihitung sebagai satu anomali, bukan dua.', sorot: { komponen: 'bank.kopi', pilih: '#menuGabung' } },
      keliru: 'Baris itu tercatat sebagai anomali terpisah, padahal masalahnya sama. Klik barisnya lagi, lalu pindahkan supaya keduanya berada di satu anomali.' },
    { teks: 'Sekarang satu anomali punya dua bukti. Masih ada satu anomali lagi. Cari pengeluaran di Buku Kas yang tidak pernah muncul di Rekening Koran, lalu tandai sebagai anomali baru.', tunggu: { jenis: 'tandai', anomali: 'servis' },
      keliru: 'Servis mesin adalah masalah yang berbeda dari biji kopi. Klik barisnya lagi, lalu pilih Jadikan anomali baru.' },
    { teks: 'Kedua anomali sudah ditemukan. Tekan Submit report untuk menyerahkan laporan.', sorot: { pilih: '#tombolSubmit' }, tunggu: { jenis: 'submit' } },
  ],

  adegan: {
    pembuka: [
      { latar: 'kantor', opsi: { waktu: 'siang', burung: true }, lokasi: 'KAP Hantu Biru dan Rekan, Senin pukul 08.00',
        tokoh: { ratna: { di: 'depan' }, adit: { di: 'samping' } },
        langkah: [
          { k: 'lebar', siapa: 'ratna', teks: 'Selamat pagi, Adit. Selamat datang di KAP Hantu Biru dan Rekan. Saya Ratna, manajermu di sini.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Selamat pagi, Bu Ratna. Saya siap belajar.', wajah: 'senyum' },
          { k: 'dekat:ratna', siapa: 'ratna', teks: 'Tugas pertamanya kecil saja. Pemilik Kedai Kopi Senja merasa uang kasnya lebih tipis dari seharusnya.', gerak: 'pikir' },
          { k: 'burung', siapa: 'burung', teks: 'Tenang, Dit, saya temani. Kita cocokkan catatannya dengan bukti, satu baris demi satu baris.' },
        ] },
    ],
    sukses: [
      { latar: 'toko', opsi: { jenis: 'kopi', papan: 'KEDAI KOPI SENJA', waktu: 'siang' }, lokasi: 'Kedai Kopi Senja, dua hari kemudian',
        tokoh: { laras: { di: 'kasir' }, adit: { di: 'pelanggan' } },
        langkah: [
          { k: 'lebar', siapa: 'laras', teks: 'Jadi kopinya salah catat, dan servis mesin itu memang tidak pernah terjadi?', wajah: 'kaget' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Betul, Bu. Setelah dikoreksi, saldo buku kas sama persis dengan saldo di bank.', gerak: 'jelaskan', wajah: 'senyum' },
          { k: 'dekat:laras', siapa: 'laras', teks: 'Sekarang saya berani mengajak rekan usaha. Kopi hari ini gratis untuk Mas Adit.', gerak: 'angkat', wajah: 'senyum', bunyi: 'tepuk' },
        ] },
    ],
    gagal: [
      { latar: 'toko', opsi: { jenis: 'kopi', papan: 'KEDAI KOPI SENJA', waktu: 'siang' }, lokasi: 'Kedai Kopi Senja, dua hari kemudian',
        tokoh: { laras: { di: 'kasir' }, adit: { di: 'pelanggan' } },
        langkah: [
          { k: 'lebar', siapa: 'laras', teks: 'Mas Adit, saldo buku kasnya masih belum sama dengan bank. Berarti ada yang terlewat, ya?', wajah: 'cemas', gerak: 'pikir' },
          { k: 'dekat:adit', siapa: 'adit', teks: 'Maaf, Bu. Saya periksa ulang dari awal.', gerak: 'lesu', wajah: 'cemas' },
        ] },
    ],
  },
  akhir: {
    sukses: { judul: 'Kedai siap menerima rekan usaha', isi: 'Buku kas Kedai Kopi Senja dikoreksi dan saldonya sama dengan bank. Pemiliknya melanjutkan rencana mengajak rekan usaha.' },
    gagal: { judul: 'Saldo kas masih belum cocok', isi: 'Buku kas belum sama dengan rekening koran, sehingga pemilik kedai menunda rencananya. Coba periksa sekali lagi.' },
  },
};
