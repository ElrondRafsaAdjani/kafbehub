/*
  Aturan permainan Di Balik Angka. Berkas ini tidak menyentuh tampilan, jadi
  bisa diuji sendiri lewat scripts/periksa-kasus.mjs.

  SKOR

    skor = anomali ditemukan / (seluruh anomali + salah tandai) x 100

  Salah tandai masuk ke pembagi supaya menandai semua baris tidak pernah
  menjadi cara menang. Setiap petunjuk yang dibuka mengurangi 5 poin.
*/
export const BATAS_LULUS = 60;
export const HARGA_PETUNJUK = 5;

// Nama komponen untuk baris tanpa nama dibuat dari urutannya.
export function daftarKomponen(kasus){
  const hasil = new Map();
  for(const d of kasus.dokumen){
    let urut = 0;
    const tambah = (x, sel) => { x.kunci = `${d.id}.${x.id || 'b' + (++urut)}`; hasil.set(x.kunci, { dokumen: d, sel }); };
    for(const b of d.blok){
      if(b.tipe === 'tabel') b.baris.forEach(x => { if(x.gaya !== 'kepala') tambah(x, x.sel); });
      else if(b.tipe === 'butir') b.isi.forEach(x => tambah(x, [x.teks]));
      else if(b.tipe === 'meta') b.isi.forEach(x => tambah(x, [x.label, x.nilai]));
      else if(b.tipe === 'akunT') [...b.debit, ...b.kredit].forEach(x => tambah(x, [b.judul, ...x.sel]));
    }
  }
  return hasil;
}

export const anomaliDari = (kasus, kunci) => kasus.anomali.find(a => a.terima.includes(kunci)) || null;

export function nilai(kasus, tandai, petunjukDipakai = 0){
  const daftar = [...tandai];
  const temuan = kasus.anomali.map(a => ({ anomali: a, lewat: daftar.filter(k => a.terima.includes(k)) }));
  const benar = temuan.filter(t => t.lewat.length).length;
  const salah = daftar.filter(k => !anomaliDari(kasus, k) && !(kasus.netral || []).includes(k));
  const netral = daftar.filter(k => !anomaliDari(kasus, k) && (kasus.netral || []).includes(k));
  const jumlah = kasus.anomali.length;
  const skor = Math.max(0, Math.round(100 * benar / (jumlah + salah.length)) - HARGA_PETUNJUK * petunjukDipakai);
  return { temuan, benar, terlewat: jumlah - benar, salah, netral, jumlah, skor, lulus: skor >= BATAS_LULUS };
}
