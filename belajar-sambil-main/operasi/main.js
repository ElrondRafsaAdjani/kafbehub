/*
  Serve Please!: alur permainan dan seluruh tampilannya.

  URUTAN SATU STAGE

    1. susun   menata alat di lantai, waktunya belum berjalan
    2. hitung  hitungan mundur tiga detik
    3. main    karakter bekerja, waktu berjalan
    4. hasil   bintang, saran, dan konsep yang baru dipakai

  PENYIMPANAN

  Bintang dan waktu terbaik lewat KafbeStorage, sama seperti game lain. Layout
  dan pengaturan disimpan di localStorage device ini. Layout TIDAK dihapus saat
  stage selesai atau diulang, hanya lewat tombol Reset layout. Tidak ada data
  yang dikirim ke server.
*/
import { STAGE, TINGKAT } from './stage.js';
import { hitungCPM, batasBintang, bintangUntuk } from './cpm.js';
import { alasanTolak, alatStage, periksaLayout, masalahDepan, rapikanLayout, tapak, daftarBarang } from './tata.js';
import { Simulasi } from './simulasi.js';
import { Kontrol } from './kontrol.js';
import { el, ikon, bintang, desimal, kecil, diagramJaringan, halamanHasil } from './hasil.js';
import { PERKAKAS } from './alat.js';
import * as Suara from './suara.js';

