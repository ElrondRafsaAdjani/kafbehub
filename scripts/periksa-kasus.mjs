/*
  Pemeriksa kasus game Dit, Auditin Dit.

  Angka yang tidak seimbang akan terbaca pemain sebagai anomali, padahal tidak
  ada di kunci jawaban. Berkas ini memeriksa bahwa neraca seimbang, laba dan
  arus kas saling cocok, dan setiap nama komponen di kunci jawaban benar-benar
  ada di dokumennya.

  CARA MENJALANKAN SENDIRI:  node scripts/periksa-kasus.mjs
*/
import { existsSync, readFileSync } from 'node:fs';
import { STAGE, STAGE_SIAP, TINGKAT } from '../belajar-sambil-main/auditor/kasus/daftar.js';
import { daftarKomponen, nilai } from '../belajar-sambil-main/auditor/mesin.js';

const masalah = [];
const angka = (s) => {
  const t = String(s ?? '').trim();
  if(t === '-' || t === '') return 0;
  const n = Number(t.replace(/[().]/g, '').replace(',', '.'));
  return t.startsWith('(') ? -n : n;
};

for(const { nomor } of STAGE) if(!existsSync(`belajar-sambil-main/auditor/gambar/stage-${nomor}.webp`)) masalah.push(`stage ${nomor}: gambarnya belum ada`);

