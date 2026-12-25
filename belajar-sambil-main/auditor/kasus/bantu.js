/*
  Alat bantu menyusun dokumen kasus.

  BENTUK SEBUAH DOKUMEN

    { id, nama, kelompok, rupa, kop, blok: [...] }

  Dokumen dengan hanyaBaca: true, misalnya surat tugas, tidak bisa diklik
  karena bukan bagian dari yang diaudit.

  Isi dokumen dipecah menjadi blok. Tiap baris, butir, dan pasangan keterangan
  di dalamnya adalah satu KOMPONEN yang bisa diklik pemain. Nama komponen
  selalu berbentuk "dokumen.baris", misalnya "neraca.tanah". Nama itulah yang
  dipakai kunci jawaban di setiap kasus.

  Baris tanpa nama tetap bisa diklik. Namanya dibuatkan dari urutannya.

  Jumlah dan saldo sengaja dihitung oleh kode, bukan diketik. Salah ketik satu
  angka saja akan terbaca pemain sebagai anomali yang tidak ada di kunci.
*/

export const jumlah = (...angka) => angka.reduce((a, b) => a + b, 0);

// Angka negatif ditulis dalam kurung, sesuai kebiasaan laporan keuangan.
export function uang(n){
  if(n === 0) return '-';
  const isi = Math.abs(n).toLocaleString('id-ID');
  return n < 0 ? `(${isi})` : isi;
}

export const baris = (id, ...sel) => ({ id, sel: sel.map(s => typeof s === 'number' ? uang(s) : s) });
export const kepala = (teks) => ({ sel: [teks], gaya: 'kepala' });
export const total = (id, ...sel) => ({ ...baris(id, ...sel), gaya: 'total' });

/*
  rata: satu huruf per kolom. k untuk rata kiri, a untuk angka rata kanan,
  t untuk rata tengah.
*/
export const tabel = (kolom, rata, isi, judul = '') => ({ tipe: 'tabel', kolom, rata, baris: isi, judul });
export const butir = (judul, ...isi) => ({ tipe: 'butir', judul, isi: isi.map(([id, teks]) => ({ id, teks })) });
export const meta = (...isi) => ({ tipe: 'meta', isi: isi.map(([id, label, nilai]) => ({ id, label, nilai })) });
export const akunT = (judul, debit, kredit) => {
  const nilai = (d) => jumlah(...d.map(x => x[3]));
  const sisi = (d) => d.map(([id, tanggal, ket, n]) => ({ id, sel: [tanggal, ket, uang(n)] }));
  return { tipe: 'akunT', judul, debit: sisi(debit), kredit: sisi(kredit), saldo: nilai(debit) - nilai(kredit) };
};

/*
  Mutasi berjalan untuk rekening koran dan buku besar. Masukan tiap baris:
  [id, tanggal, keterangan, bukti, nilai], dengan nilai negatif untuk uang
  keluar. Saldonya dihitung dari saldo awal.
*/
export function mutasi(saldoAwal, isi, tanggalAwal){
  let saldo = saldoAwal;
  const hasil = [{ id: 'awal', sel: [tanggalAwal, 'Saldo awal', '', '', '', uang(saldo)] }];
  for(const [id, tanggal, ket, bukti, nilai] of isi){
    saldo += nilai;
    hasil.push({ id, sel: [tanggal, ket, bukti, nilai > 0 ? uang(nilai) : '', nilai < 0 ? uang(-nilai) : '', uang(saldo)] });
  }
  hasil.push({ id: 'akhir', sel: ['', 'Saldo akhir', '', '', '', uang(saldo)], gaya: 'total' });
  return { baris: hasil, akhir: saldo };
}

export const KOLOM_BANK = ['Tanggal', 'Keterangan', 'Referensi', 'Masuk', 'Keluar', 'Saldo'];
export const KOLOM_BUKU = ['Tanggal', 'Keterangan', 'Bukti', 'Debit', 'Kredit', 'Saldo'];
export const RATA_MUTASI = 'kkkaaa';