const $ = (id) => document.getElementById(id);
const KUNCI_ATUR = 'kafbe_operasi_atur', KUNCI_LAYOUT = 'kafbe_operasi_layout';
// Dinyalakan pengurus dari tab Kunci Jawaban di /adminkafbe untuk menguji stage.
const KUNCI_UJI = 'kafbe_operasi_uji';
const baca = (k) => { try{ return JSON.parse(localStorage.getItem(k)) || null; }catch(e){ return null; } };
const simpan = (k, v) => { try{ v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const jeda = (ms) => new Promise(r => setTimeout(r, ms));
const idBintang = (s) => 'operasi-bintang-' + s.id, idWaktu = (s) => 'operasi-waktu-' + s.id;

const angkaVolume = (v, bawaan) => Number.isFinite(Number(v ?? NaN)) ? Math.max(0, Math.min(100, Math.round(Number(v)))) : bawaan;
const tersimpan = baca(KUNCI_ATUR) || {};
const atur = { kontrol: ['otomatis', 'keyboard', 'joystick'].includes(tersimpan.kontrol) ? tersimpan.kontrol : 'otomatis', sfx: angkaVolume(tersimpan.sfx, 70), ambiance: angkaVolume(tersimpan.ambiance, 60), aliran: tersimpan.aliran === true };
const simpanAtur = () => simpan(KUNCI_ATUR, atur);

// Keadaan permainan. Diekspor supaya bisa diperiksa dari Console saat menguji.
export const G = { fase: 'menu', stage: null, layout: {}, sim: null, dunia: null, cpm: null, pandu: false };
let ikonAlat = new Map(), ikonBarang = new Map(), tanda = new Map(), lama = 0, jamBunyi = 0, lewatTiga = false, tangga = 0;

/* ============================================================
   1. Menu utama
   ============================================================ */

const nilaiBintang = (s) => KafbeStorage.getBest(idBintang(s));
/*
  Stage yang ditutup pengurus dari tab Game di /adminkafbe. Bagi pemain stage
  itu Coming Soon dan dilewati saat menentukan stage berikutnya.
*/
let ditutup = [];
const comingSoon = (s) => ditutup.includes(s.id) && baca(KUNCI_UJI) !== true;
const tersedia = () => STAGE.filter(s => !comingSoon(s));
async function terbuka(s){
  const daftar = tersedia(), i = daftar.indexOf(s);
  if(i < 0) return false;
  return i === 0 || baca(KUNCI_UJI) === true || await nilaiBintang(s) > 0 || await nilaiBintang(daftar[i - 1]) > 0;
}

async function gambarMenu(){
  $('modeUji').hidden = baca(KUNCI_UJI) !== true;
  const data = [];
  for(const s of STAGE) data.push({ s, buka: await terbuka(s), n: Math.min(3, await nilaiBintang(s)), waktu: await KafbeStorage.getBest(idWaktu(s)) / 10 });
  const siap = data.filter(d => !comingSoon(d.s)), nanti = STAGE.length - siap.length, total = siap.reduce((a, d) => a + d.n, 0), selesai = siap.filter(d => d.n).length;
  $('rekapStage').textContent = `${selesai} dari ${siap.length} stage selesai, ${total} dari ${siap.length * 3} bintang` + (nanti ? `. ${nanti} stage Coming Soon` : '');
  $('daftarStage').replaceChildren(...data.map(({ s, buka, n, waktu }) => {
    const gambar = el('div', { kelas: 'ok-gambar' }, el('img', { src: `operasi/gambar/stage-${s.nomor}.webp`, alt: '', width: 640, height: 360, loading: 'lazy' }), el('span', { kelas: 'ok-level ' + s.tingkat }, TINGKAT[s.tingkat].nama), buka ? bintang(n) : comingSoon(s) ? null : el('span', { kelas: 'ok-gembok' }, ikon('ik-kunci')));
    if(comingSoon(s)) return el('li', { kelas: 'ok-stage kunci' }, gambar, el('div', { kelas: 'ok-stage-isi' }, el('p', { kelas: 'ok-nomor' }, `Stage ${s.nomor}`), el('h3', {}, s.judul), el('span', { kelas: 'ok-lencana-nanti' }, 'Coming Soon')));
    const sebelum = siap[siap.findIndex(d => d.s === s) - 1];
    return el('li', { kelas: 'ok-stage ' + (buka ? 'buka' : 'kunci') }, gambar, el('div', { kelas: 'ok-stage-isi' }, el('p', { kelas: 'ok-nomor' }, `Stage ${s.nomor}`), el('h3', {}, s.judul),
      el('p', { kelas: 'ok-rekor' }, !buka ? `Selesaikan Stage ${sebelum.s.nomor} untuk membuka` : waktu ? `Rekor Anda ${desimal(waktu)} detik` : `${s.aktivitas.length} aktivitas`),
      buka ? el('button', { type: 'button', kelas: 'ok-tombol' + (n ? '' : ' emas'), 'aria-label': `${n ? 'Main lagi' : 'Mulai'} Stage ${s.nomor}, ${s.judul}`, saat: { click: () => bukaStage(s) } }, ikon('ik-main'), n ? 'Main lagi' : 'Mulai') : null));
  }));
  const berikut = data.find(d => d.buka && !d.n) || data.find(d => d.buka && d.n < 3);
  $('aksiUtama').replaceChildren(berikut ? el('button', { type: 'button', kelas: 'ok-tombol emas besar', saat: { click: () => bukaStage(berikut.s) } }, ikon('ik-main'), berikut.n ? `Kejar tiga bintang di Stage ${berikut.s.nomor}` : `Mulai Stage ${berikut.s.nomor}`) : el('p', { kelas: 'ok-tamat' }, !siap.length ? 'Semua stage masih Coming Soon. Silakan kembali beberapa saat lagi.' : nanti ? 'Semua stage yang tersedia sudah tiga bintang. Stage lainnya Coming Soon.' : 'Semua stage sudah tiga bintang. Kejar rekor waktu Anda sendiri.'));
}

/* ============================================================
   2. Membuka dan menutup permainan
   ============================================================ */

const tirai = async (tutup) => { $('tirai').classList.toggle('tutup', tutup); await jeda(tutup ? 380 : 60); };

async function siapkanDunia(){
  if(G.dunia) return true;
  try{ const { Dunia } = await import('./dunia.js'); G.dunia = new Dunia($('kanvas')); return true; }
  catch(e){ console.warn('Dunia 3D tidak bisa dibuka.', e); return false; }
}
/*
  Smartphone kadang mengambil kembali memori grafis dari halaman yang lama
  ditinggalkan. Dunia 3D-nya dibangun ulang tanpa mengganggu permainan.
*/
$('kanvas').addEventListener('webglcontextlost', (e) => { e.preventDefault(); if(G.fase === 'main' || G.fase === 'hitung') bukaPengaturan(); });
$('kanvas').addEventListener('webglcontextrestored', () => {
  if(!G.dunia) return;
  const { sim, susun, sisi } = G.dunia, Dunia = G.dunia.constructor;
  G.dunia = new Dunia($('kanvas'));
  if(G.stage){ G.dunia.muat(G.stage); Object.assign(G.dunia, { sim, susun, sisi }); }
});

async function bukaStage(s){
  Suara.siapkan(); Suara.bunyi('klik');
  $('game').hidden = false; $('tirai').classList.add('tutup');
  document.documentElement.classList.add('ok-terkunci-gulir');
  for(const e of document.body.children) if(e.id !== 'game' && e.tagName !== 'SCRIPT' && e.tagName !== 'DIALOG') e.inert = true;
  await jeda(330);
  if(!await siapkanDunia()){ await keMenu(); return tanya('Browser ini belum mendukung', 'Game ini membutuhkan WebGL2. Coba perbarui browser Anda, atau buka lewat Chrome, Edge, atau Safari versi terbaru.', 'Mengerti'); }
  G.stage = s; G.cpm = hitungCPM(s.aktivitas);
  G.dunia.muat(s);
  ikonAlat = new Map(s.alat.map(a => [a.id, G.dunia.potretAlat(a)]));
  ikonBarang = new Map();
  for(const a of s.aktivitas) if(a.hasil && !ikonBarang.has(a.hasil.model)) ikonBarang.set(a.hasil.model, G.dunia.potretBarang(a.hasil.model));
  G.layout = rapikanLayout(s, (baca(KUNCI_LAYOUT) || {})[s.id]);
  G.pandu = s.nomor === 1 && !await nilaiBintang(s);
  Suara.suasana(s.tempat);
  $('atasStage').textContent = `Stage ${s.nomor}`; $('atasJudul').textContent = s.judul;
  const b = batasBintang(G.cpm.waktu);
  $('target').replaceChildren(...[[3, b.tiga], [2, b.dua]].map(([n, d]) => el('div', {}, el('dt', {}, bintang(n)), el('dd', {}, `${d} detik`))));
  mulaiSusun();
  jalankan();
  await jeda(120);
  tirai(false);
  const cerita = () => { if(!G.pandu && G.fase === 'susun') kabari(s.cerita, null, 6500); };
  if(anjurkanPutar()) $('putarLayar').addEventListener('close', cerita, { once: true }); else cerita();
}

/*
  Di smartphone yang dipegang tegak, pemain dianjurkan memutar layarnya. Browser
  di iPhone tidak mengizinkan situs memutar layar sendiri, jadi cukup dianjurkan.
  Muncul sekali setiap halaman dibuka, dan tertutup sendiri begitu diputar.
*/
const smartphoneTegak = matchMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 600px)');
let sudahDianjurkan = false;
function anjurkanPutar(){
  if(sudahDianjurkan || !smartphoneTegak.matches) return false;
  sudahDianjurkan = true; $('putarLayar').showModal();
  return true;
}
smartphoneTegak.addEventListener('change', () => { if(!smartphoneTegak.matches && $('putarLayar').open) $('putarLayar').close(); });
$('putarLewati').addEventListener('click', () => $('putarLayar').close());

async function keMenu(){
  for(const d of ['pengaturan', 'putarLayar']) if($(d).open) $(d).close();
  await tirai(true);
  G.fase = 'menu'; G.sim = null; kontrol.nyalakan(false);
  Suara.suasana(''); Suara.jeda(false);
  $('game').hidden = true; $('tirai').classList.remove('tutup');
  document.documentElement.classList.remove('ok-terkunci-gulir');
  for(const e of document.body.children) e.inert = false;
  await gambarMenu();
  $('judulStage').scrollIntoView({ block: 'start' });
}

/* Bagian layar mana saja yang tampil di setiap fase. */
function aturFase(f){
  G.fase = f;
  const main = f === 'main' || f === 'hitung';
  $('game').dataset.fase = f;
  $('panelSusun').hidden = f !== 'susun'; $('tugas').hidden = !main; $('kotakWaktu').hidden = !main && f !== 'usai'; $('target').hidden = f !== 'susun';
  $('petunjuk').hidden = true; $('siapAmbil').replaceChildren(); $('hasil').hidden = f !== 'hasil'; $('aksiAlat').hidden = $('putarDekat').hidden = true; $('hitung').hidden = f !== 'hitung'; $('pandu').hidden = true; $('tanda').hidden = f === 'hasil' || f === 'usai';
  kontrol.nyalakan(f === 'main'); tampilKendali(); ukurSisi(true);
}

// Panel menutupi sebagian layar, jadi kamera diberi tahu sisa ruangnya.
function ukurSisi(){
  if(!G.dunia || G.fase === 'menu') return;
  const P = $('panggung').getBoundingClientRect(), atas = document.querySelector('.ok-atas').getBoundingClientRect().bottom - P.top, sisi = { kiri: 8, kanan: 8, atas: atas + 6, bawah: 10 };
  const panel = G.fase === 'susun' ? $('panelSusun') : $('tugas');
  if(!panel.hidden){
    const r = panel.getBoundingClientRect(), mendatar = r.width > P.width * 0.6;
    if(!mendatar) sisi.kiri = r.right - P.left + 8; else if(r.top > P.height / 2) sisi.bawah = P.bottom - r.top + 6; else sisi.atas = r.bottom - P.top + 6;
  }
  // Panduan Stage 1 menempati lebar penuh di layar tegak, jadi ikut dihitung.
  if(!$('pandu').hidden){
    const tegak = P.height > P.width;
    $('pandu').style.top = tegak && !$('tugas').hidden ? $('tugas').getBoundingClientRect().bottom - P.top + 8 + 'px' : '';
    if(tegak) sisi.atas = $('pandu').getBoundingClientRect().bottom - P.top + 8;
  }
  if(G.fase === 'susun' && getComputedStyle($('isiAlat')).position === 'fixed' && $('rak').children.length) sisi.bawah = P.bottom - $('rak').getBoundingClientRect().top + 8;
  // Tombol sentuh berjajar di bawah pada layar tegak, dan di kanan pada layar mendatar.
  if(G.fase !== 'susun' && !$('kendali').hidden){ if(P.height > P.width) sisi.bawah = 150; else sisi.kanan = 122; }
  $('game').style.setProperty('--tepi-bawah', Math.round(sisi.bawah) + 'px'); $('game').style.setProperty('--tepi-atas', Math.round(sisi.atas) + 'px'); $('game').style.setProperty('--tepi-kiri', Math.round(sisi.kiri) + 'px');
  G.dunia.aturSisi(sisi);
}

/* ============================================================
   3. Fase layout
   ============================================================ */

const S = { layout: {}, seret: null, pilih: null, aliran: null, masalah: null };
let genggam = null;

function mulaiSusun(){
  G.sim = null; G.dunia.sim = null; G.dunia.akhir = 0; G.dunia.partikel = [];
  Object.assign(S, { layout: G.layout, seret: null, pilih: null, aliran: null, masalah: null });
  G.dunia.susun = S;
  buatTanda(G.stage.alat); aturFase('susun'); pilihTab('Alat');
  gambarTabel(); segarkanSusun();
  Suara.musik('susun'); Suara.jeda(false);
}

function simpanLayout(){ const semua = baca(KUNCI_LAYOUT) || {}; semua[G.stage.id] = G.layout; simpan(KUNCI_LAYOUT, semua); }

/*
  Aktivitas tangan harus ditunggui karakter, sedangkan aktivitas mesin bisa
  ditinggal. Tandanya sama di daftar, di atas alat, dan di petunjuk.
*/
const CARA = { tangan: ['ik-tangan', 'Harus ditunggui'], mesin: ['ik-robot', 'Bisa ditinggal'] };
// tanpaTeks dipakai kalau artinya sudah tertulis di sebelahnya, supaya pembaca
// layar tidak membacanya dua kali.
const tandaCara = (cara, tanpaTeks) => el('span', { kelas: 'ok-cara-tanda ' + cara, title: CARA[cara][1] }, ikon(CARA[cara][0]), tanpaTeks ? null : el('span', { kelas: 'sr-only' }, CARA[cara][1]));
const legendaCara = (jenis, kelas) => el(jenis, { kelas }, ['tangan', 'mesin'].map(c => el('span', {}, el('span', { kelas: 'ok-cara-tanda ' + c }, ikon(CARA[c][0])), CARA[c][1])));

function gambarTabel(){
  $('legendaTabel').replaceChildren(...legendaCara('p').childNodes);
  $('tabelAktivitas').replaceChildren(...G.stage.aktivitas.map(a => el('tr', {}, el('th', { scope: 'row' }, el('span', { kelas: 'ok-kode-tugas' }, a.id)),
    el('td', {}, el('b', {}, a.nama), el('span', { kelas: 'ok-sub' }, tandaCara(a.cara), alatStage(G.stage, a.alat).nama)),
    el('td', { kelas: 'syarat' }, a.syarat.length ? a.syarat.join(', ') : '-'), el('td', { kelas: 'angka' }, String(a.detik)))));
}

function segarkanSusun(){
  const st = G.stage, cek = periksaLayout(st, G.layout), rak = st.alat.filter(a => !a.tetap && !G.layout[a.id]);
  S.aliran = atur.aliran ? cek.aliran : null; S.masalah = cek.masalah;
  $('rak').replaceChildren(...rak.map(a => {
    const sifat = a.butuh === 'air' ? 'Perlu keran air' : a.butuh === 'listrik' ? 'Perlu panel listrik' : (a.jauhi || []).length ? 'Butuh jarak aman' : '';
    const dipakai = st.aktivitas.filter(x => x.alat === a.id).map(x => x.id).join(', ');
    return el('button', { type: 'button', kelas: 'ok-kartu-alat' + (genggam?.id === a.id ? ' terpilih' : ''), 'data-alat': a.id, 'aria-label': `${a.nama}, ${dipakai ? 'untuk aktivitas ' + dipakai : 'tidak dipakai aktivitas mana pun'}. ${sifat}` }, el('img', { src: ikonAlat.get(a.id), alt: '', width: 72, height: 72, draggable: 'false' }), el('b', {}, a.nama), el('span', { kelas: 'ok-pakai' }, dipakai ? `Untuk ${dipakai}` : 'Tidak dipakai'), sifat ? el('small', { kelas: a.butuh || 'jarak' }, sifat) : null);
  }));
  $('rakKosong').hidden = rak.length > 0;
  $('sisaAlat').textContent = rak.length ? String(rak.length) : '';
  $('tombolMulai').disabled = !cek.siap;
  $('tombolReset').disabled = !Object.keys(G.layout).length;
  $('tombolAliran').setAttribute('aria-pressed', String(atur.aliran));
  const pesan = cek.belum.length ? `${cek.belum.length} alat yang dibutuhkan belum dipasang.` : cek.buntu.length ? `${cek.buntu[0].nama}: ${kecil(cek.masalah.get(cek.buntu[0].id))}. Putar atau pindahkan alatnya` + (cek.buntu.length > 1 ? `, begitu juga ${cek.buntu.length - 1} alat lain.` : '.') : `Total jarak angkut ${desimal(cek.angkut, 0)} petak.`;
  // Di layar tegak target bintangnya tidak muat di kepala, jadi ditulis di sini.
  $('angkut').replaceChildren(pesan, el('span', {}, ` Tiga bintang: ${batasBintang(G.cpm.waktu).tiga} detik.`));
  $('angkut').classList.toggle('bahaya', !cek.belum.length && cek.buntu.length > 0);
  for(const [id, t] of tanda){
    const a = alatStage(st, id), m = cek.masalah.get(id) || '';
    t.akar.hidden = !(a.tetap || G.layout[id]) || S.seret?.id === id;
    if(t.kunci !== 'm' + m){ t.kunci = 'm' + m; t.isi.replaceChildren(...(m ? [el('span', { kelas: 'ok-peringatan' }, ikon('ik-peringatan'), m)] : [])); }
  }
  tampilAksi(); pandu();
}
/* Papan aksi untuk alat yang dipilih atau sedang dipegang. */
const NAMA_ARAH = ['bawah', 'kiri', 'atas', 'kanan'];
// Kamera berputar di layar tegak, jadi arahnya disebut menurut layar pemain.
const arahLayar = (putar) => NAMA_ARAH[(putar + (G.dunia.tegak ? 3 : 0)) % 4];
function tampilAksi(){
  const pegang = genggam && !genggam.calon, id = pegang ? genggam.id : S.pilih;
  $('aksiAlat').hidden = !id || pegang && !S.seret; $('putarDekat').hidden = !S.pilih || !!pegang;
  if(!id) return;
  const nama = alatStage(G.stage, id).nama, putar = pegang ? genggam.putar : G.layout[id][2] || 0, m = pegang ? S.seret?.masalah : S.masalah?.get(id);
  $('aksiAlatNama').textContent = nama; $('aksiAlatArah').textContent = m || `Menghadap ${arahLayar(putar)}`;
  $('aksiAlat').classList.toggle('bahaya', !!m); $('alatLepas').hidden = !!pegang;
  $('putarDekat').setAttribute('aria-label', `Putar ${nama}, sekarang menghadap ${arahLayar(putar)}`);
}

function pilihTab(nama){
  for(const t of ['Alat', 'Aktivitas']){ const ya = t === nama; $('tab' + t).setAttribute('aria-selected', String(ya)); $('isi' + t).classList.toggle('tampil', ya); }
}

/*
  Memindahkan alat. Bisa diseret langsung, atau dipilih dulu lalu petaknya
  diklik. Cara kedua lebih mudah di layar sentuh yang kecil.
*/
function angkatAlat(id, letak, asal){
  const a = alatStage(G.stage, id);
  // Alat baru menghadap pemain. Arahnya menyesuaikan sendiri kalau tertutup,
  // sampai pemain memutarnya dengan tangan.
  genggam = { id, asal, otomatis: !letak, putar: letak ? letak[2] || 0 : putarAwal(), letakLama: letak || null, titik: [Math.floor(a.w / 2), 0] };
  S.pilih = null; $('aksiAlat').hidden = true;
  if(letak){ delete G.layout[id]; S.seret = { id, letak: [...letak], sah: true }; }
  Suara.bunyi('angkat');
}
const putarAwal = () => G.dunia.tegak ? 1 : 0;
// Arah pertama yang sah dan depannya terbuka. Jika tidak ada, arah pertama yang sah.
function pilihArah(id, letakUntuk){
  const awal = putarAwal();
  let cadangan = null;
  for(const n of [0, 1, 3, 2]){
    const l = letakUntuk((awal + n) % 4);
    if(!l || alasanTolak(G.stage, G.layout, id, l)) continue;
    if(!masalahDepan(G.stage, { ...G.layout, [id]: l }, id)) return l;
    cadangan ||= l;
  }
  return cadangan;
}
function letakDi(cx, cy){
  const P = $('panggung').getBoundingClientRect(), t = G.dunia.keLantai(cx - P.left, cy - P.top);
  if(!t) return null;
  const a = alatStage(G.stage, genggam.id), untuk = (putar) => { const k = tapak(a, [0, 0, putar]); return [Math.round(t[0] - k.w / 2), Math.round(t[1] - k.d / 2), putar]; };
  if(genggam.otomatis) genggam.putar = pilihArah(genggam.id, untuk)?.[2] ?? putarAwal();
  return untuk(genggam.putar);
}
function arahkan(cx, cy){
  const l = letakDi(cx, cy), [lebar, dalam] = G.stage.kisi;
  if(!l || l[0] < -1.5 || l[1] < -1.5 || l[0] > lebar + 0.5 || l[1] > dalam + 0.5){ S.seret = null; genggam.alasan = 'Lepaskan alat di atas lantai kerja.'; return; }
  const alasan = alasanTolak(G.stage, G.layout, genggam.id, l);
  if(!S.seret || S.seret.id !== genggam.id) S.seret = { id: genggam.id, letak: l, sah: !alasan };
  if(S.seret.letak.join() !== l.join()) Suara.bunyi('klik');
  S.seret.letak = l; S.seret.sah = !alasan; genggam.alasan = alasan; S.seret.masalah = alasan ? '' : masalahDepan(G.stage, { ...G.layout, [genggam.id]: l }, genggam.id);
  tampilAksi();
}
function taruhAlat(){
  const { id } = genggam;
  if(S.seret && S.seret.sah){
    G.layout[id] = S.seret.letak; S.seret = null; genggam = null;
    Suara.bunyi('pasang'); G.dunia.sentak(id, 1.4);
    const k = tapak(alatStage(G.stage, id), G.layout[id]);
    G.dunia.tabur('debu', k.x + k.w / 2, 0.06, k.z + k.d / 2, 9);
    simpanLayout(); segarkanSusun(); pilihAlat(id);
    return true;
  }
  Suara.bunyi('tolak');
  if(genggam.alasan) kabari(genggam.alasan);
  return false;
}
function batalkan(){
  if(!genggam) return;
  if(genggam.letakLama) G.layout[genggam.id] = genggam.letakLama;
  genggam = null; S.seret = null; segarkanSusun();
}
function pilihAlat(id){
  S.pilih = id; tampilAksi();
}

function pasangSusun(){
  // Dari rak
  $('rak').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-alat]');
    if(!b || e.button > 0) return;
    if(genggam) batalkan();
    if($('kabarAksi').hidden) $('kabar').hidden = true;
    angkatAlat(b.dataset.alat, null, 'rak');
    genggam.jari = e.pointerId; genggam.mulai = [e.clientX, e.clientY];
    for(const x of $('rak').children) x.classList.toggle('terpilih', x.dataset.alat === b.dataset.alat);
    if(b.hasPointerCapture?.(e.pointerId)) b.releasePointerCapture(e.pointerId);
  });
  // Keyboard: Enter pada kartu langsung menaruh alat di petak kosong pertama.
  $('rak').addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-alat]');
    if(!b || e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const [lebar, dalam] = G.stage.kisi;
    for(let z = 1; z <= dalam; z++) for(let x = 1; x <= lebar; x++){
      const l = pilihArah(b.dataset.alat, (putar) => [x % lebar, z % dalam, putar]);
      if(!l || masalahDepan(G.stage, { ...G.layout, [b.dataset.alat]: l }, b.dataset.alat)) continue;
      G.layout[b.dataset.alat] = l; Suara.bunyi('pasang'); simpanLayout(); segarkanSusun(); pilihAlat(b.dataset.alat); $('kanvas').focus({ preventScroll: true });
      return;
    }
    kabari('Tidak ada petak kosong yang cocok untuk alat ini.');
  });

  const kanvas = $('panggung');
  kanvas.addEventListener('pointerdown', (e) => {
    if(G.fase !== 'susun' || e.button > 0) return;
    // Pesan cerita ditutup begitu pemain mulai menata, supaya lantainya terlihat.
    if($('kabarAksi').hidden) $('kabar').hidden = true;
    if(genggam){ genggam.jari = e.pointerId; arahkan(e.clientX, e.clientY); segarkanTandaSeret(); return; }
    const id = alatDiLayar(e.clientX, e.clientY);
    if(!id){ pilihAlat(null); return; }
    if(alatStage(G.stage, id).tetap){ pilihAlat(null); kabari(`${alatStage(G.stage, id).nama} sudah terpasang permanen di lantai.`); return; }
    genggam = { calon: id, jari: e.pointerId, mulai: [e.clientX, e.clientY] };
  });
  window.addEventListener('pointermove', (e) => {
    if(G.fase !== 'susun' || !genggam || genggam.jari !== undefined && genggam.jari !== e.pointerId) return;
    if(genggam.calon){
      if(Math.hypot(e.clientX - genggam.mulai[0], e.clientY - genggam.mulai[1]) < 7) return;
      const { calon, jari } = genggam;
      angkatAlat(calon, G.layout[calon], 'lantai'); genggam.jari = jari; segarkanSusun();
    }
    const r = $('panelSusun').getBoundingClientRect(), diPanel = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if(diPanel){ if(S.seret){ S.seret = null; segarkanTandaSeret(); tampilAksi(); } return; }
    arahkan(e.clientX, e.clientY); segarkanTandaSeret();
  });
  window.addEventListener('pointerup', (e) => {
    if(G.fase !== 'susun' || !genggam || genggam.jari !== e.pointerId) return;
    if(genggam.calon){ const id = genggam.calon; genggam = null; pilihAlat(S.pilih === id ? null : id); Suara.bunyi('klik'); return; }
    const bergerak = genggam.mulai && Math.hypot(e.clientX - genggam.mulai[0], e.clientY - genggam.mulai[1]) > 9, r = $('panelSusun').getBoundingClientRect();
    const diPanel = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if(genggam.asal === 'rak' && diPanel && !bergerak){ genggam.jari = undefined; genggam.mulai = null; kabari('Klik petak di lantai untuk menaruhnya.'); return; }
    if(diPanel){
      // Alat dari lantai yang dilepas di atas panel kembali ke rak.
      if(genggam.asal === 'lantai'){ genggam = null; S.seret = null; simpanLayout(); Suara.bunyi('taruh'); segarkanSusun(); } else batalkan();
      return;
    }
    if(!taruhAlat()){ if(genggam.asal === 'lantai') batalkan(); else { S.seret = null; genggam.jari = undefined; genggam.mulai = null; } }
  });
  window.addEventListener('pointercancel', (e) => { if(genggam && genggam.jari === e.pointerId){ if(genggam.calon) genggam = null; else if(genggam.asal === 'lantai') batalkan(); else { genggam.jari = undefined; S.seret = null; } } });

  $('alatPutar').addEventListener('click', putarAlat); $('putarDekat').addEventListener('click', putarAlat);
  $('alatLepas').addEventListener('click', lepasAlat);
  window.addEventListener('keydown', (e) => {
    if(G.fase !== 'susun' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey) return;
    if(e.key === 'Escape'){ if(genggam) batalkan(); else if(S.pilih) pilihAlat(null); else bukaPengaturan(); return; }
    if(e.key === 'r' || e.key === 'R'){ putarAlat(); return; }
    if(!S.pilih) return;
    if(e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); lepasAlat(); return; }
    const arah = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if(!arah || e.target.closest?.('button, [role=tab]')) return;
    e.preventDefault();
    const lama = G.layout[S.pilih], [dx, dz] = keDunia(arah[0], arah[1]);
    // Melompati petak yang terisi, sampai menemukan petak yang boleh dipakai.
    for(let n = 1; n < 12; n++){ const l = [lama[0] + Math.round(dx) * n, lama[1] + Math.round(dz) * n, lama[2] || 0]; if(!alasanTolak(G.stage, G.layout, S.pilih, l)){ G.layout[S.pilih] = l; Suara.bunyi('pasang'); G.dunia.sentak(S.pilih); simpanLayout(); segarkanSusun(); return; } }
    Suara.bunyi('tolak');
  });

  $('tabAlat').addEventListener('click', () => pilihTab('Alat')); $('tabAktivitas').addEventListener('click', () => pilihTab('Aktivitas'));
  $('tombolAliran').addEventListener('click', () => { atur.aliran = !atur.aliran; simpanAtur(); Suara.bunyi('klik'); segarkanSusun(); if(atur.aliran && !S.aliran.length) kabari('Aliran barang tampil setelah dua alat yang saling bertukar barang terpasang.'); });
  $('tombolDiagram').addEventListener('click', () => { $('diagramIsi').replaceChildren(diagramJaringan(G.stage.aktivitas, G.cpm, false)); $('diagram').showModal(); });
  $('diagramTutup').addEventListener('click', () => $('diagram').close());
  $('tombolReset').addEventListener('click', () => {
    const lama = { ...G.layout };
    batalkan(); for(const k in G.layout) delete G.layout[k];
    pilihAlat(null); simpanLayout(); segarkanSusun(); pilihTab('Alat'); Suara.bunyi('taruh');
    kabari('Layout sudah dikosongkan.', { teks: 'Urungkan', jalan: () => { Object.assign(G.layout, lama); simpanLayout(); segarkanSusun(); } });
  });
  $('tombolMulai').addEventListener('click', () => mulaiMain());
}
function segarkanTandaSeret(){ for(const [id, t] of tanda){ const a = alatStage(G.stage, id); t.akar.hidden = !(a.tetap || G.layout[id]) || S.seret?.id === id; } }
function putarAlat(){
  // Alat yang masih dipegang ikut berputar di bawah kursor.
  if(genggam && !genggam.calon){
    genggam.otomatis = false; genggam.putar = (genggam.putar + 1) % 4; Suara.bunyi('klik');
    if(S.seret){ const l = [S.seret.letak[0], S.seret.letak[1], genggam.putar], alasan = alasanTolak(G.stage, G.layout, genggam.id, l); Object.assign(S.seret, { letak: l, sah: !alasan, masalah: alasan ? '' : masalahDepan(G.stage, { ...G.layout, [genggam.id]: l }, genggam.id) }); genggam.alasan = alasan; }
    tampilAksi();
    return;
  }
  const id = S.pilih;
  if(!id) return;
  const a = alatStage(G.stage, id), [x, z, p = 0] = G.layout[id];
  for(let n = 1; n < 4; n++) for(const [dx, dz] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1]]){
    const l = [x + dx, z + dz, (p + n) % 4];
    if(a.w !== a.d || !dx && !dz) if(!alasanTolak(G.stage, G.layout, id, l)){ G.layout[id] = l; Suara.bunyi('pasang'); G.dunia.sentak(id); simpanLayout(); segarkanSusun(); return; }
  }
  kabari('Tidak cukup ruang untuk memutar alat ini.'); Suara.bunyi('tolak');
}
function lepasAlat(){ const id = S.pilih; if(!id) return; delete G.layout[id]; pilihAlat(null); simpanLayout(); Suara.bunyi('taruh'); segarkanSusun(); pilihTab('Alat'); }