for(const { kasus } of STAGE_SIAP){
  const lapor = (p) => masalah.push(`${kasus.id}: ${p}`);
  const komponen = daftarKomponen(kasus);
  const kunciBaris = kasus.dokumen.flatMap(d => d.blok.flatMap(b => [...(b.baris || []), ...(b.isi || []), ...(b.debit || []), ...(b.kredit || [])].map(x => x.kunci).filter(Boolean)));
  if(new Set(kunciBaris).size !== kunciBaris.length) lapor('ada nama komponen kembar: ' + kunciBaris.filter((k, i) => kunciBaris.indexOf(k) !== i).join(', '));

  // Kunci jawaban harus menunjuk komponen yang ada, dan tidak boleh tumpang tindih.
  const dipakai = new Map();
  const periksaKunci = (k, asal) => {
    if(!komponen.has(k)) lapor(`${asal} menunjuk komponen yang tidak ada: ${k}`);
    if(dipakai.has(k)) lapor(`${k} dipakai ${dipakai.get(k)} dan ${asal}`);
    dipakai.set(k, asal);
  };
  kasus.anomali.forEach(a => a.terima.forEach(k => periksaKunci(k, 'anomali ' + a.id)));
  (kasus.netral || []).forEach(k => periksaKunci(k, 'netral'));
  Object.keys(kasus.wajar || {}).forEach(k => periksaKunci(k, 'wajar'));

  const sel = (k, i) => komponen.has(k) ? angka(komponen.get(k).sel[i]) : NaN;
  const sama = (a, b, ket) => { if(!(Math.abs(a - b) <= 0.5)) lapor(`${ket}: ${a} dan ${b}`); };
  if(komponen.has('neraca.aset')){
    for(const i of [1, 2]) sama(sel('neraca.aset', i), sel('neraca.pasiva', i), `neraca kolom ${i} tidak seimbang`);
    const dividen = komponen.has('aruskas.dividen') ? Math.abs(sel('aruskas.dividen', 1)) : 0;
    sama(sel('neraca.saldoLaba', 1) - sel('neraca.saldoLaba', 2), sel('labarugi.bersih', 1) - dividen, 'mutasi saldo laba tidak sama dengan laba dikurangi dividen');
    sama(sel('aruskas.akhir', 1), sel('neraca.kas', 1), 'kas akhir di arus kas berbeda dari neraca');
    // Umumnya 22% dari laba. Jasa konstruksi dikenai pajak final dari pendapatan,
    // dan perusahaan yang rugi tidak membayar pajak.
    const dasar = kasus.pajakFinal ? sel('labarugi.jual', 1) * kasus.pajakFinal : Math.max(0, sel('labarugi.sebelum', 1)) * 0.22;
    sama(dasar, Math.abs(sel('labarugi.pajak', 1)), 'pajak tidak sesuai tarif');
    if(komponen.has('calk.kas')){
      const angkaKas = (komponen.get('calk.kas').sel[0].match(/\d[\d.]*/g) || []).map(x => angka(x));
      if(!angkaKas.length) lapor('CALK kas tidak menyebut angka');
    }
  }
  const pasangan = {
    elektro: [['umur.neto', 5, 'neraca.piutang', 1], ['kartustok.jumlah', 3, 'neraca.persediaan', 1], ['aset.jumlah', 4, 'calk.tetap', null]],
    farma: [['umur.neto', 4, 'neraca.piutang', 1], ['aset.jumlah', 5, 'neraca.tetap', 1], ['bank.akhir', 5, 'konfirmasi.giro', 1], ['jurnal.j8842', 5, 'labarugi.bersih', 1]],
    roti: [['bukubank.akhir', 5, null, 1465000000], ['bank.akhir', 5, null, 1165000000]],
    kardus: [['kaskecil.akhir', 5, null, 4150000], ['hitung.jumlah', 2, null, 1150000], ['transfer.jumlah', 2, 'gaji.jumlah', 6]],
    beton: [['proyek.jumlah', 4, 'labarugi.jual', 1]],
    lompat: [['rinci.jumlah', 1, 'labarugi.jual', 1], ['langganan.jumlah', 2, 'rinci.langganan', 1], ['lain.jumlah', 2, 'neraca.piutangLain', 1], ['aset.jumlah', 2, null, 10100], ['proyeksi.jumlah', 1, 'labarugi.jual', 1]],
    tekstil: [['stok.jumlah', 1, 'neraca.persediaan', 1], ['beli.sentosa', 3, null, 105600]],
    tambang: [['jual.jumlah', 3, 'labarugi.jual', 1], ['alat.jumlah', 3, null, 2056000], ['bbm.jumlah', 2, null, 46980]],
    lentera: [['konsol.jumlah', 4, 'labarugi.jual', 1], ['bank.akhir', 5, 'konfirmasi.giro', 1], ['aset.jumlah', 2, null, 12000]],
    fajar: [['aset.jumlah', 5, 'neraca.tetap', 1], ['utang.jumlah', 2, 'neraca.utangUsaha', 1], ['aset.jumlah', 4, null, 89]],
  }[kasus.id] || [];
  for(const [a, i, b, k] of pasangan){
    if(b && k === null) continue;
    sama(sel(a, i), b ? sel(b, k) : k, `${a} tidak cocok dengan ${b || 'nilai yang seharusnya'}`);
  }

  // Level yang punya hint membutuhkan satu clue untuk setiap anomali.
  if(TINGKAT[kasus.tingkat].hint) kasus.anomali.filter(x => !x.clue).forEach(x => lapor(`anomali ${x.id} belum punya clue`));

  // Skor: semua benar harus 100, menandai semuanya tidak boleh lulus.
  const semuaBenar = nilai(kasus, kasus.anomali.map(a => [a.terima[0]]));
  if(semuaBenar.skor !== 100) lapor('jawaban lengkap tidak bernilai 100');
  // Ditumpuk menjadi satu temuan, dipisah per baris, dan dikelompokkan per
  // dokumen: ketiganya tidak boleh menjadi jalan pintas.
  const kunci = [...komponen.keys()], perDokumen = kasus.dokumen.map(d => kunci.filter(k => k.startsWith(d.id + '.')));
  const semua = nilai(kasus, [kunci]);
  for(const [cara, t] of [['satu temuan', [kunci]], ['satu per satu', kunci.map(k => [k])], ['per dokumen', perDokumen]]) if(nilai(kasus, t).lulus) lapor(`menandai semua baris (${cara}) masih bisa lulus`);
  const lengkap = nilai(kasus, kasus.anomali.map(a => a.terima));
  if(lengkap.skor !== 100) lapor('memakai seluruh bukti yang diterima tidak bernilai 100');

  // Tokoh dan latar di adegan diperiksa dari daftar yang ada di kode.
  const tokoh = readFileSync('belajar-sambil-main/auditor/tokoh.js', 'utf8');
  const latar = readFileSync('belajar-sambil-main/auditor/latar.js', 'utf8');
  for(const babak of Object.values(kasus.adegan).flat()){
    if(!new RegExp(`^  ${babak.latar}\\(`, 'm').test(latar)) lapor('latar tidak dikenal: ' + babak.latar);
    for(const id of new Set([...Object.keys(babak.tokoh), ...babak.langkah.map(l => l.siapa)])){
      if(!new RegExp(`^  ${id}:`, 'm').test(tokoh)) lapor('tokoh tidak dikenal: ' + id);
    }
  }
  console.log(`${String(kasus.nomor).padStart(2)}  ${kasus.klien}: ${kasus.dokumen.length} dokumen, ${komponen.size} komponen, ${kasus.anomali.length} anomali, skor jika semua ditandai ${semua.skor}`);
}

if(masalah.length){
  console.error('\nAda ' + masalah.length + ' hal yang perlu diperbaiki:\n');
  masalah.forEach(m => console.error('  - ' + m));
  process.exit(1);
}
console.log('Semua kasus sudah benar.');
