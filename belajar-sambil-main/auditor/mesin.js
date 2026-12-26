/*
  Aturan permainan Dit, Auditin Dit. Berkas ini tidak menyentuh tampilan, jadi
  bisa diuji sendiri lewat scripts/periksa-kasus.mjs.

  ISTILAH

    bukti   satu baris dokumen yang ditandai pemain
    temuan  satu anomali menurut pemain, didukung satu bukti atau lebih

  SKOR

    skor = anomali ditemukan / (seluruh anomali + salah tandai) x 100

  Temuan yang seluruh buktinya keliru dihitung satu kesalahan, berapa pun
  buktinya. Bukti keliru yang terselip di temuan yang benar dihitung satu per
  satu. Tanpa aturan kedua itu, pemain cukup menumpuk semua baris menjadi satu
  temuan untuk mendapat nilai penuh.

  Pengelompokan bukti sengaja tidak memengaruhi skor. Temuan yang terpecah dua
  atau tercampur dijelaskan di halaman hasil, bukan dihukum.

  Setiap hint mengurangi 5 poin, kecuali di Tutorial.
*/
export const BATAS_LULUS = 60;
export const HARGA_HINT = 5;
export const hargaHint = (kasus) => kasus.tingkat === 'tutorial' ? 0 : HARGA_HINT;

// Nama komponen untuk baris tanpa nama dibuat dari urutannya.
export function daftarKomponen(kasus){
  const hasil = new Map();
  for(const d of kasus.dokumen.filter(x => !x.hanyaBaca)){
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

// temuan: larik berisi larik kunci bukti, misalnya [['kas.kopi', 'bank.kopi']].
export function nilai(kasus, temuan, hintDipakai = 0){
  const netral = kasus.netral || [];
  const isi = temuan.map((bukti, i) => {
    const kena = [...new Set(bukti.map(k => anomaliDari(kasus, k)).filter(Boolean))];
    return { nomor: i + 1, bukti, kena, keliru: bukti.filter(k => !anomaliDari(kasus, k) && !netral.includes(k)) };
  });
  const anomali = kasus.anomali.map(a => {
    const dari = isi.filter(t => t.kena.includes(a));
    return { anomali: a, bukti: dari.flatMap(t => t.bukti.filter(k => a.terima.includes(k))), nomor: dari.map(t => t.nomor) };
  });
  const salah = isi.flatMap(t => !t.keliru.length ? [] : t.kena.length ? t.keliru.map(k => ({ nomor: t.nomor, bukti: [k], terselip: true })) : [{ nomor: t.nomor, bukti: t.keliru, terselip: false }]);
  // Temuan yang isinya hanya baris terdampak: tidak salah, tetapi belum cukup.
  const kurang = isi.filter(t => !t.kena.length && !t.keliru.length);
  const benar = anomali.filter(a => a.bukti.length).length, jumlah = kasus.anomali.length;
  const skor = Math.max(0, Math.round(100 * benar / (jumlah + salah.length)) - hargaHint(kasus) * hintDipakai);
  return { anomali, benar, terlewat: jumlah - benar, salah, kurang, tercampur: isi.filter(t => t.kena.length > 1), jumlah, skor, lulus: skor >= BATAS_LULUS };
}

// Satu sampai tiga bintang, dipakai di halaman pilih stage dan hasil.
export const bintang = (skor) => skor >= 100 ? 3 : skor >= 80 ? 2 : skor >= BATAS_LULUS ? 1 : 0;