// Alat dicari lewat jarak ke titik tengahnya di layar, karena badannya
// menjulang di atas petak yang ditempati.
function alatDiLayar(cx, cy){
  const P = $('panggung').getBoundingClientRect(), x = cx - P.left, y = cy - P.top;
  for(const tinggi of [0, 0.4, 0.8]){
    const t = G.dunia.keLantai(x, y, tinggi);
    if(!t) continue;
    for(const a of G.stage.alat){ if(!(a.tetap || G.layout[a.id])) continue; const k = tapak(a, G.layout[a.id]); if(t[0] >= k.x && t[0] < k.x + k.w && t[1] >= k.z && t[1] < k.z + k.d) return a.id; }
  }
  return null;
}

/* ============================================================
   4. Fase permainan
   ============================================================ */

const kontrol = new Kontrol({
  area: $('panggung'), stik: $('stik'), kepala: $('stikKepala'), tombol: { ambil: $('sentuhAmbil'), kerja: $('sentuhKerja') },
  saat: { ambil: () => G.sim.tekan('ambil'), kerja: () => G.sim.tekan('kerja'), jeda: () => bukaPengaturan(), berubah: () => { tampilKendali(); ukurSisi(); } },
});
const tampilKendali = () => { $('kendali').hidden = !kontrol.memakaiJoystick || !['main', 'hitung'].includes(G.fase); $('game').classList.toggle('sentuh', kontrol.memakaiJoystick); };