/*
  Menyusun neraca, laba rugi, dan arus kas sekaligus dari daftar angkanya.

  Semua jumlah dihitung di sini, sehingga penulis kasus cukup mengisi posnya:

    neraca.aset        [[judul kelompok, [[id, nama, tahun ini, tahun lalu], ...]], ...]
    neraca.liabilitas  [[id, nama, tahun ini, tahun lalu], ...]
    neraca.ekuitas     sama seperti liabilitas
    laba               baris biasa [id, nama, ini, lalu], atau ['=', id, nama]
                       untuk mencetak jumlah berjalan sampai baris itu
    arus               { operasi, investasi, pendanaan } berisi [id, nama, nilai]

  Kas awal dan akhir diambil dari pos "kas" di neraca. Kalau tidak cocok,
  scripts/periksa-kasus.mjs yang akan melaporkannya.
*/
export function laporan({ pt, tahun = ['2025', '2024'], neraca, laba, arus }){
  const jml = (d) => [0, 1].map(i => jumlah(...d.map(x => x[2 + i])));
  const tambah = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const satuan = 'dalam jutaan rupiah', kop = (judul, sub) => ({ atas: pt, judul, sub });

  let aset = [0, 0];
  const barisAset = neraca.aset.flatMap(([judul, isi], i) => {
    const t = jml(isi); aset = tambah(aset, t);
    return [kepala(judul), ...isi.map(x => baris(...x)), ...(neraca.aset.length > 1 ? [total('jumlah' + (i + 1), 'Jumlah ' + judul.toLowerCase(), ...t)] : [])];
  });
  const liab = jml(neraca.liabilitas), ekuitas = jml(neraca.ekuitas), pasiva = tambah(liab, ekuitas);

  let jalan = [0, 0];
  const barisLaba = laba.map(x => {
    if(x[0] === '=') return total(x[1], x[2], ...jalan);
    if(x[0] === '#') return kepala(x[1]);
    jalan = tambah(jalan, [x[2], x[3]]);
    return baris(...x);
  });

  const kas = neraca.aset.flatMap(a => a[1]).find(x => x[0] === 'kas');
  let bersihKas = 0;
  const kelompok = (judul, id, isi) => { const t = jumlah(...isi.map(x => x[2])); bersihKas += t; return [kepala(judul), ...isi.map(x => baris(...x)), total(id, 'Kas dari ' + judul.toLowerCase(), t)]; };
  const barisArus = [...kelompok('Aktivitas operasi', 'operasi', arus.operasi), ...kelompok('Aktivitas investasi', 'investasi', arus.investasi), ...kelompok('Aktivitas pendanaan', 'pendanaan', arus.pendanaan)];

  const dok = (id, nama, k, isi) => ({ id, nama, kelompok: 'Laporan keuangan', rupa: 'laporan', kop: k, blok: [isi] });
  return [
    dok('neraca', 'Neraca', kop('Laporan Posisi Keuangan (Neraca)', `31 Desember ${tahun.join(' dan ')}, ${satuan}`), tabel(['', ...tahun], 'kaa', [
      ...barisAset, total('aset', 'JUMLAH ASET', ...aset), kepala('Liabilitas'), ...neraca.liabilitas.map(x => baris(...x)), total('liab', 'Jumlah liabilitas', ...liab),
      kepala('Ekuitas'), ...neraca.ekuitas.map(x => baris(...x)), total('ekuitas', 'Jumlah ekuitas', ...ekuitas), total('pasiva', 'JUMLAH LIABILITAS DAN EKUITAS', ...pasiva)])),
    dok('labarugi', 'Laba Rugi', kop('Laporan Laba Rugi', `Tahun ${tahun.join(' dan ')}, ${satuan}`), tabel(['', ...tahun], 'kaa', barisLaba)),
    dok('aruskas', 'Arus Kas', kop('Laporan Arus Kas', `Tahun ${tahun[0]}, ${satuan}`), tabel(['', tahun[0]], 'ka', [
      ...barisArus, total('naik', 'Kenaikan atau penurunan kas', bersihKas), baris('awal', 'Kas awal tahun', kas[3]), total('akhir', 'KAS AKHIR TAHUN', kas[3] + bersihKas)])),
  ];
}
