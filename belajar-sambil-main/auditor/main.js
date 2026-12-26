/*
  Dit, Auditin Dit: alur permainan.

  URUTAN SATU STAGE

    1. pembuka, berupa scene atau ringkasan
    2. meja audit sampai laporan diserahkan
    3. akhir cerita, berupa scene atau ringkasan
    4. hasil dan kunci jawaban

  PENYIMPANAN

  Skor terbaik tiap stage lewat KafbeStorage, sama seperti game lain. Pekerjaan
  yang belum diserahkan dan pengaturan disimpan di localStorage perangkat ini.
  Tidak ada data yang dikirim ke server.
*/
import { STAGE, STAGE_SIAP, TINGKAT } from './kasus/daftar.js';
import { daftarKomponen, anomaliDari, nilai, bintang, BATAS_LULUS, hargaHint } from './mesin.js';
import { mulaiTur, turBerjalan, sambungkanTur, tutupTur } from './tur.js';
import { el, ikon, gambarDokumen, muatkanTabel, pasangTanda, namaKomponen, angkaKomponen } from './dokumen.js';
import { hitung, tulis } from './kalkulator.js';
import * as Suara from './suara.js';

const $ = (id) => document.getElementById(id);
const KUNCI_ATUR = 'kafbe_angka_atur', KUNCI_KERJA = 'kafbe_angka_kerja';
// Dinyalakan pengurus dari tab Kunci Jawaban di /adminkafbe untuk menguji stage.
const KUNCI_UJI = 'kafbe_angka_uji';
const WARNA = { kuning: 'Kuning', hijau: 'Hijau', merah: 'Merah muda' };
const baca = (k) => { try{ return JSON.parse(localStorage.getItem(k)) || null; }catch(e){ return null; } };
const simpan = (k, v) => { try{ v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const jeda = (ms) => new Promise(r => setTimeout(r, ms));
const idSkor = (s) => 'angka-' + s.kasus.id;

const atur = Object.assign({ mode: '', huruf: 0, warna: 'kuning' }, baca(KUNCI_ATUR));
// Pengaturan versi lama hanya mengenal suara hidup atau mati.
const VOLUME_AWAL = 70;
atur.volume = Object.fromEntries([['ambiance', atur.latar], ['sfx', atur.efek], ['scene', true]].map(([k, lama]) => { const v = Number((atur.volume || {})[k] ?? (lama === false ? 0 : VOLUME_AWAL)); return [k, Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : VOLUME_AWAL]; }));
delete atur.latar; delete atur.efek;
const simpanAtur = () => simpan(KUNCI_ATUR, atur);

let kasus = null, komponen = null, kerja = null, stage = null;
let panel = [null, null], panelAktif = 0, banding = false, alat = 'pilih', tabSamping = 'temuan', kalkulator = '', riwayat = [];
let pemutar = null, jamKerja = null, langkahTuntunan = -1, modeBukti = null;
const gulir = {};

/* ============================================================
   1. Menu utama
   ============================================================ */

function saranMode(){
  let gl2 = false;
  try{ const g = document.createElement('canvas').getContext('webgl2'); gl2 = !!g; if(g) g.getExtension('WEBGL_lose_context')?.loseContext(); }catch(e){}
  const kecil = Math.min(innerWidth, innerHeight) < 600 || innerWidth < 820;
  const lambat = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) < 4;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { gl2, saran: gl2 && !kecil && !lambat && !tenang ? 'kompleks' : 'simple' };
}

/*
  Stage yang ditutup pengurus dari tab Game di /adminkafbe. Bagi pemain stage
  itu Coming Soon dan dilewati saat menentukan stage berikutnya. Skor yang sudah
  ada tetap disimpan, jadi kembali tampil setelah stage-nya dibuka lagi.
*/
let ditutup = [];
const comingSoon = (s) => !!s.kasus && ditutup.includes(s.kasus.id) && baca(KUNCI_UJI) !== true;
const tersedia = () => STAGE_SIAP.filter(s => !comingSoon(s));

const terbuka = async (s) => {
  const daftar = tersedia(), i = daftar.indexOf(s);
  if(i < 0) return false;
  // Tutorial dan stage pertama selalu terbuka, jadi tutorial boleh dilewati.
  // Stage yang pernah dimainkan tetap terbuka walaupun ada stage baru yang
  // disisipkan sebelumnya.
  return i <= 1 || baca(KUNCI_UJI) === true || (await KafbeStorage.getBest(idSkor(s))) > 0 || (await KafbeStorage.getBest(idSkor(daftar[i - 1]))) >= BATAS_LULUS;
};

const namaStage = (s) => s.nomor ? 'Stage ' + s.nomor : 'Tutorial';
function gambarBintang(n){
  return el('span', { kelas: 'dba-bintang', role: 'img', 'aria-label': `${n} dari 3 bintang` }, [1, 2, 3].map(i => { const b = ikon('ik-bintang'); if(i <= n) b.classList.add('penuh'); return b; }));
}

function kartuStage(s, { buka, terbaik, berjalan }){
  const T = TINGKAT[s.tingkat], K = s.kasus, lulus = terbaik >= BATAS_LULUS;
  const gambar = (...isi) => el('div', { kelas: 'dba-gambar' }, el('img', { src: `auditor/gambar/stage-${s.nomor}.webp`, alt: '', width: 640, height: 360, loading: 'lazy' }), el('span', { kelas: 'dba-level ' + s.tingkat }, T.lencana), isi);
  if(!K) return el('li', { kelas: 'dba-stage nanti' }, gambar(), el('div', { kelas: 'dba-stage-isi' }, el('p', { kelas: 'dba-nomor' }, namaStage(s)), el('h3', {}, 'Segera hadir')));
  if(comingSoon(s)) return el('li', { kelas: 'dba-stage nanti' }, gambar(), el('div', { kelas: 'dba-stage-isi' }, el('p', { kelas: 'dba-nomor' }, namaStage(s)), el('h3', {}, K.judul), el('p', { kelas: 'dba-segera' }, 'Coming Soon')));
  if(!buka){
    const daftar = tersedia(), sebelum = daftar[daftar.indexOf(s) - 1];
    return el('li', { kelas: 'dba-stage kunci' }, gambar(el('span', { kelas: 'dba-gembok' }, ikon('ik-kunci'))),
      el('div', { kelas: 'dba-stage-isi' }, el('p', { kelas: 'dba-nomor' }, namaStage(s)), el('h3', {}, K.judul), el('p', { kelas: 'dba-klien' }, K.klien), el('p', { kelas: 'dba-syarat' }, `Capai skor ${BATAS_LULUS} di ${namaStage(sebelum)} untuk membuka`)));
  }
  const keadaan = berjalan ? 'Sedang dikerjakan' : !terbaik ? 'Belum dimainkan' : lulus ? 'Selesai' : 'Belum lulus';
  const utama = berjalan ? 'Lanjutkan audit' : lulus ? 'Main lagi' : terbaik ? 'Coba lagi' : 'Mulai';
  return el('li', { kelas: 'dba-stage buka' + (lulus ? ' lulus' : '') }, gambar(gambarBintang(bintang(terbaik))),
    el('div', { kelas: 'dba-stage-isi' }, el('p', { kelas: 'dba-nomor' }, namaStage(s)), el('h3', {}, K.judul), el('p', { kelas: 'dba-klien' }, K.klien),
      el('div', { kelas: 'dba-capaian' }, el('p', {}, el('span', {}, keadaan), el('b', {}, terbaik + '%')), el('div', { kelas: 'dba-batang' }, el('i', { style: `width:${terbaik}%` }))),
      el('div', { kelas: 'dba-aksi' }, el('button', { type: 'button', kelas: 'dba-tombol' + (berjalan || !lulus ? ' emas' : ' gelap'), 'aria-label': `${utama}, ${namaStage(s)}, ${K.judul}`, saat: { click: () => mulai(s, berjalan) } }, ikon('ik-main'), utama),
        berjalan ? el('button', { type: 'button', kelas: 'dba-tautan', saat: { click: () => mulai(s, false) } }, 'Mulai dari awal') : null)));
}

async function gambarMenu(){
  $('modeUji').hidden = baca(KUNCI_UJI) !== true;
  const lanjut = baca(KUNCI_KERJA), data = new Map(), siap = tersedia(), nanti = STAGE_SIAP.length - siap.length;
  for(const s of siap){
    const berjalan = !!lanjut && lanjut.id === s.kasus.id;
    data.set(s, { buka: berjalan || await terbuka(s), terbaik: await KafbeStorage.getBest(idSkor(s)), berjalan });
  }
  $('daftarStage').replaceChildren(...STAGE.map(s => kartuStage(s, data.get(s) || {})));

  const lulus = siap.filter(s => data.get(s).terbaik >= BATAS_LULUS), jumlahBintang = siap.reduce((a, s) => a + bintang(data.get(s).terbaik), 0);
  $('rekapStage').textContent = `${lulus.length} dari ${siap.length} stage selesai, ${jumlahBintang} dari ${siap.length * 3} bintang` + (nanti ? `. ${nanti} stage Coming Soon` : '');

  // Tombol besar di sampul selalu mengarah ke hal berikutnya yang perlu dikerjakan.
  const jalan = siap.find(s => data.get(s).berjalan), berikut = jalan || siap.find(s => data.get(s).buka && data.get(s).terbaik < BATAS_LULUS && (s.nomor || !lulus.length)), kini = (berikut || siap.at(-1) || STAGE_SIAP[0]).tingkat;
  const tingkat = Object.keys(TINGKAT), selesai = (t) => { const d = siap.filter(s => s.tingkat === t); return d.length > 0 && d.every(s => lulus.includes(s)); };
  $('aksiUtama').replaceChildren(
    berikut ? el('button', { type: 'button', kelas: 'dba-tombol emas besar', saat: { click: () => mulai(berikut, !!jalan) } }, ikon('ik-main'), `${jalan ? 'Lanjutkan' : 'Mulai'} ${namaStage(berikut)}`) : el('p', { kelas: 'dba-tamat' }, !siap.length ? 'Semua stage masih Coming Soon. Silakan kembali beberapa saat lagi.' : nanti ? 'Semua stage yang tersedia sudah selesai. Stage lainnya Coming Soon.' : 'Semua stage sudah selesai. Kejar tiga bintang di setiap stage.'),
    el('ol', { kelas: 'dba-jenjang', 'aria-label': 'Jenjang karier Adit' }, tingkat.map(t => el('li', { kelas: selesai(t) ? 'selesai' : t === kini ? 'kini' : '', 'aria-current': t === kini ? 'step' : null }, el('span', {}, selesai(t) ? ikon('ik-cek') : null), TINGKAT[t].jabatan))));
}

/* ============================================================
   2. Berpindah layar
   ============================================================ */

const LAYAR = ['layarAdegan', 'layarRingkas', 'layarMeja', 'layarHasil'];
function tampilkan(id){ for(const l of LAYAR) $(l).hidden = l !== id; }
async function tirai(tutup){ $('tirai').classList.toggle('tutup', tutup); if(tutup) Suara.bunyi('tirai'); await jeda(460); }

function bukaPermainan(){
  $('game').hidden = false;
  document.documentElement.classList.add('dba-terkunci-gulir');
  for(const e of document.body.children) if(e.id !== 'game' && e.id !== 'tanya' && e.tagName !== 'SCRIPT') e.inert = true;
}
async function keMenu(){
  await tirai(true);
  clearInterval(jamKerja);
  Suara.suasana('');
  $('game').hidden = true; $('tirai').classList.remove('tutup');
  document.documentElement.classList.remove('dba-terkunci-gulir');
  for(const e of document.body.children) e.inert = false;
  await gambarMenu();
  $('judulStage').scrollIntoView({ block: 'start' });
}

function kabari(teks){
  const k = $('kabar'); k.textContent = teks; k.hidden = false;
  clearTimeout(kabari.jam); kabari.jam = setTimeout(() => { k.hidden = true; }, 4200);
}
function tanya(judul, teks, ya, tidak){
  $('tanyaJudul').textContent = judul; $('tanyaTeks').textContent = teks; $('tanyaYa').textContent = ya; $('tanyaTidak').textContent = tidak;
  const d = $('tanya'); d.showModal();
  return new Promise(r => {
    const tutup = (h) => { $('tanyaYa').onclick = $('tanyaTidak').onclick = d.oncancel = null; d.close(); r(h); };
    $('tanyaYa').onclick = () => tutup(true); $('tanyaTidak').onclick = () => tutup(false);
    d.oncancel = (e) => { e.preventDefault(); tutup(false); };
  });
}

/* ============================================================
   3. Scene dan ringkasan
   ============================================================ */

// Adit naik jabatan mengikuti level. Di Tutorial ia sudah menjadi Audit Intern.
const jabatanAdit = () => TINGKAT[kasus.tingkat === 'tutorial' ? 'intern' : kasus.tingkat].jabatan;

async function putarScene(babak){
  if(atur.mode !== 'kompleks') return false;
  tampilkan('layarAdegan');
  try{
    if(!pemutar){
      const { PemutarAdegan } = await import('./adegan.js');
      pemutar = new PemutarAdegan({ kanvas: $('kanvas'), lokasi: $('adeganLokasi'), kotak: $('adeganKotak'), nama: $('adeganNama'), jabatan: $('adeganJabatan'), teks: $('adeganTeks'), lewati: $('adeganLewati'), tirai: $('tirai') }, () => { $('pesanBerat').hidden = false; });
    }
    Suara.aturModus('scene');
    pemutar.jabatan = { adit: jabatanAdit() };
    await pemutar.putar(babak);
    return true;
  }catch(err){
    console.warn('Scene tidak bisa diputar, beralih ke mode simple.', err);
    atur.mode = 'simple'; simpanAtur(); pasangPilihanMode();
    kabari('Browser ini belum bisa menampilkan scene 3D. Game dilanjutkan dengan mode simple.');
    return false;
  } finally { $('pesanBerat').hidden = true; Suara.suasana(''); Suara.aturModus('meja'); }
}

function kartuRingkas({ atas, judul, isi, tombol, nada = '' }){
  return new Promise(r => {
    const t = el('button', { type: 'button', kelas: 'dba-tombol emas besar', saat: { click: () => { Suara.bunyi('buka'); r(); } } }, tombol);
    $('layarRingkas').replaceChildren(el('article', { kelas: 'dba-kartu-ringkas ' + nada }, el('p', { kelas: 'dba-atas-judul' }, atas), el('h2', {}, judul), isi, t));
    tampilkan('layarRingkas'); tirai(false); t.focus({ preventScroll: true });
  });
}

async function pembuka(){
  if(await putarScene(kasus.adegan.pembuka)) return;
  const T = TINGKAT[kasus.tingkat];
  await kartuRingkas({ atas: kasus.nomor ? `Stage ${kasus.nomor}, ${T.lencana}` : 'Tutorial', judul: kasus.judul, tombol: 'Mulai audit',
    isi: el('div', {}, el('dl', {}, el('dt', {}, 'Klien'), el('dd', {}, kasus.klien), el('dt', {}, 'Penugasan'), el('dd', {}, kasus.jenis), el('dt', {}, 'Auditor'), el('dd', {}, `Adit, ${jabatanAdit()}`)), el('p', {}, kasus.ringkas), el('p', {}, kasus.tujuan), el('p', {}, 'Satu anomali boleh didukung satu bukti atau lebih, dari dokumen mana pun.'),
      el('p', { kelas: 'dba-penting' }, T.beritahuJumlah ? `Ada ${kasus.anomali.length} anomali yang harus ditemukan.` : 'Jumlah anomali tidak diberitahukan. Hal yang janggal belum tentu salah.')) });
  await tirai(true);
}
async function penutup(lulus){
  const nama = lulus ? 'sukses' : 'gagal';
  if(await putarScene(kasus.adegan[nama])) return;
  setTimeout(() => Suara.bunyi(nama), 300);
  await kartuRingkas({ atas: kasus.klien, judul: kasus.akhir[nama].judul, tombol: 'Lihat hasil audit', nada: nama, isi: el('p', {}, kasus.akhir[nama].isi) });
  await tirai(true);
}

/* ============================================================
   4. Meja audit
   ============================================================ */

async function mulai(s, lanjut){
  Suara.siapkan(); Suara.bunyi('buka');
  const tersimpan = baca(KUNCI_KERJA);
  if(!lanjut && tersimpan && tersimpan.id !== s.kasus.id && (tersimpan.temuan || tersimpan.tandai || []).length){
    const lain = STAGE_SIAP.find(x => x.kasus.id === tersimpan.id);
    if(lain && !await tanya('Mulai stage lain?', `Audit ${lain.kasus.klien} yang belum diserahkan akan dihapus.`, 'Ya, mulai', 'Batal')) return;
  }
  stage = s; kasus = s.kasus; komponen = daftarKomponen(kasus);
  const k = lanjut && tersimpan && tersimpan.id === kasus.id ? tersimpan : {};
  kerja = { temuan: muatTemuan(k), cek: new Set(k.cek || []), sorot: k.sorot || {}, catatan: k.catatan || {}, dibaca: new Set(k.dibaca || []), hint: muatHint(k), detik: k.detik || 0 };
  await tirai(true);
  bukaPermainan();
  if(!lanjut) await pembuka();
  bukaMeja(lanjut);
}

// Simpanan versi pertama berupa daftar baris tanpa kelompok. Tiap barisnya
// dibaca sebagai satu temuan.
function muatTemuan(k){
  const asal = Array.isArray(k.temuan) ? k.temuan : (k.tandai || []).map(x => [x]), sudah = new Set();
  return asal.filter(Array.isArray).map(t => ({ bukti: t.filter(x => komponen.has(x) && !sudah.has(x) && sudah.add(x)) })).filter(t => t.bukti.length);
}
// Simpanan lama hanya mencatat banyaknya petunjuk yang dibuka.
function muatHint(k){
  const asal = Array.isArray(k.hint) ? k.hint : kasus.anomali.slice(0, Number(k.petunjuk) || 0).map(a => a.id);
  return asal.filter(id => kasus.anomali.some(a => a.id === id && a.clue)).slice(0, TINGKAT[kasus.tingkat].hint);
}
function simpanKerja(){
  simpan(KUNCI_KERJA, { id: kasus.id, temuan: kerja.temuan.map(t => t.bukti), cek: [...kerja.cek], sorot: kerja.sorot, catatan: kerja.catatan, dibaca: [...kerja.dibaca], hint: kerja.hint, detik: kerja.detik });
}

function bukaMeja(lanjut){
  panel = [null, null]; panelAktif = 0; banding = false; alat = 'pilih'; tabSamping = 'temuan'; kalkulator = ''; riwayat = []; aturModeBukti(null);
  for(const k in gulir) delete gulir[k];
  tampilkan('layarMeja'); tutupMenu(); tutupLaci();
  $('mejaKlien').textContent = kasus.klien;
  $('mejaJabatan').textContent = kasus.nomor ? `Stage ${kasus.nomor}, ${TINGKAT[kasus.tingkat].lencana}` : 'Tutorial';
  $('alatHint').hidden = !TINGKAT[kasus.tingkat].hint;
  $('inputCari').value = ''; $('hasilCari').hidden = true;
  Suara.suasana(kasus.suasana);
  gambarAlat(); gambarDaftar(); buka(kasus.dokumen[0].id, true); gambarSamping(); segarkan();
  clearInterval(jamKerja);
  jamKerja = setInterval(() => { if(!document.hidden && !$('layarMeja').hidden){ kerja.detik++; if(kerja.detik % 15 === 0) simpanKerja(); } }, 1000);
  tirai(false);
  langkahTuntunan = -1; $('pemandu').hidden = true;
  bukaPanelSuara(false); tutupTur();
  // Tutorial selalu dibuka dengan penjelasan alat, baru kemudian praktiknya.
  if(kasus.tuntunan){ if(lanjut) majuTuntunan(); else setTimeout(() => bukaTur(majuTuntunan), 480); }
}

/* ---------- Daftar dokumen dan lembar ---------- */

function gambarDaftar(){
  const kelompok = [...new Set(kasus.dokumen.map(d => d.kelompok))];
  $('daftarDokumen').replaceChildren(...kelompok.map(k => el('section', {}, el('h3', {}, k), kasus.dokumen.filter(d => d.kelompok === k).map(d => {
    const banyak = kerja.temuan.flatMap(t => t.bukti).filter(x => x.startsWith(d.id + '.')).length;
    return el('button', { type: 'button', data: { dokumen: d.id }, 'aria-current': panel.includes(d.id) && (banding || panel[0] === d.id) ? 'true' : null, saat: { click: () => { buka(d.id); tutupLaci(); } } },
      el('span', {}, d.nama), banyak ? el('i', { 'aria-label': `${banyak} bukti` }, String(banyak)) : kerja.dibaca.has(d.id) ? null : el('em', {}, 'Baru'));
  }))));
  pasangCincin();
}

function buka(id, diam){
  simpanGulir();
  if(banding && panel.includes(id) && panel[panelAktif] !== id) panelAktif = panel.indexOf(id);
  else panel[panelAktif] = id;
  kerja.dibaca.add(id);
  if(!diam) Suara.bunyi('kertas');
  gambarLembar(); gambarDaftar(); simpanKerja();
  kejadian({ jenis: 'buka', id });
}
function simpanGulir(){ for(const l of $('lembar').querySelectorAll('.dba-panel-lembar')) gulir[l.dataset.dokumen] = l.querySelector('.dba-gulung').scrollTop; }

function gambarLembar(){
  const wadah = $('lembar');
  wadah.classList.toggle('dua', banding);
  wadah.replaceChildren(...(banding ? [0, 1] : [panelAktif]).map(i => {
    const d = kasus.dokumen.find(x => x.id === panel[i]);
    const gulung = el('div', { kelas: 'dba-gulung', tabindex: '-1' }, d ? gambarDokumen(d) : el('p', { kelas: 'dba-pilih-dulu' }, 'Pilih dokumen kedua dari daftar.'));
    return el('section', { kelas: 'dba-panel-lembar' + (banding && i === panelAktif ? ' aktif' : ''), data: { dokumen: d ? d.id : '', panel: String(i) } },
      banding ? el('button', { type: 'button', kelas: 'dba-judul-panel', saat: { click: () => { panelAktif = i; tandaiPanel(); } } }, d ? d.nama : 'Dokumen kedua') : null, gulung);
  }));
  muatkanTabel(wadah);
  for(const l of wadah.querySelectorAll('.dba-panel-lembar')) l.querySelector('.dba-gulung').scrollTop = gulir[l.dataset.dokumen] || 0;
  segarkan();
}
// Lebar layar bisa berubah saat smartphone diputar, jadi tabelnya diukur ulang.
let lebarLembar = 0;
if($('lembar')) new ResizeObserver(([x]) => { const w = Math.round(x.contentRect.width); if(w && w !== lebarLembar){ lebarLembar = w; muatkanTabel($('lembar'), true); } }).observe($('lembar'));
function tandaiPanel(){ for(const l of $('lembar').querySelectorAll('.dba-panel-lembar')) l.classList.toggle('aktif', +l.dataset.panel === panelAktif); gambarDaftar(); }

function aturBanding(hidup){
  simpanGulir();
  banding = hidup;
  if(hidup){ if(panelAktif === 1){ panel.reverse(); } panel[1] = null; panelAktif = 1; }
  else { if(!panel[panelAktif]) panelAktif = 0; panel = [panel[panelAktif], null]; panelAktif = 0; }
  Suara.bunyi('kertas'); gambarAlat(); gambarLembar(); gambarDaftar();
}

// Memperbarui semua tanda di layar setelah pekerjaan berubah.
function segarkan(){
  pasangTanda($('lembar'), kerja);
  muatkanTabel($('lembar'));
  const n = kerja.temuan.length;
  $('mejaHitung').textContent = `${n} anomali dicatat` + (TINGKAT[kasus.tingkat].beritahuJumlah ? `, cari ${kasus.anomali.length}` : '');
  $('bawahTemuanTeks').textContent = `Anomali (${n})`;
  $('tombolSubmit').disabled = n === 0;
  pasangCincin();
}

/* ---------- Klik pada komponen ---------- */

function tekanKomponen(k, x, y){
  const kunci = k.dataset.kunci, p = k.closest('.dba-panel-lembar');
  if(banding && p && +p.dataset.panel !== panelAktif){ panelAktif = +p.dataset.panel; tandaiPanel(); }
  if(modeBukti) return tambahAtauLepas(kunci);
  if(alat === 'sorot') return sorot(kunci, kerja.sorot[kunci] === atur.warna ? null : atur.warna);
  if(alat === 'cek') return tandaCek(kunci);
  if(alat === 'hapus'){ if(!kerja.sorot[kunci] && !kerja.cek.has(kunci)) return; delete kerja.sorot[kunci]; kerja.cek.delete(kunci); Suara.bunyi('hapus'); return usai(); }
  bukaMenu(k, x, y);
}
function usai(){ segarkan(); simpanKerja(); gambarSamping(); gambarDaftar(); }
function sorot(kunci, warna){ if(warna) kerja.sorot[kunci] = warna; else delete kerja.sorot[kunci]; Suara.bunyi(warna ? 'sorot' : 'hapus'); usai(); if(warna) kejadian({ jenis: 'sorot', id: kunci }); }
function tandaCek(kunci){ const ada = kerja.cek.has(kunci); ada ? kerja.cek.delete(kunci) : kerja.cek.add(kunci); Suara.bunyi(ada ? 'hapus' : 'cek'); usai(); }

/*
  Temuan dan buktinya.

  Satu temuan adalah satu anomali menurut pemain, dan boleh didukung beberapa
  baris. Yang mengelompokkan selalu pemain. Kalau game menggabungkannya sendiri,
  pemain langsung tahu bahwa tebakannya benar.
*/
const temuanDari = (kunci) => kerja.temuan.find(t => t.bukti.includes(kunci)) || null;
const nomorTemuan = (t) => kerja.temuan.indexOf(t) + 1;

// tujuan: sebuah temuan, 'baru' untuk temuan baru, atau null untuk melepas.
function tempatkan(kunci, tujuan){
  const asal = temuanDari(kunci);
  if(asal) asal.bukti = asal.bukti.filter(x => x !== kunci);
  if(tujuan === 'baru') kerja.temuan.push({ bukti: [kunci] });
  else if(tujuan) tujuan.bukti.push(kunci);
  kerja.temuan = kerja.temuan.filter(t => t.bukti.length);
  if(modeBukti && !kerja.temuan.includes(modeBukti)) aturModeBukti(null); else if(modeBukti) aturModeBukti(modeBukti);
  Suara.bunyi(tujuan ? 'stempel' : 'hapus'); usai();
  kejadian({ jenis: 'ubah', id: kunci });
  if(tujuan === 'baru' && !kasus.tuntunan && !atur.tahuBukti) jelaskanBukti();
}

function aturModeBukti(t){
  modeBukti = t;
  $('spandukBukti').hidden = !t; $('layarMeja').classList.toggle('mode-bukti', !!t);
  if(t) $('spandukTeks').textContent = `Menambah bukti untuk Anomali ${nomorTemuan(t)}. Klik baris di dokumen mana pun.`;
}
function tambahAtauLepas(kunci){ tempatkan(kunci, modeBukti.bukti.includes(kunci) ? null : modeBukti); }

// Penjelasan sekali saja untuk pemain yang melewati tutorial.
function jelaskanBukti(){
  $('pemanduTeks').textContent = 'Anomali pertama tercatat. Kalau ada baris lain yang menunjukkan masalah yang sama, tambahkan sebagai bukti untuk Anomali 1, bukan sebagai anomali baru. Satu bukti saja sebenarnya sudah cukup.';
  $('pemanduMengerti').hidden = false; $('pemandu').hidden = false; Suara.gumam(430);
}

let asalMenu = null;
function bukaMenu(k, x, y){
  const kunci = k.dataset.kunci, info = komponen.get(kunci), m = $('menuAksi'), asal = temuanDari(kunci), lain = kerja.temuan.filter(t => t !== asal);
  tutupMenu(); asalMenu = k; k.classList.add('terpilih'); Suara.bunyi('klik');
  const angka = angkaKomponen(info);
  const catatan = el('textarea', { id: 'isiCatatan', rows: '2', maxlength: '240', placeholder: 'Catatan untuk diri sendiri', 'aria-label': 'Catatan untuk baris ini' });
  catatan.value = kerja.catatan[kunci] || '';
  catatan.addEventListener('input', () => { const t = catatan.value.trim(); if(t) kerja.catatan[kunci] = t; else delete kerja.catatan[kunci]; pasangTanda($('lembar'), kerja); simpanKerja(); });
  catatan.addEventListener('change', () => { gambarSamping(); });
  m.replaceChildren(...[
    el('div', { kelas: 'dba-menu-kepala' }, el('p', {}, el('small', {}, info.dokumen.nama), namaKomponen(info)), el('button', { type: 'button', kelas: 'dba-ikon-tombol', 'aria-label': 'Tutup', saat: { click: () => tutupMenu(true) } }, ikon('ik-tutup'))),
    asal ? el('p', { kelas: 'dba-status-bukti' }, `Bukti untuk Anomali ${nomorTemuan(asal)}`) : null,
    asal ? el('div', { kelas: 'dba-aksi' },
        el('button', { type: 'button', kelas: 'dba-tombol kecil', id: 'menuTandai', saat: { click: () => { tempatkan(kunci, null); tutupMenu(true); } } }, 'Batalkan tanda'),
        asal.bukti.length > 1 ? el('button', { type: 'button', kelas: 'dba-tombol kecil', saat: { click: () => { tempatkan(kunci, 'baru'); tutupMenu(true); } } }, 'Jadikan anomali baru') : null)
      : el('button', { type: 'button', kelas: 'dba-tombol bahaya', id: 'menuTandai', saat: { click: () => { tempatkan(kunci, 'baru'); tutupMenu(true); } } }, ikon('ik-bendera'), lain.length ? 'Tandai sebagai anomali baru' : 'Tandai sebagai anomali'),
    lain.length ? el('div', { kelas: 'dba-gabung', id: 'menuGabung' }, el('p', {}, asal ? 'Salah tempat? Pindahkan buktinya.' : 'Masalahnya sama dengan yang sudah dicatat? Jadikan bukti tambahan.'),
        lain.map(t => el('button', { type: 'button', saat: { click: () => { tempatkan(kunci, t); tutupMenu(true); } } }, el('b', {}, `${asal ? 'Pindahkan' : 'Tambahkan'} ke Anomali ${nomorTemuan(t)}`), el('small', {}, namaKomponen(komponen.get(t.bukti[0])))))) : null,
    el('div', { kelas: 'dba-menu-baris', id: 'menuSorot' }, el('span', {}, 'Highlight'), Object.entries(WARNA).map(([w, n]) => el('button', { type: 'button', kelas: 'dba-cat ' + w, 'aria-label': n, 'aria-pressed': String(kerja.sorot[kunci] === w), saat: { click: () => { atur.warna = w; simpanAtur(); sorot(kunci, kerja.sorot[kunci] === w ? null : w); gambarAlat(); tutupMenu(true); } } })),
      el('button', { type: 'button', kelas: 'dba-kecil', saat: { click: () => { tandaCek(kunci); tutupMenu(true); } } }, ikon('ik-cek'), kerja.cek.has(kunci) ? 'Batal cek' : 'Sudah dicek')),
    angka.length ? el('div', { kelas: 'dba-menu-baris' }, el('span', {}, 'Ke kalkulator'), angka.map(a => el('button', { type: 'button', kelas: 'dba-kecil', saat: { click: () => { kirimAngka(a); tutupMenu(true); } } }, a))) : null,
    catatan].filter(Boolean));
  m.hidden = false;
  // Di layar kecil menunya menjadi lembar bawah, jadi tidak perlu dihitung.
  if(innerWidth > 820){
    const w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(12, Math.min(x + 10, innerWidth - w - 12)) + 'px';
    m.style.top = Math.max(12, y + 14 + h > innerHeight ? y - h - 12 : y + 14) + 'px';
  } else m.style.left = m.style.top = '';
  $('menuTandai').focus({ preventScroll: true });
  kejadian({ jenis: 'klik', id: kunci });
  pasangCincin();
}
function tutupMenu(kembali){
  const m = $('menuAksi'); if(m.hidden) return;
  m.hidden = true;
  for(const t of $('lembar').querySelectorAll('.terpilih')) t.classList.remove('terpilih');
  if(kembali && asalMenu && asalMenu.isConnected) asalMenu.focus({ preventScroll: true });
}

/* ---------- Alat ---------- */

function gambarAlat(){
  for(const b of $('alatUtama').children) b.setAttribute('aria-pressed', String(b.dataset.alat === alat));
  $('layarMeja').dataset.alat = alat;
  $('alatWarna').hidden = alat !== 'sorot';
  $('alatWarna').replaceChildren(...Object.entries(WARNA).map(([w, n]) => el('button', { type: 'button', kelas: 'dba-cat ' + w, 'aria-label': n, 'aria-pressed': String(atur.warna === w), saat: { click: () => { atur.warna = w; simpanAtur(); gambarAlat(); } } })));
  $('alatBanding').setAttribute('aria-pressed', String(banding));
  $('alatKalkulator').setAttribute('aria-pressed', String(tabSamping === 'kalkulator'));
  const sisaHint = TINGKAT[kasus.tingkat].hint - kerja.hint.length;
  $('alatHintTeks').textContent = `Hint (${sisaHint})`;
  $('alatHint').disabled = sisaHint <= 0;
  const huruf = (1 + atur.huruf * 0.08).toFixed(2);
  if($('layarMeja').style.getPropertyValue('--dba-huruf') !== huruf){ $('layarMeja').style.setProperty('--dba-huruf', huruf); muatkanTabel($('lembar'), true); }
}
function pilihAlat(a){ alat = a; tutupMenu(); if(modeBukti){ aturModeBukti(null); gambarSamping(); } Suara.bunyi('klik'); gambarAlat(); }

/*
  Hint berupa clue, bukan jawaban. Clue diambil dari anomali yang belum
  ditemukan, supaya tidak terbuang untuk hal yang sudah dicatat.
*/
async function mintaHint(){
  const batas = TINGKAT[kasus.tingkat].hint, harga = hargaHint(kasus);
  if(kerja.hint.length >= batas) return;
  if(!await tanya('Minta hint?', `Anda akan mendapat satu clue, bukan jawabannya. Tersisa ${batas - kerja.hint.length} dari ${batas} hint di stage ini.${harga ? ` Skor akhir dikurangi ${harga} poin.` : ''}`, 'Minta hint', 'Batal')) return;
  const ketemu = new Set(kerja.temuan.flatMap(t => [...anomaliTemuan(t)])), a = kasus.anomali.find(x => !ketemu.has(x.id) && !kerja.hint.includes(x.id));
  if(!a) return kabari('Tidak ada clue lain untuk stage ini. Periksa kembali setiap anomali sebelum menyerahkan laporan.');
  Suara.bunyi('petunjuk'); kerja.hint.push(a.id); tabSamping = 'temuan'; usai(); gambarAlat(); bukaLaci('samping');
}

function kirimAngka(a){
  const n = a.startsWith('(') ? '−' + a.slice(1, -1) : a;
  kalkulator += /[\d)%]$/.test(kalkulator) ? ' + ' + (n.startsWith('−') ? `(${n})` : n) : n;
  tabSamping = 'kalkulator'; gambarSamping(); gambarAlat(); bukaLaci('samping');
}