async function mulaiMain(){
  if(!periksaLayout(G.stage, G.layout).siap) return;
  batalkan(); pilihAlat(null); document.activeElement?.blur();
  $('kabar').hidden = true;
  const putaran = ++tangga;
  G.sim = new Simulasi(G.stage, G.layout); G.dunia.akhir = 0; G.dunia.partikel = []; Object.assign(G.dunia.tokoh, { langkah: 0, gepeng: 0, vGepeng: 0, senang: 0 });
  G.sim.pemain.arah = G.dunia.putar + 0.3;
  G.dunia.susun = null; G.dunia.sim = G.sim; G.sim.ambilPeristiwa(); lewatTiga = false;
  buatTanda([...G.sim.alat.values()]); buatTugas(); segarkanTugas(true); gambarWaktu();
  aturFase('hitung');
  for(const n of ['3', '2', '1']){
    $('hitung').replaceChildren(el('b', {}, n)); Suara.bunyi('hitung');
    await jeda(700);
    if(putaran !== tangga || G.fase !== 'hitung') return;
  }
  aturFase('main'); Suara.bunyi('mulai'); Suara.musik('main');
  $('hitung').hidden = false; $('hitung').replaceChildren(el('b', { kelas: 'mulai' }, 'Mulai!'));
  setTimeout(() => { if(G.fase !== 'hitung') $('hitung').hidden = true; }, 700);
  $('kanvas').focus({ preventScroll: true });
}

