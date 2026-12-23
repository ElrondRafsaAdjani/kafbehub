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