/* ---------- Panel samping ---------- */

function gambarSamping(){
  const tab = (id, nama) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(tabSamping === id), saat: { click: () => { tabSamping = id; gambarSamping(); gambarAlat(); } } }, nama);
  const isi = { temuan: isiTemuan, catatan: isiCatatan, kalkulator: isiKalkulator }[tabSamping]();
  $('samping').replaceChildren(el('div', { kelas: 'dba-tab', role: 'tablist' }, tab('temuan', `Anomali (${kerja.temuan.length})`), tab('catatan', 'Catatan'), tab('kalkulator', 'Kalkulator')), el('div', { kelas: 'dba-isi-tab' }, isi));
}
function barisDaftar(kunci, tambahan, hapus){
  const info = komponen.get(kunci);
  return el('li', {}, el('button', { type: 'button', kelas: 'dba-lompat', saat: { click: () => { tutupLaci(); lompatKe(kunci); } } }, el('small', {}, info.dokumen.nama), namaKomponen(info), tambahan ? el('q', {}, tambahan) : null),
    hapus ? el('button', { type: 'button', kelas: 'dba-ikon-tombol', 'aria-label': 'Lepas bukti ' + namaKomponen(info), saat: { click: hapus } }, ikon('ik-tutup')) : null);
}
function isiTemuan(){
  const p = kerja.hint.map(id => kasus.anomali.find(a => a.id === id).clue);
  return [
    p.length ? el('div', { kelas: 'dba-hint' }, el('h3', {}, kasus.nomor ? 'Hint dari senior' : 'Hint dari Si Hantu Biru'), p.map(t => el('p', {}, t))) : null,
    kerja.temuan.length ? kerja.temuan.map((t, i) => el('section', { kelas: 'dba-anomali' + (modeBukti === t ? ' aktif' : '') },
        el('h3', {}, `Anomali ${i + 1}`, el('span', {}, `${t.bukti.length} bukti`)),
        el('ul', {}, t.bukti.map(k => barisDaftar(k, kerja.catatan[k], () => tempatkan(k, null)))),
        el('button', { type: 'button', kelas: 'dba-tambah-bukti', 'aria-pressed': String(modeBukti === t), saat: { click: () => { aturModeBukti(modeBukti === t ? null : t); Suara.bunyi('klik'); gambarSamping(); if(modeBukti) tutupLaci(); } } }, modeBukti === t ? 'Selesai menambah bukti' : 'Tambah bukti')))
      : el('p', { kelas: 'dba-kosong' }, 'Belum ada anomali. Klik satu baris di dokumen, lalu pilih Tandai sebagai anomali.'),
    el('p', { kelas: 'dba-info-bukti' }, 'Satu anomali boleh didukung satu bukti atau lebih, dari dokumen mana pun. Baris yang menunjukkan masalah yang sama cukup dicatat sebagai satu anomali.'),
  ];
}
function isiCatatan(){
  const semua = Object.keys(kerja.catatan).filter(k => komponen.has(k));
  return semua.length ? el('ul', { kelas: 'dba-temuan' }, semua.map(k => barisDaftar(k, kerja.catatan[k]))) : el('p', { kelas: 'dba-kosong' }, 'Belum ada catatan. Klik satu baris, lalu tulis catatannya di kotak paling bawah.');
}
function isiKalkulator(){
  const layar = el('input', { type: 'text', inputmode: 'text', 'aria-label': 'Rumus kalkulator', placeholder: 'Contoh: 1.480 - 1.210', maxlength: '160', autocomplete: 'off' });
  const hasil = el('output', { 'aria-live': 'polite' });
  const segar = () => { kalkulator = layar.value; const h = hitung(kalkulator); hasil.textContent = h === null ? '0' : Number.isFinite(h) ? tulis(h) : 'Belum lengkap'; };
  const selesai = () => { const h = hitung(layar.value); if(h === null || !Number.isFinite(h)) return; riwayat.unshift(`${layar.value.trim()} = ${tulis(h)}`); riwayat.length = Math.min(riwayat.length, 6); kalkulator = tulis(h); Suara.bunyi('klik'); gambarSamping(); };
  layar.value = kalkulator; layar.addEventListener('input', segar);
  layar.addEventListener('keydown', (e) => { if(e.key === 'Enter'){ e.preventDefault(); selesai(); } });
  segar();
  const tekan = (t) => { Suara.bunyi('klik'); if(t === '=') return selesai(); layar.value = t === 'C' ? '' : t === '⌫' ? layar.value.trimEnd().slice(0, -1).trimEnd() : layar.value + (/[-+×÷]/.test(t) ? ` ${t} ` : t); segar(); };
  const NAMA = { C: 'Bersihkan', '⌫': 'Hapus satu', '÷': 'Bagi', '×': 'Kali', '-': 'Kurang', '+': 'Tambah', '=': 'Sama dengan' };
  return el('div', { kelas: 'dba-kalkulator' }, layar, hasil,
    el('div', { kelas: 'dba-tuts' }, ['C', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', ',', '%', '+', '='].map(t => el('button', { type: 'button', 'aria-label': NAMA[t] || null, kelas: t === '=' ? 'sama' : null, saat: { click: () => tekan(t) } }, t))),
    el('p', { kelas: 'dba-kosong' }, 'Klik satu baris di dokumen untuk mengirim angkanya ke sini.'),
    riwayat.length ? el('ul', { kelas: 'dba-riwayat' }, riwayat.map(r => el('li', {}, r))) : null);
}

function lompatKe(kunci){
  const d = kunci.split('.')[0];
  if(panel[panelAktif] !== d) buka(d);
  const k = $('lembar').querySelector(`.dba-panel-lembar[data-dokumen="${d}"] [data-kunci="${kunci}"]`);
  if(!k) return;
  k.scrollIntoView({ block: 'center' }); k.classList.remove('kedip'); void k.offsetWidth; k.classList.add('kedip'); k.focus({ preventScroll: true });
}

/* ---------- Pencarian ---------- */

function cari(){
  const q = $('inputCari').value.trim().toLowerCase(), h = $('hasilCari');
  if(q.length < 2){ h.hidden = true; return; }
  const cocok = [...komponen].filter(([, i]) => i.sel.join(' ').toLowerCase().includes(q));
  h.replaceChildren(el('p', {}, cocok.length ? `${cocok.length} baris ditemukan` : 'Tidak ditemukan'), ...cocok.slice(0, 30).map(([k, i]) => el('button', { type: 'button', saat: { click: () => { h.hidden = true; lompatKe(k); } } }, el('small', {}, i.dokumen.nama), namaKomponen(i))));
  h.hidden = false;
}

/* ---------- Laci untuk layar kecil ---------- */

function bukaLaci(nama){ if(innerWidth > 1100 || (nama === 'daftar' && innerWidth > 820)) return; tutupMenu(); $('ruang').dataset.laci = nama; pasangCincin(); }
function tutupLaci(){ delete $('ruang').dataset.laci; }

/*
  Penjelasan tiap alat. Bisa dibuka lagi kapan saja lewat tombol Tutorial, di
  stage mana pun.
*/
const TUR = [
  { judul: 'Selamat datang di meja audit', teks: 'Saya Si Hantu Biru. Saya jelaskan dulu semua alat di meja ini, satu per satu. Tekan Lanjut untuk maju dan Kembali untuk mengulang.' },
  { sasaran: ['#daftarDokumen', '#bawahDokumen'], judul: 'Dokumen', teks: 'Semua dokumen klien ada di sini. Tanda Baru berarti belum dibuka, dan angka merah menunjukkan banyaknya bukti yang sudah ditandai. Surat Tugas berisi arahan, jadi hanya untuk dibaca.' },
  { sasaran: '#lembar', judul: 'Lembar kerja', teks: 'Dokumen yang dibuka tampil di sini. Klik satu baris untuk membuka menunya. Dari menu itu Anda bisa menandai anomali, memberi highlight, menulis catatan, dan mengirim angkanya ke kalkulator.' },
  { sasaran: '[data-alat=pilih]', judul: 'Pilih', teks: 'Alat utama. Selama Pilih aktif, klik pada baris selalu membuka menu aksi. Kembalilah ke sini setelah selesai memakai alat lain.' },
  { sasaran: '[data-alat=sorot]', judul: 'Highlight', teks: 'Mewarnai baris supaya mudah ditemukan lagi. Pilih warnanya, lalu klik baris yang ingin diwarnai. Highlight hanya untuk Anda sendiri dan tidak memengaruhi skor.' },
  { sasaran: '[data-alat=cek]', judul: 'Sudah dicek', teks: 'Memberi tanda pada baris yang sudah Anda cocokkan dan ternyata benar. Berguna supaya tidak memeriksa baris yang sama dua kali.' },
  { sasaran: '[data-alat=hapus]', judul: 'Hapus', teks: 'Menghapus highlight dan tanda sudah dicek dari baris yang diklik. Tanda anomali tidak ikut terhapus.' },
  { sasaran: '#alatBanding', judul: 'Bandingkan', teks: 'Membuka dua dokumen berdampingan. Pakai ini untuk mencocokkan catatan klien dengan bukti dari luar, misalnya buku bank dengan rekening koran.' },
  { sasaran: '#alatKalkulator', judul: 'Kalkulator', teks: 'Untuk menghitung selisih atau persentase. Angka dari dokumen bisa dikirim langsung lewat menu aksi, jadi tidak perlu diketik ulang.' },
  { sasaran: '#alatHint', judul: 'Hint', teks: 'Memberi satu clue kalau Anda buntu, bukan jawabannya. Tersedia di Tutorial dan level Easy, paling banyak 2 kali dalam satu stage.' },
  { sasaran: '#alatTutorial', judul: 'Tutorial', teks: 'Tombol ini membuka kembali penjelasan yang sedang Anda baca. Tersedia di semua stage.' },
  { sasaran: '.dba-cari', judul: 'Cari', teks: 'Mencari kata atau angka di semua dokumen sekaligus. Coba cari nama perusahaan atau nomor faktur yang mencurigakan.' },
  { sasaran: '.dba-huruf', judul: 'Ukuran huruf', teks: 'Memperbesar atau memperkecil tulisan di dokumen.' },
  { sasaran: ['#samping', '#bawahTemuan'], judul: 'Anomali dan bukti', teks: 'Semua anomali yang Anda catat terkumpul di sini. Satu anomali boleh punya lebih dari satu bukti, dan bukti bisa ditambah lewat tombol Tambah bukti.' },
  { sasaran: '#tombolSuara', judul: 'Volume', teks: 'Mengatur volume ambiance, misalnya hujan, dan volume SFX, misalnya klik dan kertas. Suara scene animasi punya pengatur sendiri di layar scene.' },
  { sasaran: '#tombolSubmit', judul: 'Submit report', teks: 'Menyerahkan laporan setelah Anda yakin. Akhir ceritanya bergantung pada anomali yang Anda temukan.' },
];
function bukaTur(selesai){ tutupMenu(); tutupLaci(); bukaPanelSuara(false); $('pemandu').classList.add('sembunyi'); mulaiTur(TUR, () => { $('pemandu').classList.remove('sembunyi'); if(selesai) selesai(); }); }

/* ============================================================
   5. Tuntunan tutorial
   ============================================================ */

const anomaliTemuan = (t) => new Set(t.bukti.map(k => (anomaliDari(kasus, k) || {}).id).filter(Boolean));

// Syarat langkah dibaca dari keadaan meja, jadi urutan kerja pemain bebas.
function sudahBeres(w){
  if(w.jenis === 'buka') return panel[panelAktif] === w.id;
  if(w.jenis === 'tandai') return kerja.temuan.some(t => { const a = anomaliTemuan(t); return a.has(w.anomali) && a.size === 1; });
  if(w.jenis === 'gabung') return kerja.temuan.some(t => t.bukti.filter(k => (anomaliDari(kasus, k) || {}).id === w.anomali).length > 1);
  return false;
}
// Langkah bisa punya bentuk lain kalau pemain memulai dari baris yang berbeda.
function langkahKini(){
  const L = kasus && kasus.tuntunan && kasus.tuntunan[langkahTuntunan];
  return L && L.lain && temuanDari(L.lain.bila) ? { ...L, ...L.lain } : L;
}
function majuTuntunan(){
  if(langkahTuntunan >= 0 && kasus.tuntunan[langkahTuntunan].tunggu.jenis === 'gabung' && !atur.tahuBukti){ atur.tahuBukti = true; simpanAtur(); }
  langkahTuntunan++;
  const L = langkahKini();
  if(!L){ $('pemandu').hidden = true; pasangCincin(); return; }
  if(sudahBeres(L.tunggu)) return majuTuntunan();
  const terpisah = L.tunggu.jenis === 'gabung' && kerja.temuan.filter(t => anomaliTemuan(t).has(L.tunggu.anomali)).length > 1;
  $('pemanduTeks').textContent = terpisah ? L.keliru : L.teks; $('pemanduMengerti').hidden = true; $('pemandu').hidden = false; Suara.gumam(430);
  pasangCincin();
}
function kejadian(k){
  if(!kasus.tuntunan || langkahTuntunan < 0) return;
  const L = langkahKini(); if(!L) return;
  const w = L.tunggu;
  if((w.jenis === k.jenis && (!w.id || w.id === k.id)) || sudahBeres(w)) return majuTuntunan();
  if(k.jenis !== 'ubah') return;
  // Pemain yang mendahului tuntunan tidak ditahan di langkah lama.
  if(!['tandai', 'gabung'].includes(w.jenis)){
    const i = kasus.tuntunan.findIndex((x, n) => n > langkahTuntunan && x.tunggu.jenis === 'tandai');
    if(i > 0 && sudahBeres(kasus.tuntunan[i].tunggu)){ langkahTuntunan = i; majuTuntunan(); }
  } else if(L.keliru && temuanDari(k.id) && (anomaliDari(kasus, k.id) || {}).id === w.anomali){ $('pemanduTeks').textContent = L.keliru; Suara.gumam(430); }
}
function pasangCincin(){
  for(const c of document.querySelectorAll('.dba-cincin')) c.classList.remove('dba-cincin');
  const L = langkahKini(); if(!L || !L.sorot || $('layarMeja').hidden) return;
  const S = L.sorot, tambah = (e) => e && e.classList.add('dba-cincin');
  if(S.pilih) tambah(document.querySelector(S.pilih));
  if(S.komponen){ const k = $('lembar').querySelector(`[data-kunci="${S.komponen}"]`); if(k) tambah(k); else tunjukDokumen(S.komponen.split('.')[0]); }
  if(S.dokumen) tunjukDokumen(S.dokumen);
  function tunjukDokumen(id){ tambah($('daftarDokumen').querySelector(`[data-dokumen="${id}"]`)); if(innerWidth <= 820 && $('ruang').dataset.laci !== 'daftar') tambah($('bawahDokumen')); }
}

/* ============================================================
   6. Menyerahkan laporan dan hasil
   ============================================================ */

async function submit(){
  tutupMenu();
  const belum = kasus.dokumen.length - kerja.dibaca.size, n = kerja.temuan.length, total = kasus.anomali.length;
  const banding = !TINGKAT[kasus.tingkat].beritahuJumlah || n === total ? '' : n < total ? ` Di kasus ini ada ${total} anomali, jadi masih ada yang belum dicatat.` : ` Di kasus ini hanya ada ${total} anomali. Periksa lagi, mungkin ada bukti yang seharusnya digabung.`;
  if(!await tanya('Serahkan laporan?', `Anda melaporkan ${n} anomali dengan ${kerja.temuan.flatMap(t => t.bukti).length} bukti.${banding}` + (belum ? ` Masih ada ${belum} dokumen yang belum dibuka.` : ''), 'Submit report', 'Periksa lagi')) return;
  kejadian({ jenis: 'submit' });
  clearInterval(jamKerja);
  aturModeBukti(null);
  const H = nilai(kasus, kerja.temuan.map(t => t.bukti), kerja.hint.length), lama = await KafbeStorage.getBest(idSkor(stage));
  if(H.skor > lama) await KafbeStorage.setBest(idSkor(stage), H.skor);
  simpan(KUNCI_KERJA, null);
  $('pemandu').hidden = true; langkahTuntunan = -1;
  await tirai(true);
  Suara.suasana('');
  await penutup(H.lulus);
  gambarHasil(H, lama);
  tampilkan('layarHasil'); $('layarHasil').scrollTop = 0;
  Suara.suasana('kantor'); await tirai(false);
  Suara.bunyi(H.lulus ? 'sukses' : 'gagal');
}

function gambarHasil(H, lama){
  const berikut = STAGE_SIAP.slice(STAGE_SIAP.indexOf(stage) + 1).find(s => !comingSoon(s)), menit = Math.floor(kerja.detik / 60), detik = kerja.detik % 60;
  const sebut = (k) => `${komponen.get(k).dokumen.nama}: ${namaKomponen(komponen.get(k))}`;
  const deret = (n) => n.map(x => 'Anomali ' + x).join(' dan ');
  const kartu = (t, terbuka) => {
    const A = t.anomali, ketemu = t.bukti.length > 0, campur = H.tercampur.filter(x => t.nomor.includes(x.nomor)).map(x => x.nomor);
    return el('li', { kelas: ketemu ? 'benar' : 'terlewat' }, el('span', { kelas: 'dba-cap' }, ketemu ? `Ditemukan, ${deret(t.nomor)} di laporan Anda` : 'Terlewat'),
      ketemu || terbuka ? [el('h4', {}, A.judul), el('p', {}, A.penjelasan), el('p', { kelas: 'dba-istilah' }, A.istilah),
          ketemu ? el('div', { kelas: 'dba-bukti-anda' }, el('b', {}, 'Bukti Anda'), el('ul', {}, t.bukti.map(k => el('li', {}, sebut(k))))) : null,
          t.nomor.length > 1 ? el('p', { kelas: 'dba-saran' }, `Anda mencatatnya terpisah sebagai ${deret(t.nomor)}. Masalahnya sama, jadi dihitung satu anomali. Lain kali gabungkan sebagai bukti.`) : null,
          campur.length ? el('p', { kelas: 'dba-saran' }, `${deret(campur)} di laporan Anda memuat lebih dari satu masalah. Sebaiknya dipisah menjadi anomali sendiri.`) : null,
          el('p', { kelas: 'dba-lokasi-bukti' }, 'Bisa dilihat di ' + [...new Set(A.terima.map(k => komponen.get(k).dokumen.nama))].join(', ') + '.')]
        : [el('h4', {}, 'Satu anomali belum ditemukan'), el('p', {}, A.arah)]);
  };
  const daftar = el('ul', { kelas: 'dba-jawaban' });
  const isiDaftar = (terbuka) => daftar.replaceChildren(...H.anomali.map(t => kartu(t, terbuka)));
  isiDaftar(H.lulus);
  // Kalau belum lulus, jawabannya tidak langsung dibuka supaya masih ada
  // alasan untuk mencoba lagi. Yang ditampilkan hanya arah pencariannya.
  const bukaJawaban = !H.lulus && H.terlewat ? el('button', { type: 'button', kelas: 'dba-tombol', saat: { click: () => { isiDaftar(true); bukaJawaban.remove(); } } }, 'Buka semua jawaban') : null;
  const angka = (n, t, kelas = '') => el('div', { kelas }, el('b', {}, String(n)), el('span', {}, t));

  $('layarHasil').replaceChildren(el('div', { kelas: 'dba-hasil-isi' },
    el('header', { kelas: H.lulus ? 'lulus' : 'gagal' },
      el('p', { kelas: 'dba-atas-judul' }, `${kasus.nomor ? 'Stage ' + kasus.nomor : 'Tutorial'}, ${kasus.klien}`),
      el('h2', {}, kasus.akhir[H.lulus ? 'sukses' : 'gagal'].judul),
      el('div', { kelas: 'dba-skor' }, el('div', { kelas: 'dba-lingkar', style: `--n:${H.skor}`, role: 'img', 'aria-label': `Skor ${H.skor} persen` }, el('b', {}, H.skor + '%')), gambarBintang(bintang(H.skor)),
        el('div', { kelas: 'dba-angka' }, angka(H.benar, `benar dari ${H.jumlah}`, 'benar'), angka(H.salah.length, 'salah tandai', 'salah'), angka(H.terlewat, 'terlewat'), angka(`${menit}:${String(detik).padStart(2, '0')}`, 'waktu audit'))),
      el('p', {}, H.lulus ? (berikut ? `${lama < BATAS_LULUS ? 'Stage berikutnya terbuka' : 'Stage berikutnya sudah terbuka'}: ${berikut.kasus.klien}.` : ditutup.length && baca(KUNCI_UJI) !== true ? 'Stage berikutnya masih Coming Soon.' : 'Ini stage terakhir. Kembali ke menu untuk melihat seluruh perjalanan karier Adit.') : `Dibutuhkan skor ${BATAS_LULUS} untuk lulus.`, H.skor > lama && lama ? ` Skor terbaik Anda naik dari ${lama} menjadi ${H.skor}.` : '', kerja.hint.length && hargaHint(kasus) ? ` Hint mengurangi ${kerja.hint.length * hargaHint(kasus)} poin.` : ''),
      el('div', { kelas: 'dba-aksi' },
        H.lulus && berikut ? el('button', { type: 'button', kelas: 'dba-tombol emas', saat: { click: () => mulai(berikut, false) } }, 'Stage berikutnya') : null,
        el('button', { type: 'button', kelas: 'dba-tombol' + (H.lulus ? '' : ' emas'), saat: { click: () => mulai(stage, false) } }, 'Ulangi audit'),
        el('button', { type: 'button', kelas: 'dba-tombol', saat: { click: keMenu } }, 'Kembali ke menu'))),
    el('section', {}, el('h3', {}, 'Anomali di kasus ini'), daftar, bukaJawaban),
    H.salah.length ? el('section', {}, el('h3', {}, 'Yang sebenarnya wajar'), el('ul', { kelas: 'dba-jawaban' }, H.salah.map(x => el('li', { kelas: 'salah' }, el('span', { kelas: 'dba-cap' }, x.terselip ? `Bukti keliru di Anomali ${x.nomor}` : `Anomali ${x.nomor}, salah tandai`),
      x.bukti.map(k => [el('h4', {}, sebut(k)), el('p', {}, kasus.wajar[k] || 'Baris ini sudah sesuai dengan dokumen lain dan bukan bagian dari anomali.')]).flat())))) : null,
    H.kurang.length ? el('section', {}, el('h3', {}, 'Terkait, tetapi belum cukup'), el('ul', { kelas: 'dba-jawaban' }, H.kurang.map(x => el('li', { kelas: 'terlewat' }, el('span', { kelas: 'dba-cap' }, `Anomali ${x.nomor}, tidak mengurangi skor`), x.bukti.map(k => el('h4', {}, sebut(k))), el('p', {}, 'Baris ini ikut terdampak, tetapi tidak menunjukkan masalahnya secara langsung. Cari baris yang menjadi sumbernya.'))))) : null));
}

/* ============================================================
   7. Sambungan tombol dan keyboard
   ============================================================ */

/*
  Pengatur volume. Baris yang sama dipakai di menu, meja audit, dan layar
  scene, dan semuanya selalu menunjukkan nilai yang sama.
*/
const SALURAN = {
  ambiance: { nama: 'Ambiance', ket: 'Hujan dan suara latar' },
  sfx: { nama: 'SFX', ket: 'Klik, kertas, highlight' },
  scene: { nama: 'Scene', ket: 'Semua suara scene animasi' },
};
const volumeLalu = {};
function gantiVolume(k, nilai){
  if(atur.volume[k] > 0) volumeLalu[k] = atur.volume[k];
  atur.volume[k] = nilai; simpanAtur(); pasangSuara();
}
function barisVolume(k){
  const S = SALURAN[k];
  return el('div', { kelas: 'dba-volume', data: { saluran: k } },
    el('button', { type: 'button', kelas: 'dba-ikon-tombol', saat: { click: (e) => { Suara.siapkan(); gantiVolume(k, atur.volume[k] ? 0 : volumeLalu[k] || VOLUME_AWAL); if(e.detail) e.currentTarget.blur(); } } }),
    el('label', {}, el('span', {}, el('b', {}, S.nama), el('output', {})), el('input', { type: 'range', min: 0, max: 100, step: 1, 'aria-label': `Volume ${S.nama}`, title: S.ket, saat: {
      input: (e) => { Suara.siapkan(); gantiVolume(k, +e.target.value); },
      // Contoh bunyi saat penggesernya dilepas, supaya kerasnya bisa dinilai.
      change: () => { if(k === 'sfx') Suara.bunyi('sorot'); else if(k === 'scene' && $('layarAdegan').hidden){ Suara.aturModus('scene'); Suara.bunyi('benar'); Suara.aturModus('meja'); } },
    } })));
}
function pasangSuara(){
  for(const [k, v] of Object.entries(atur.volume)){
    Suara.atur(k, v);
    for(const b of document.querySelectorAll(`.dba-volume[data-saluran="${k}"]`)){
      b.querySelector('input').value = v; b.querySelector('output').textContent = v;
      const t = b.querySelector('button'); t.replaceChildren(ikon(v ? 'ik-suara' : 'ik-bisu')); t.setAttribute('aria-label', `${v ? 'Bisukan' : 'Bunyikan'} ${SALURAN[k].nama}`);
    }
  }
  $('tombolSuara').replaceChildren(ikon(atur.volume.ambiance || atur.volume.sfx ? 'ik-suara' : 'ik-bisu'));
}
function bukaPanelSuara(buka){ $('panelSuara').hidden = !buka; $('tombolSuara').setAttribute('aria-expanded', String(buka)); }
function pasangPilihanMode(){ for(const r of document.querySelectorAll('input[name=mode]')) r.checked = r.value === atur.mode; }

function sambungkan(){
  const S = saranMode();
  $(S.saran === 'kompleks' ? 'saranKompleks' : 'saranSimple').hidden = false;
  if(!atur.mode || (atur.mode === 'kompleks' && !S.gl2)) atur.mode = S.saran;
  if(!S.gl2) document.querySelector('input[value=kompleks]').disabled = true;
  $('suaraMenu').append(...Object.keys(SALURAN).map(barisVolume)); $('panelSuara').append(barisVolume('ambiance'), barisVolume('sfx')); $('suaraScene').append(barisVolume('scene'));
  pasangPilihanMode(); pasangSuara();
  $('pilihMode').addEventListener('change', (e) => { atur.mode = e.target.value; simpanAtur(); });
  $('tombolSuara').addEventListener('click', () => bukaPanelSuara($('panelSuara').hidden));
  $('hapusProgres').addEventListener('click', async () => {
    if(!await tanya('Hapus progres?', 'Skor semua stage dan audit yang belum selesai di device ini akan dihapus. Tindakan ini tidak bisa dibatalkan.', 'Hapus', 'Batal')) return;
    for(const s of STAGE_SIAP) await KafbeStorage.setBest(idSkor(s), 0);
    simpan(KUNCI_KERJA, null); gambarMenu();
  });
  $('modeUjiMati').addEventListener('click', () => { simpan(KUNCI_UJI, null); gambarMenu(); });
  // Saklarnya ada di halaman admin, jadi menu ikut menyesuaikan kalau diubah dari tab lain.
  addEventListener('storage', e => { if(e.key === KUNCI_UJI && $('game').hidden) gambarMenu(); });
  $('pindahSimple').addEventListener('click', () => { atur.mode = 'simple'; simpanAtur(); pasangPilihanMode(); $('adeganLewati').click(); });
  $('tombolKeluar').addEventListener('click', () => { simpanKerja(); tutupMenu(); keMenu(); });
  $('tombolSubmit').addEventListener('click', submit);
  $('spandukSelesai').addEventListener('click', () => { aturModeBukti(null); gambarSamping(); });
  $('pemanduMengerti').addEventListener('click', () => { atur.tahuBukti = true; simpanAtur(); $('pemandu').hidden = true; });
  $('alatUtama').addEventListener('click', (e) => { const b = e.target.closest('[data-alat]'); if(b) pilihAlat(b.dataset.alat); });
  $('alatBanding').addEventListener('click', () => aturBanding(!banding));
  $('alatKalkulator').addEventListener('click', () => { const buka = tabSamping !== 'kalkulator' || $('ruang').dataset.laci !== 'samping' && innerWidth <= 1100; tabSamping = buka ? 'kalkulator' : 'temuan'; gambarSamping(); gambarAlat(); buka ? bukaLaci('samping') : tutupLaci(); Suara.bunyi('klik'); });
  $('alatHint').addEventListener('click', mintaHint);
  sambungkanTur(Suara.bunyi);
  $('alatTutorial').addEventListener('click', () => bukaTur());
  const huruf = (n) => { atur.huruf = Math.max(-1, Math.min(4, atur.huruf + n)); simpanAtur(); gambarAlat(); };
  $('hurufKecil').addEventListener('click', () => huruf(-1)); $('hurufBesar').addEventListener('click', () => huruf(1));
  $('bawahDokumen').addEventListener('click', () => $('ruang').dataset.laci === 'daftar' ? tutupLaci() : bukaLaci('daftar'));
  $('bawahTemuan').addEventListener('click', () => { if($('ruang').dataset.laci === 'samping') return tutupLaci(); tabSamping = 'temuan'; gambarSamping(); gambarAlat(); bukaLaci('samping'); });
  $('inputCari').addEventListener('input', cari); $('inputCari').addEventListener('focus', cari);

  $('lembar').addEventListener('click', (e) => { const k = e.target.closest('[data-kunci]'); if(k && !getSelection().toString()) tekanKomponen(k, e.clientX, e.clientY); });
  $('lembar').addEventListener('keydown', (e) => { const k = e.target.closest('[data-kunci]'); if(k && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); const r = k.getBoundingClientRect(); tekanKomponen(k, r.left + 40, r.bottom - 8); } });
  document.addEventListener('pointerdown', (e) => {
    if(!e.target.closest('#menuAksi') && !e.target.closest('[data-kunci]')) tutupMenu();
    if(!e.target.closest('.dba-cari')) $('hasilCari').hidden = true;
    if(!e.target.closest('.dba-wadah-suara')) bukaPanelSuara(false);
    if($('ruang').dataset.laci && e.target.id === 'lembar') tutupLaci();
  });
  document.addEventListener('keydown', (e) => {
    if($('game').hidden || $('layarMeja').hidden || $('tanya').open || turBerjalan()) return;
    if(e.key === 'Escape'){ tutupMenu(true); bukaPanelSuara(false); if(modeBukti){ aturModeBukti(null); gambarSamping(); } $('hasilCari').hidden = true; tutupLaci(); return; }
    if(e.target.closest('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const aksi = { 1: () => pilihAlat('pilih'), 2: () => pilihAlat('sorot'), 3: () => pilihAlat('cek'), 4: () => pilihAlat('hapus'), b: () => innerWidth > 820 && aturBanding(!banding), k: () => $('alatKalkulator').click(), '/': () => $('inputCari').focus() }[e.key.toLowerCase()];
    if(aksi){ e.preventDefault(); aksi(); }
  });
  addEventListener('pagehide', () => { if(kerja && !$('layarMeja').hidden) simpanKerja(); });
}

// Halaman ini bisa ditutup dari admin. Kalau begitu, isinya sudah diganti.
if($('game')){
  sambungkan();
  const terapkan = ({ tutup }) => { ditutup = tutup; if($('game') && $('game').hidden) gambarMenu(); };
  // Tanpa pengaturan situs, misalnya karena filenya gagal dimuat, semua stage terbuka.
  window.KafbeSitus && window.KafbeSitus.pantauGame ? window.KafbeSitus.pantauGame('menjadi-auditor', terapkan) : gambarMenu();
}