// Arah di layar diubah ke arah di lantai, karena kamera berputar di layar tegak.
function keDunia(x, z){ const p = G.dunia.putar || 0, c = Math.cos(p), s = Math.sin(p); return [x * c + z * s, -x * s + z * c]; }

function buatTugas(){
  $('tugas').replaceChildren(...G.stage.aktivitas.map(a => el('li', { 'data-akt': a.id }, el('span', { kelas: 'ok-kode-tugas' }, a.id), el('div', {}, el('b', {}, a.nama), el('p', {}, el('small', {}, `Syarat: ${a.syarat.length ? a.syarat.join(', ') : '-'}`), el('span', { kelas: 'ok-status' }))), tandaCara(a.cara), el('i', { kelas: 'ok-maju' }))), legendaCara('li', 'legenda'));
}
// Barang hasil sebuah aktivitas yang masih tergeletak di alatnya.
const siapDiambil = (id) => G.sim.barang.filter(t => t.asal === id && t.status === 'siap');
const KATA = { kunci: '', antar: 'Antar', antre: 'Antre', siap: 'Siap', jalan: '', jeda: 'Lanjutkan', selesai: '' };
function segarkanTugas(paksa){
  for(const li of $('tugas').querySelectorAll('[data-akt]')){
    const a = G.sim.akt.get(li.dataset.akt), ambil = a.status === 'selesai' && siapDiambil(a.id).length > 0, kunci = a.status + (ambil ? 'ambil' : '') + (a.status === 'jalan' ? Math.ceil(a.detik - a.maju) : '');
    if(!paksa && li.dataset.kunci === kunci){ if(a.status === 'jalan') li.lastChild.style.width = a.maju / a.detik * 100 + '%'; continue; }
    li.dataset.kunci = kunci; li.className = ambil ? 'ambil' : a.status;
    const st = li.querySelector('.ok-status');
    if(ambil) st.textContent = 'Ambil'; else if(a.status === 'selesai') st.replaceChildren(ikon('ik-cek')); else if(a.status === 'jalan') st.replaceChildren(String(Math.ceil(a.detik - a.maju)), el('i', {}, ' dtk')); else st.textContent = KATA[a.status];
    li.lastChild.style.width = a.status === 'selesai' ? '100%' : a.maju / a.detik * 100 + '%';
  }
}
function gambarWaktu(){
  const w = G.sim.waktu, b = batasBintang(G.cpm.waktu), n = bintangUntuk(w, G.cpm.waktu);
  $('waktu').textContent = desimal(w);
  $('meterIsi').style.width = Math.min(100, w / b.dua * 100) + '%'; $('meterTiga').style.left = b.tiga / b.dua * 100 + '%';
  if($('meterBintang').dataset.n !== String(n)){ $('meterBintang').dataset.n = n; $('meterBintang').replaceChildren(bintang(n)); $('kotakWaktu').dataset.n = n; }
}

/* ---------- Tanda di atas alat ---------- */

// Nama panjang diberi titik penggalan, supaya di layar kecil bisa turun baris
// dan tidak menimpa nama alat di sebelahnya.
const PENGGAL = Object.fromEntries(['Pemang-gang', 'Kompre-sor', 'Lami-nator', 'Penge-ring', 'penge-ring', 'Timbang-an', 'Kompu-ter', 'Peng-aduk', 'pendo-rong', 'Pemo-tong', 'wrap-ping', 'Lan-dasan', 'Pema-nas'].map(w => [w.replace('-', ''), w.replace('-', '\u00ad')]));
function buatTanda(daftar){
  tanda = new Map(daftar.map(a => { const isi = el('div', { kelas: 'ok-keadaan' }), ambil = el('div'), nama = el('span', { kelas: 'ok-nama-alat' }, a.nama.replace(/\S+/g, w => PENGGAL[w] || w)); return [a.id, { akar: el('div', { kelas: 'ok-tanda' + (a.w > 1 ? ' lebar' : '') }, el('div', { kelas: 'ok-gelembung' }, ambil, isi), nama), isi, ambil, nama, kunci: '', kunciAmbil: '' }]; }));
  $('tanda').replaceChildren(...[...tanda.values()].map(t => t.akar));
}
function letakkanTanda(){
  const D = G.dunia;
  // Lebar satu petak di layar, supaya nama alat tidak menimpa tetangganya.
  const [cx, cz] = [G.stage.kisi[0] / 2, G.stage.kisi[1] / 2], [p, q] = [D.keLayar(cx, 0, cz), D.keLayar(cx + (D.tegak ? 0 : 1), 0, cz + (D.tegak ? 1 : 0))], petak = Math.round(Math.abs(q[0] - p[0]));
  if(petak && petak !== letakkanTanda.petak){ letakkanTanda.petak = petak; $('tanda').style.setProperty('--petak', petak + 'px'); $('tanda').classList.toggle('rapat', petak < 58); }
  for(const [id, t] of tanda){
    if(t.akar.hidden) continue;
    const a = alatStage(G.stage, id);
    if(!(a.tetap || G.layout[id])) continue;
    const k = tapak(a, G.layout[id]), [x, y] = D.layarAlat(a, k, G.fase === 'susun' ? 0.25 : 0.62), [, bawah] = D.keLayar(k.x + k.w / 2, 0, k.z + k.d / 2);
    t.akar.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    t.nama.style.transform = `translate(-50%, ${(bawah - y).toFixed(1)}px)`;
    // Tombol putar mengikuti alat yang dipilih, di samping peringatannya jika ada.
    if(S.pilih === id && G.fase === 'susun'){
      const m = t.isi.firstChild, lebar = m ? m.offsetWidth / 2 + 25 : petak * (D.tegak ? k.d : k.w) / 2 - 2, px = x + lebar > D.g.lebar - 28 ? x - lebar : x + lebar;
      $('putarDekat').style.transform = `translate(${px.toFixed(1)}px, ${(y - (m ? m.offsetHeight / 2 : 14)).toFixed(1)}px)`;
    }
  }
}
/*
  Isi gelembung menurut keadaan alatnya: sisa waktu saat berjalan, kode
  aktivitas saat siap, atau barang apa saja yang masih ditunggu.
*/
function segarkanTanda(pilihan){
  for(const [id, t] of tanda){
    const milik = [...G.sim.akt.values()].filter(a => a.alat === id), jalan = milik.find(a => a.status === 'jalan') || milik.find(a => a.status === 'jeda');
    const siap = milik.filter(a => a.status === 'siap').sort((a, b) => G.cpm.h[a.id].ls - G.cpm.h[b.id].ls)[0], antar = milik.find(a => a.status === 'antar');
    // Barang jadi punya gelembung sendiri di atas gelembung keadaan alat, karena
    // alat yang sama bisa langsung dipakai lagi selagi barangnya belum diambil.
    const jadi = G.sim.barang.filter(x => x.dari === id && x.status === 'siap'), kunciAmbil = jadi.map(x => x.id).join();
    if(t.kunciAmbil !== kunciAmbil){
      t.kunciAmbil = kunciAmbil;
      t.ambil.replaceChildren(...(jadi.length ? [el('span', { kelas: 'ok-ambil' }, [...new Set(jadi.map(x => x.barang.model))].map(m => el('img', { src: ikonBarang.get(m), alt: '' })), el('b', {}, 'Ambil'))] : []));
    }
    let kunci = '', buat = null;
    if(jalan && jalan.status === 'jalan'){
      kunci = 'j' + jalan.id; buat = () => [el('span', { kelas: 'ok-cincin' }, el('b', {}, jalan.id)), tandaCara(jalan.cara)];
    } else if(jalan){ kunci = 'p' + jalan.id; buat = () => [el('span', { kelas: 'ok-siap jeda' }, el('b', {}, jalan.id)), tandaCara(jalan.cara)]; }
    else if(siap){ kunci = 's' + siap.id; buat = () => [el('span', { kelas: 'ok-siap' }, el('b', {}, siap.id)), tandaCara(siap.cara)]; }
    else if(antar){
      const b = G.sim.barang.filter(x => x.untuk.includes(antar.id));
      kunci = 'a' + antar.id + b.map(x => x.status === 'tiba' ? 1 : 0).join('');
      buat = () => el('span', { kelas: 'ok-butuh' }, b.map(x => el('span', { kelas: x.status === 'tiba' ? 'ada' : '' }, el('img', { src: ikonBarang.get(x.barang.model), alt: '' }))));
    }
    if(t.kunci !== kunci){ t.kunci = kunci; t.isi.replaceChildren(...(buat ? [buat()].flat() : [])); }
    if(jalan) t.isi.firstChild?.style.setProperty('--maju', (jalan.maju / jalan.detik * 360).toFixed(0) + 'deg');
    t.nama.classList.toggle('tampil', !!pilihan.alat && pilihan.alat.id === id || G.sim.pemain.pegang?.ke === id);
  }
}

/* ---------- Petunjuk tombol ---------- */

const alatNama = (id) => alatStage(G.stage, id).nama;
let kunciPetunjuk = '';
function segarkanPetunjuk(c){
  const p = G.sim.pemain, baris = [], sentuh = kontrol.memakaiJoystick;
  let ambil = '', kerja = '';
  if(p.kerja) baris.push(['', `Tunggui ${p.kerja} sampai selesai. Bergerak berarti berhenti.`, false, 'tangan']);
  else {
    if(c.ambil){ ambil = { ambil: 'Ambil', taruh: 'Taruh', kembalikan: 'Taruh' }[c.ambil.jenis]; baris.push(['Space', `${ambil} ${kecil(c.ambil.barang.barang.nama)}`, c.ambil.jenis === 'ambil']); }
    if(c.kerja){ kerja = c.kerja.status === 'jeda' ? 'Lanjutkan' : c.kerja.cara === 'mesin' ? 'Nyalakan' : 'Kerjakan'; baris.push(['E', `${kerja} ${c.kerja.id}, ${c.kerja.nama}`, false, c.kerja.cara]); }
    if(p.pegang && !c.ambil) baris.push(['', `${p.pegang.barang.nama} untuk ${alatNama(p.pegang.ke)}`]);
    if(c.putari) baris.push(['', `Pindah ke depan ${alatNama(c.putari.id)}`]);
  }
  const kunci = JSON.stringify([baris, ambil, kerja, sentuh, !!p.pegang]);
  if(kunci === kunciPetunjuk) return;
  kunciPetunjuk = kunci;
  $('petunjuk').hidden = !baris.length;
  $('petunjuk').replaceChildren(...baris.map(([k, t, mencolok, cara]) => el('span', { kelas: mencolok ? 'mencolok' : null }, k && !sentuh ? el('kbd', {}, k) : null, t, cara ? el('em', {}, tandaCara(cara, !!k), k ? CARA[cara][1] : '') : null)));
  for(const [id, teks, bawaan] of [['sentuhAmbil', ambil, p.pegang ? 'Taruh' : 'Ambil'], ['sentuhKerja', kerja, 'Kerjakan']]){ $(id).classList.toggle('bisa', !!teks); $(id).firstChild.textContent = teks || bawaan; }
  $('sentuhAmbil').classList.toggle('mencolok', c.ambil?.jenis === 'ambil');
}

/* ---------- Peristiwa dari mesin permainan ---------- */

function tanggapi(){
  const D = G.dunia, p = G.sim.pemain;
  for(const e of G.sim.ambilPeristiwa()){
    if(e.jenis === 'ambil'){ Suara.bunyi('ambil'); hapusUmuman(e.barang.asal); D.sentakTokoh(1); if(e.barang.dari) D.sentak(e.barang.dari, 0.8); }
    else if(e.jenis === 'taruh'){ Suara.bunyi('taruh'); D.sentakTokoh(0.8); if(e.alat) D.sentak(e.alat, 1.2); }
    else if(e.jenis === 'mulai'){ if(G.sim.akt.get(e.akt).cara === 'mesin') Suara.bunyi('mesin'); D.sentak(e.alat, 1); }
    else if(e.jenis === 'usai'){ Suara.bunyi(siapDiambil(e.akt).length ? 'bel' : 'usai'); D.sentak(e.alat, 1.6); const k = G.sim.alat.get(e.alat).kotak; D.tabur('kilau', k.x + k.w / 2, 1.2, k.z + k.d / 2, 10); if(siapDiambil(e.akt).length) umumkan(e.akt, e.alat); }
    else if(e.jenis === 'gagal'){ Suara.bunyi('gagal'); $('petunjuk').classList.remove('goyang'); void $('petunjuk').offsetWidth; $('petunjuk').classList.add('goyang'); if(e.putari) kabari(`${alatNama(e.putari)} hanya bisa dipakai dari depan.`, null, 2600); else if(!p.pegang && !e.alat) kabari('Dekati dan hadap ke alatnya dulu.', null, 1800); else if(!p.pegang) kabari(alasanDiam(e.alat), null, 2600); }
    else if(e.jenis === 'tamat') selesai();
  }
}
/*
  Barang yang sudah jadi tidak berpindah sendiri. Supaya pemain sadar harus
  mengambilnya, alatnya bergetar dan menyala, gelembung Ambil muncul, dan
  pemberitahuan tampil di atas layar sampai barangnya diambil atau 4 detik.
*/
function umumkan(idAkt, idAlat){
  const a = G.sim.akt.get(idAkt);
  G.dunia.kilatkan(idAlat);
  hapusUmuman(idAkt);
  const baru = el('p', { 'data-akt': idAkt }, el('img', { src: ikonBarang.get(a.hasil.model), alt: '' }), el('span', {}, el('b', {}, `${a.hasil.nama} siap diambil`), ` di ${alatNama(idAlat)}`));
  $('siapAmbil').append(baru);
  while($('siapAmbil').children.length > 2) $('siapAmbil').firstChild.remove();
  setTimeout(() => baru.remove(), 4000);
}
function hapusUmuman(idAkt){ $('siapAmbil').querySelector(`[data-akt="${idAkt}"]`)?.remove(); }
// Menjelaskan kenapa alat di depan karakter belum bisa dipakai.
function alasanDiam(id){
  const milik = [...G.sim.akt.values()].filter(a => a.alat === id && a.status !== 'selesai'), a = milik[0];
  if(!a) return milik.length ? '' : `Pekerjaan di ${alatNama(id)} sudah selesai.`;
  if(milik.some(x => x.status === 'jalan')) return `${alatNama(id)} sedang bekerja.`;
  if(a.status === 'kunci') return `Aktivitas ${a.id} menunggu ${a.syarat.filter(s => G.sim.akt.get(s).status !== 'selesai').join(', ')} selesai.`;
  if(a.status === 'antar') return `Aktivitas ${a.id} menunggu ${G.sim.barang.filter(t => t.untuk.includes(a.id) && t.status !== 'tiba').map(t => kecil(t.barang.nama)).join(', ')}.`;
  return '';
}

function bunyiKerja(dt){
  const p = G.sim.pemain;
  jamBunyi -= dt;
  if(jamBunyi > 0) return;
  if(p.kerja){ const k = PERKAKAS[G.sim.alat.get(G.sim.akt.get(p.kerja).alat).model]; const [b, l] = { pisau: ['pisau', 0.21], palu: ['palu', 0.32], kunci: ['kunci', 0.32], obeng: ['kunci', 0.4], ketik: ['ketik', 0.11], lap: ['lap', 0.45], gilas: ['lap', 0.5] }[k] || ['ketik', 0.3]; Suara.bunyi(b); jamBunyi = l; }
  else if(p.laju > 1.5){ Suara.bunyi('langkah'); jamBunyi = 0.235; }
}

/* ============================================================
   5. Hasil
   ============================================================ */

async function selesai(){
  const sim = G.sim, putaran = tangga;
  aturFase('usai'); $('petunjuk').hidden = true;
  Suara.bunyi('tamat'); Suara.musik('susun');
  const n = bintangUntuk(sim.waktu, G.cpm.waktu), s = G.stage, lamaBintang = await nilaiBintang(s), lamaWaktu = await KafbeStorage.getBest(idWaktu(s)) / 10, rekorBaru = !lamaWaktu || sim.waktu < lamaWaktu;
  if(n > lamaBintang) await KafbeStorage.setBest(idBintang(s), n);
  // Dibulatkan ke atas, jadi rekor yang tampil tidak pernah lebih baik dari aslinya.
  if(rekorBaru) await KafbeStorage.setBest(idWaktu(s), Math.ceil(sim.waktu * 10 - 1e-6));
  await jeda(['roket', 'pitstop', 'mobil', 'gudang'].includes(s.id) ? 3300 : 2300);
  if(putaran !== tangga || G.fase !== 'usai') return;
  const berikut = STAGE.slice(STAGE.indexOf(s) + 1).find(x => !comingSoon(x));
  const aksi = [
    el('button', { type: 'button', kelas: 'ok-tombol' + (n < 3 ? ' emas' : ''), saat: { click: () => { Suara.bunyi('klik'); mulaiSusun(); } } }, 'Atur layout lagi'),
    el('button', { type: 'button', kelas: 'ok-tombol', saat: { click: () => { Suara.bunyi('klik'); mulaiMain(); } } }, 'Main lagi'),
    berikut ? el('button', { type: 'button', kelas: 'ok-tombol' + (n === 3 ? ' emas' : ''), saat: { click: () => bukaStage(berikut) } }, 'Stage berikutnya') : null,
    el('button', { type: 'button', kelas: 'ok-tombol', saat: { click: keMenu } }, 'Daftar stage'),
  ].filter(Boolean);
  $('hasil').replaceChildren(...halamanHasil({ sim, n, rekor: rekorBaru ? sim.waktu : lamaWaktu, rekorBaru, dipasang: s.alat.filter(a => a.cadangan && G.layout[a.id]), aksi }));
  aturFase('hasil'); $('hasil').scrollTop = 0;
  $('judulHasil').focus({ preventScroll: true });
  for(let i = 0; i < n; i++) setTimeout(() => { if(G.fase === 'hasil') Suara.bunyi('bintang', i); }, 350 + i * 380);
}

/* ============================================================
   6. Pengaturan, dialog, dan kabar singkat
   ============================================================ */

function bukaPengaturan(){
  if($('pengaturan').open) return;
  const main = G.fase === 'main' || G.fase === 'hitung';
  if(G.fase === 'hitung'){ tangga++; }
  G.sebelum = G.fase; if(main){ G.fase = 'jeda'; kontrol.nyalakan(false); }
  $('aturJudul').textContent = main ? 'Pause' : 'Pengaturan';
  $('aturUlang').hidden = !main; $('aturLanjut').textContent = main ? 'Lanjutkan' : 'Selesai';
  Suara.jeda(true); $('pengaturan').showModal();
}
function tutupPengaturan(){
  if($('pengaturan').open) $('pengaturan').close();
}
function setelahPengaturan(){
  Suara.jeda(false);
  if(G.fase !== 'jeda') return;
  // Hitungan mundur yang terpotong diulang dari awal.
  if(G.sebelum === 'hitung') mulaiMain(); else { G.fase = 'main'; kontrol.nyalakan(true); lama = 0; $('kanvas').focus({ preventScroll: true }); }
}
function pasangPengaturan(){
  $('tombolAtur').addEventListener('click', () => { Suara.bunyi('klik'); bukaPengaturan(); });
  $('aturTutup').addEventListener('click', tutupPengaturan); $('aturLanjut').addEventListener('click', tutupPengaturan);
  $('pengaturan').addEventListener('close', setelahPengaturan);
  $('aturUlang').addEventListener('click', () => { tangga++; G.fase = 'susun'; tutupPengaturan(); mulaiSusun(); });
  $('aturKeluar').addEventListener('click', () => { tangga++; G.fase = 'keluar'; keMenu(); });
  $('tombolKeluar').addEventListener('click', async () => {
    if(G.fase === 'main' || G.fase === 'hitung') return bukaPengaturan();
    tangga++; keMenu();
  });
  for(const r of document.querySelectorAll('[name=kontrol]')){ r.checked = r.value === atur.kontrol; r.addEventListener('change', () => { atur.kontrol = r.value; simpanAtur(); kontrol.atur(r.value); if(G.fase === 'jeda') $('kendali').hidden = !kontrol.memakaiJoystick; }); }
  for(const [id, k] of [['Sfx', 'sfx'], ['Ambiance', 'ambiance']]){
    const i = $('vol' + id), o = $('out' + id), tampil = () => { o.textContent = atur[k]; };
    i.value = atur[k]; tampil(); Suara.atur(k, atur[k]);
    i.addEventListener('input', () => { atur[k] = Number(i.value); tampil(); Suara.siapkan(); Suara.atur(k, atur[k]); });
    i.addEventListener('change', () => { simpanAtur(); if(k === 'sfx') Suara.bunyi('usai'); });
  }
  kontrol.atur(atur.kontrol);
}
function tanya(judul, teks, ya, tidak){
  $('tanyaJudul').textContent = judul; $('tanyaTeks').textContent = teks; $('tanyaYa').textContent = ya; $('tanyaTidak').textContent = tidak || ''; $('tanyaTidak').hidden = !tidak;
  const d = $('tanya'); d.showModal();
  return new Promise(r => {
    const tutup = (h) => { $('tanyaYa').onclick = $('tanyaTidak').onclick = d.oncancel = null; d.close(); r(h); };
    $('tanyaYa').onclick = () => tutup(true); $('tanyaTidak').onclick = () => tutup(false); d.oncancel = (e) => { e.preventDefault(); tutup(false); };
  });
}
function kabari(teks, aksi, ms = 4200){
  if(!teks) return;
  $('kabarTeks').textContent = teks; $('kabar').hidden = false;
  $('kabarAksi').hidden = !aksi;
  if(aksi){ $('kabarAksi').textContent = aksi.teks; $('kabarAksi').onclick = () => { aksi.jalan(); $('kabar').hidden = true; }; }
  clearTimeout(kabari.jam); kabari.jam = setTimeout(() => { $('kabar').hidden = true; }, ms);
}

/* ============================================================
   7. Panduan di Stage 1
   ============================================================ */

function pesanPandu(){
  if(G.fase === 'susun'){
    const n = Object.keys(G.layout).length;
    if(!n) return 'Seret alat dari rak ke lantai. Waktunya belum berjalan, jadi tata dulu sepuasnya.';
    const cek = periksaLayout(G.stage, G.layout), buntu = cek.buntu[0];
    if(buntu) return `${buntu.nama}: ${kecil(cek.masalah.get(buntu.id))}. Klik alatnya, lalu tekan Putar sampai anak panahnya hijau.`;
    if(n === 1) return 'Anak panah hijau di lantai adalah depan alat, satu-satunya sisi untuk memakainya. Tekan Putar kalau ingin mengubah arahnya.';
    if(!cek.siap) return 'Lihat kolom Syarat di daftar aktivitas. D menunggu A, B, dan C, jadi alat-alatnya sebaiknya mengelilingi Meja rakit.';
    return 'Semua alat sudah terpasang. Klik alat di lantai kalau masih ingin memindahkannya, lalu tekan Mulai bekerja.';
  }
  if(G.fase !== 'main') return '';
  const A = (id) => G.sim.akt.get(id).status, p = G.sim.pemain, sentuh = kontrol.memakaiJoystick, tombol = sentuh ? 'tekan Nyalakan' : 'tekan E';
  if(p.pegang) return `Antar ${kecil(p.pegang.barang.nama)} ke ${alatNama(p.pegang.ke)}, alat yang ditunjuk panah kuning.`;
  if(A('B') === 'siap') return `Datangi Kompor, lalu ${tombol}. Mesin bekerja sendiri, jadi bisa ditinggal.`;
  if(A('C') === 'siap') return `Sekarang nyalakan Pemanggang. Dua mesin boleh berjalan bersamaan.`;
  if(['siap', 'jeda'].includes(A('A'))) return `Sambil menunggu, potong sayur di Talenan. Aktivitas tangan harus ditunggui sampai selesai.`;
  if(p.kerja) return 'Tetap di sini sampai lingkarannya penuh.';
  const jadi = G.sim.barang.find(t => t.status === 'siap');
  if(jadi) return `${jadi.barang.nama} sudah jadi, tetapi belum berpindah. Dekati ${alatNama(jadi.dari)}, tekan ${sentuh ? 'Ambil' : 'Space'}, lalu antar ke ${alatNama(jadi.ke)}.`;
  if(A('D') === 'siap' || A('E') === 'siap') return `Syaratnya sudah lengkap. ${sentuh ? 'Tekan Kerjakan' : 'Tekan E'} untuk memulai.`;
  return 'Daging masih dipanggang. Inilah critical path-nya: aktivitas lain sudah selesai, tetapi semuanya menunggu Kompor.';
}
function pandu(){
  const teks = G.pandu ? pesanPandu() : '', dulu = $('pandu').hidden;
  $('pandu').hidden = !teks;
  if(dulu !== !teks) ukurSisi();
  if(!teks || $('panduTeks').textContent === teks) return;
  $('panduTeks').textContent = teks;
  // Panduan ikut bergetar hanya ketika isinya meminta pemain mengambil barang.
  $('pandu').classList.remove('kejut');
  if(teks.includes('sudah jadi')){ void $('pandu').offsetWidth; $('pandu').classList.add('kejut'); }
}

/* ============================================================
   8. Putaran gambar
   ============================================================ */

let bingkai = 0;
function jalankan(){ cancelAnimationFrame(bingkai); lama = 0; bingkai = requestAnimationFrame(putar); }
function putar(kini){
  if(G.fase === 'menu') return;
  bingkai = requestAnimationFrame(putar);
  const dt = lama ? Math.min(0.1, (kini - lama) / 1000) : 1 / 60;
  lama = kini;
  if(G.fase === 'hasil') return;
  if(G.fase === 'main'){
    const g = kontrol.arah(), [x, z] = keDunia(g.x, g.z), n = Math.ceil(dt / 0.034);
    for(let i = 0; i < n && !G.sim.tamat; i++){ G.sim.langkah(dt / n, { x, z }); }
    tanggapi();
    if(G.fase === 'main'){
      const c = G.sim.pilihan();
      segarkanTugas(); segarkanTanda(c); segarkanPetunjuk(c); bunyiKerja(dt); pandu();
      if(!lewatTiga && bintangUntuk(G.sim.waktu, G.cpm.waktu) < 3){ lewatTiga = true; Suara.bunyi('lewat'); Suara.musik('desak'); }
    }
    gambarWaktu();
  }
  G.dunia.gambar(G.fase === 'jeda' ? 0 : dt);
  letakkanTanda();
}

/* ============================================================
   9. Memulai
   ============================================================ */

pasangSusun(); pasangPengaturan();
// Tanpa pengaturan situs, misalnya karena filenya gagal dimuat, semua stage terbuka.
if(window.KafbeSitus && window.KafbeSitus.pantauGame) window.KafbeSitus.pantauGame('serve-please', ({ tutup }) => { ditutup = tutup; if($('daftarStage') && G.fase === 'menu') gambarMenu(); });
else gambarMenu();
$('panduTutup').addEventListener('click', () => { G.pandu = false; pandu(); });
$('modeUjiMati').addEventListener('click', () => { simpan(KUNCI_UJI, null); gambarMenu(); });
$('hapusProgres').addEventListener('click', async () => {
  if(!await tanya('Hapus progres?', 'Bintang, rekor waktu, dan layout Serve Please! di device ini akan dihapus dan tidak bisa dikembalikan.', 'Ya, hapus', 'Batal')) return;
  for(const s of STAGE){ await KafbeStorage.setBest(idBintang(s), 0); await KafbeStorage.setBest(idWaktu(s), 0); }
  simpan(KUNCI_LAYOUT, null); gambarMenu();
});
new ResizeObserver(() => ukurSisi()).observe($('panggung')); new ResizeObserver(() => ukurSisi()).observe($('panelSusun')); new ResizeObserver(() => ukurSisi()).observe($('tugas')); new ResizeObserver(() => ukurSisi()).observe($('rak'));
document.addEventListener('visibilitychange', () => { if(document.hidden && (G.fase === 'main' || G.fase === 'hitung')) bukaPengaturan(); });
document.addEventListener('contextmenu', (e) => { if(G.fase !== 'menu' && e.target.closest('#game')) e.preventDefault(); });
