/*
  Di Balik Angka: alur permainan.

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
import { daftarKomponen, anomaliDari, nilai, BATAS_LULUS, HARGA_PETUNJUK } from './mesin.js';
import { el, ikon, gambarDokumen, pasangTanda, namaKomponen, angkaKomponen } from './dokumen.js';
import { hitung, tulis } from './kalkulator.js';
import * as Suara from './suara.js';

const $ = (id) => document.getElementById(id);
const KUNCI_ATUR = 'kafbe_angka_atur', KUNCI_KERJA = 'kafbe_angka_kerja';
const WARNA = { kuning: 'Kuning', hijau: 'Hijau', merah: 'Merah muda' };
const baca = (k) => { try{ return JSON.parse(localStorage.getItem(k)) || null; }catch(e){ return null; } };
const simpan = (k, v) => { try{ v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const jeda = (ms) => new Promise(r => setTimeout(r, ms));
const idSkor = (s) => 'angka-' + s.kasus.id;

const atur = Object.assign({ mode: '', efek: true, latar: true, huruf: 0, warna: 'kuning' }, baca(KUNCI_ATUR));
const simpanAtur = () => simpan(KUNCI_ATUR, atur);

let kasus = null, komponen = null, kerja = null, stage = null;
let panel = [null, null], panelAktif = 0, banding = false, alat = 'pilih', tabSamping = 'temuan', kalkulator = '', riwayat = [];
let pemutar = null, jamKerja = null, langkahTuntunan = -1;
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

const terbuka = async (s) => {
  const i = STAGE_SIAP.indexOf(s);
  // Tutorial dan stage pertama selalu terbuka, jadi tutorial boleh dilewati.
  return i <= 1 || (await KafbeStorage.getBest(idSkor(STAGE_SIAP[i - 1]))) >= BATAS_LULUS;
};

async function gambarMenu(){
  const lanjut = baca(KUNCI_KERJA), wadah = $('daftarStage'), isi = [];
  for(const [kode, t] of Object.entries(TINGKAT)){
    const kartu = [];
    for(const s of STAGE.filter(x => x.tingkat === kode && x.kasus)){
      const K = s.kasus, buka = await terbuka(s), terbaik = await KafbeStorage.getBest(idSkor(s)), berjalan = lanjut && lanjut.id === K.id;
      const sebelum = STAGE_SIAP[STAGE_SIAP.indexOf(s) - 1];
      const tombol = !buka ? el('p', { kelas: 'dba-terkunci' }, ikon('ik-kunci'), `Capai skor ${BATAS_LULUS} di ${sebelum.nomor ? 'Stage ' + sebelum.nomor : 'Tutorial'} untuk membuka`)
        : el('div', { kelas: 'dba-aksi' },
            berjalan ? el('button', { type: 'button', kelas: 'dba-tombol emas', saat: { click: () => mulai(s, true) } }, 'Lanjutkan audit') : null,
            el('button', { type: 'button', kelas: 'dba-tombol' + (berjalan ? '' : ' utama'), saat: { click: () => mulai(s, false) } }, berjalan ? 'Mulai dari awal' : terbaik ? 'Main lagi' : 'Mulai'));
      kartu.push(el('article', { kelas: 'dba-stage' + (buka ? '' : ' kunci') },
        el('p', { kelas: 'dba-nomor' }, s.nomor ? 'Stage ' + s.nomor : 'Tutorial', terbaik ? el('b', { kelas: terbaik >= BATAS_LULUS ? 'lulus' : '' }, 'Skor terbaik ' + terbaik) : null),
        el('h4', {}, K.judul), el('p', { kelas: 'dba-klien' }, K.klien + (s.nomor ? '. ' + K.jenis : '')), el('p', {}, K.ringkas), tombol));
    }
    const nanti = STAGE.filter(x => x.tingkat === kode && !x.kasus).map(x => x.nomor);
    if(nanti.length) kartu.push(el('p', { kelas: 'dba-nanti' }, `Stage ${nanti.length > 2 ? nanti.slice(0, -1).join(', ') + ',' : nanti.slice(0, -1).join('')} dan ${nanti.at(-1)} segera hadir.`));
    isi.push(el('section', { kelas: 'dba-tingkat' }, el('h3', {}, t.jabatan, el('span', {}, kode === 'tutorial' ? 'Belajar memakai meja audit' : `${t.nama}. ${t.beritahuJumlah ? 'Jumlah kesalahan diberitahukan.' : 'Jumlah kesalahan tidak diberitahukan.'}`)), el('div', { kelas: 'dba-kisi' }, kartu)));
  }
  wadah.replaceChildren(...isi);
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

async function putarScene(babak){
  if(atur.mode !== 'kompleks') return false;
  tampilkan('layarAdegan');
  try{
    if(!pemutar){
      const { PemutarAdegan } = await import('./adegan.js');
      pemutar = new PemutarAdegan({ kanvas: $('kanvas'), lokasi: $('adeganLokasi'), kotak: $('adeganKotak'), nama: $('adeganNama'), jabatan: $('adeganJabatan'), teks: $('adeganTeks'), lewati: $('adeganLewati'), tirai: $('tirai') }, () => { $('pesanBerat').hidden = false; });
    }
    await pemutar.putar(babak);
    return true;
  }catch(err){
    console.warn('Scene tidak bisa diputar, beralih ke mode simple.', err);
    atur.mode = 'simple'; simpanAtur(); pasangPilihanMode();
    kabari('Browser ini belum bisa menampilkan scene 3D. Game dilanjutkan dengan mode simple.');
    return false;
  } finally { $('pesanBerat').hidden = true; }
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
  await kartuRingkas({ atas: kasus.nomor ? `Stage ${kasus.nomor}, ${T.jabatan}` : 'Tutorial', judul: kasus.judul, tombol: 'Mulai audit',
    isi: el('div', {}, el('dl', {}, el('dt', {}, 'Klien'), el('dd', {}, kasus.klien), el('dt', {}, 'Penugasan'), el('dd', {}, kasus.jenis)), el('p', {}, kasus.ringkas), el('p', {}, kasus.tujuan),
      el('p', { kelas: 'dba-penting' }, T.beritahuJumlah ? `Ada ${kasus.anomali.length} kesalahan yang harus ditemukan.` : 'Jumlah kesalahan tidak diberitahukan. Hal yang janggal belum tentu salah.')) });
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
  if(!lanjut && tersimpan && tersimpan.id !== s.kasus.id && tersimpan.tandai.length){
    const lain = STAGE_SIAP.find(x => x.kasus.id === tersimpan.id);
    if(lain && !await tanya('Mulai stage lain?', `Audit ${lain.kasus.klien} yang belum diserahkan akan dihapus.`, 'Ya, mulai', 'Batal')) return;
  }
  stage = s; kasus = s.kasus; komponen = daftarKomponen(kasus);
  const k = lanjut && tersimpan && tersimpan.id === kasus.id ? tersimpan : {};
  kerja = { tandai: new Set((k.tandai || []).filter(x => komponen.has(x))), cek: new Set(k.cek || []), sorot: k.sorot || {}, catatan: k.catatan || {}, dibaca: new Set(k.dibaca || []), petunjuk: k.petunjuk || 0, detik: k.detik || 0 };
  await tirai(true);
  bukaPermainan();
  if(!lanjut) await pembuka();
  bukaMeja();
}

function simpanKerja(){
  simpan(KUNCI_KERJA, { id: kasus.id, tandai: [...kerja.tandai], cek: [...kerja.cek], sorot: kerja.sorot, catatan: kerja.catatan, dibaca: [...kerja.dibaca], petunjuk: kerja.petunjuk, detik: kerja.detik });
}

function bukaMeja(){
  panel = [null, null]; panelAktif = 0; banding = false; alat = 'pilih'; tabSamping = 'temuan'; kalkulator = ''; riwayat = [];
  for(const k in gulir) delete gulir[k];
  tampilkan('layarMeja'); tutupMenu(); tutupLaci();
  $('mejaKlien').textContent = kasus.klien;
  $('mejaJabatan').textContent = (kasus.nomor ? `Stage ${kasus.nomor}, ` : '') + TINGKAT[kasus.tingkat].jabatan;
  $('alatPetunjuk').hidden = !kasus.petunjuk.length;
  $('inputCari').value = ''; $('hasilCari').hidden = true;
  Suara.suasana(kasus.suasana);
  gambarAlat(); gambarDaftar(); buka(kasus.dokumen[0].id, true); gambarSamping(); segarkan();
  clearInterval(jamKerja);
  jamKerja = setInterval(() => { if(!document.hidden && !$('layarMeja').hidden){ kerja.detik++; if(kerja.detik % 15 === 0) simpanKerja(); } }, 1000);
  tirai(false);
  langkahTuntunan = -1; $('pemandu').hidden = true;
  if(kasus.tuntunan) majuTuntunan();
}

/* ---------- Daftar dokumen dan lembar ---------- */

function gambarDaftar(){
  const kelompok = [...new Set(kasus.dokumen.map(d => d.kelompok))];
  $('daftarDokumen').replaceChildren(...kelompok.map(k => el('section', {}, el('h3', {}, k), kasus.dokumen.filter(d => d.kelompok === k).map(d => {
    const banyak = [...kerja.tandai].filter(x => x.startsWith(d.id + '.')).length;
    return el('button', { type: 'button', data: { dokumen: d.id }, 'aria-current': panel.includes(d.id) && (banding || panel[0] === d.id) ? 'true' : null, saat: { click: () => { buka(d.id); tutupLaci(); } } },
      el('span', {}, d.nama), banyak ? el('i', { 'aria-label': `${banyak} ditandai` }, String(banyak)) : kerja.dibaca.has(d.id) ? null : el('em', {}, 'Baru'));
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
  for(const l of wadah.querySelectorAll('.dba-panel-lembar')) l.querySelector('.dba-gulung').scrollTop = gulir[l.dataset.dokumen] || 0;
  segarkan();
}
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
  const T = TINGKAT[kasus.tingkat], n = kerja.tandai.size;
  $('mejaHitung').textContent = T.beritahuJumlah ? `${n} ditandai, cari ${kasus.anomali.length} kesalahan` : `${n} ditandai`;
  $('bawahTemuanTeks').textContent = `Temuan (${n})`;
  $('tombolSubmit').disabled = n === 0;
  pasangCincin();
}

/* ---------- Klik pada komponen ---------- */

function tekanKomponen(k, x, y){
  const kunci = k.dataset.kunci, p = k.closest('.dba-panel-lembar');
  if(banding && p && +p.dataset.panel !== panelAktif){ panelAktif = +p.dataset.panel; tandaiPanel(); }
  if(alat === 'sorot') return sorot(kunci, kerja.sorot[kunci] === atur.warna ? null : atur.warna);
  if(alat === 'cek') return tandaCek(kunci);
  if(alat === 'hapus'){ if(!kerja.sorot[kunci] && !kerja.cek.has(kunci)) return; delete kerja.sorot[kunci]; kerja.cek.delete(kunci); Suara.bunyi('hapus'); return usai(); }
  bukaMenu(k, x, y);
}
function usai(){ segarkan(); simpanKerja(); gambarSamping(); gambarDaftar(); }
function sorot(kunci, warna){ if(warna) kerja.sorot[kunci] = warna; else delete kerja.sorot[kunci]; Suara.bunyi(warna ? 'sorot' : 'hapus'); usai(); if(warna) kejadian({ jenis: 'sorot', id: kunci }); }
function tandaCek(kunci){ const ada = kerja.cek.has(kunci); ada ? kerja.cek.delete(kunci) : kerja.cek.add(kunci); Suara.bunyi(ada ? 'hapus' : 'cek'); usai(); }
function tandaiAnomali(kunci){
  const ada = kerja.tandai.has(kunci);
  ada ? kerja.tandai.delete(kunci) : kerja.tandai.add(kunci);
  Suara.bunyi(ada ? 'hapus' : 'stempel'); usai();
  if(!ada){ const a = anomaliDari(kasus, kunci); kejadian({ jenis: 'tandai', id: kunci, anomali: a && a.id }); }
}

let asalMenu = null;
function bukaMenu(k, x, y){
  const kunci = k.dataset.kunci, info = komponen.get(kunci), m = $('menuAksi'), ada = kerja.tandai.has(kunci);
  tutupMenu(); asalMenu = k; k.classList.add('terpilih'); Suara.bunyi('klik');
  const angka = angkaKomponen(info);
  const catatan = el('textarea', { id: 'isiCatatan', rows: '2', maxlength: '240', placeholder: 'Catatan untuk diri sendiri', 'aria-label': 'Catatan untuk baris ini' });
  catatan.value = kerja.catatan[kunci] || '';
  catatan.addEventListener('input', () => { const t = catatan.value.trim(); if(t) kerja.catatan[kunci] = t; else delete kerja.catatan[kunci]; pasangTanda($('lembar'), kerja); simpanKerja(); });
  catatan.addEventListener('change', () => { gambarSamping(); });
  m.replaceChildren(
    el('div', { kelas: 'dba-menu-kepala' }, el('p', {}, el('small', {}, info.dokumen.nama), namaKomponen(info)), el('button', { type: 'button', kelas: 'dba-ikon-tombol', 'aria-label': 'Tutup', saat: { click: () => tutupMenu(true) } }, ikon('ik-tutup'))),
    el('button', { type: 'button', kelas: 'dba-tombol bahaya', id: 'menuTandai', saat: { click: () => { tandaiAnomali(kunci); tutupMenu(true); } } }, ikon('ik-bendera'), ada ? 'Batalkan tanda anomali' : 'Tandai sebagai anomali'),
    el('div', { kelas: 'dba-menu-baris', id: 'menuSorot' }, el('span', {}, 'Highlight'), Object.entries(WARNA).map(([w, n]) => el('button', { type: 'button', kelas: 'dba-cat ' + w, 'aria-label': n, 'aria-pressed': String(kerja.sorot[kunci] === w), saat: { click: () => { atur.warna = w; simpanAtur(); sorot(kunci, kerja.sorot[kunci] === w ? null : w); gambarAlat(); tutupMenu(true); } } })),
      el('button', { type: 'button', kelas: 'dba-kecil', saat: { click: () => { tandaCek(kunci); tutupMenu(true); } } }, ikon('ik-cek'), kerja.cek.has(kunci) ? 'Batal cek' : 'Sudah dicek')),
    angka.length ? el('div', { kelas: 'dba-menu-baris' }, el('span', {}, 'Ke kalkulator'), angka.map(a => el('button', { type: 'button', kelas: 'dba-kecil', saat: { click: () => { kirimAngka(a); tutupMenu(true); } } }, a))) : null,
    catatan);
  m.hidden = false;
  // Di layar kecil menunya menjadi lembar bawah, jadi tidak perlu dihitung.
  if(innerWidth > 820){
    const w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(12, Math.min(x + 10, innerWidth - w - 12)) + 'px';
    m.style.top = Math.max(12, y + 14 + h > innerHeight ? y - h - 12 : y + 14) + 'px';
  } else m.style.left = m.style.top = '';
  $('menuTandai').focus({ preventScroll: true });
  kejadian({ jenis: 'klik', id: kunci });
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
  $('alatPetunjukTeks').textContent = `Petunjuk (${kasus.petunjuk.length - kerja.petunjuk})`;
  $('alatPetunjuk').disabled = kerja.petunjuk >= kasus.petunjuk.length;
  $('layarMeja').style.setProperty('--dba-huruf', (1 + atur.huruf * 0.08).toFixed(2));
}
function pilihAlat(a){ alat = a; tutupMenu(); Suara.bunyi('klik'); gambarAlat(); }

async function mintaPetunjuk(){
  if(!await tanya('Telepon senior Anda?', `Anda akan mendapat satu petunjuk. Skor akhir dikurangi ${HARGA_PETUNJUK} poin.`, 'Telepon', 'Batal')) return;
  Suara.bunyi('telepon'); kerja.petunjuk++; tabSamping = 'temuan'; usai(); gambarAlat(); bukaLaci('samping');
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
  $('samping').replaceChildren(el('div', { kelas: 'dba-tab', role: 'tablist' }, tab('temuan', `Temuan (${kerja.tandai.size})`), tab('catatan', 'Catatan'), tab('kalkulator', 'Kalkulator')), el('div', { kelas: 'dba-isi-tab' }, isi));
}
function barisDaftar(kunci, tambahan, hapus){
  const info = komponen.get(kunci);
  return el('li', {}, el('button', { type: 'button', kelas: 'dba-lompat', saat: { click: () => { tutupLaci(); lompatKe(kunci); } } }, el('small', {}, info.dokumen.nama), namaKomponen(info), tambahan ? el('q', {}, tambahan) : null),
    hapus ? el('button', { type: 'button', kelas: 'dba-ikon-tombol', 'aria-label': 'Batalkan tanda ' + namaKomponen(info), saat: { click: hapus } }, ikon('ik-tutup')) : null);
}
function isiTemuan(){
  const p = kasus.petunjuk.slice(0, kerja.petunjuk);
  return [
    p.length ? el('div', { kelas: 'dba-petunjuk' }, el('h3', {}, 'Petunjuk dari senior'), p.map(t => el('p', {}, t))) : null,
    kerja.tandai.size ? el('ul', { kelas: 'dba-temuan' }, [...kerja.tandai].map(k => barisDaftar(k, kerja.catatan[k], () => tandaiAnomali(k))))
      : el('p', { kelas: 'dba-kosong' }, 'Belum ada temuan. Klik satu baris di dokumen, lalu pilih Tandai sebagai anomali.'),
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

/* ============================================================
   5. Tuntunan tutorial
   ============================================================ */

function majuTuntunan(){
  langkahTuntunan++;
  const L = kasus.tuntunan[langkahTuntunan];
  if(!L){ $('pemandu').hidden = true; pasangCincin(); return; }
  const w = L.tunggu;
  const sudah = (w.jenis === 'tandai' && [...kerja.tandai].some(k => (anomaliDari(kasus, k) || {}).id === w.anomali)) || (w.jenis === 'buka' && panel[panelAktif] === w.id);
  if(sudah) return majuTuntunan();
  $('pemanduTeks').textContent = L.teks; $('pemandu').hidden = false; Suara.gumam(430);
  pasangCincin();
}
function kejadian(k){
  if(!kasus.tuntunan || langkahTuntunan < 0) return;
  const L = kasus.tuntunan[langkahTuntunan]; if(!L) return;
  const w = L.tunggu;
  if(w.jenis === k.jenis && (!w.id || w.id === k.id) && (!w.anomali || w.anomali === k.anomali)) return majuTuntunan();
  // Pemain yang mendahului tuntunan tidak ditahan di langkah lama.
  if(k.jenis === 'tandai' && k.anomali){ const i = kasus.tuntunan.findIndex((x, n) => n > langkahTuntunan && x.tunggu.anomali === k.anomali); if(i > 0){ langkahTuntunan = i; majuTuntunan(); } }
}
function pasangCincin(){
  for(const c of document.querySelectorAll('.dba-cincin')) c.classList.remove('dba-cincin');
  const L = kasus && kasus.tuntunan && kasus.tuntunan[langkahTuntunan]; if(!L || !L.sorot || $('layarMeja').hidden) return;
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
  const belum = kasus.dokumen.length - kerja.dibaca.size;
  if(!await tanya('Serahkan laporan?', `Anda menandai ${kerja.tandai.size} baris sebagai anomali.` + (belum ? ` Masih ada ${belum} dokumen yang belum dibuka.` : ' Semua dokumen sudah dibuka.') + ' Setelah diserahkan, laporan tidak bisa diubah.', 'Submit report', 'Periksa lagi')) return;
  kejadian({ jenis: 'submit' });
  clearInterval(jamKerja);
  const H = nilai(kasus, kerja.tandai, kerja.petunjuk), lama = await KafbeStorage.getBest(idSkor(stage));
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
  const berikut = STAGE_SIAP[STAGE_SIAP.indexOf(stage) + 1], menit = Math.floor(kerja.detik / 60), detik = kerja.detik % 60;
  const lokasi = (kunci) => kunci.map(k => { const i = komponen.get(k); return `${i.dokumen.nama}: ${namaKomponen(i)}`; });
  const kartu = (t, terbuka) => {
    const A = t.anomali, ketemu = t.lewat.length > 0;
    return el('li', { kelas: ketemu ? 'benar' : 'terlewat' }, el('span', { kelas: 'dba-cap' }, ketemu ? 'Ditemukan' : 'Terlewat'),
      ketemu || terbuka ? [el('h4', {}, A.judul), el('p', {}, A.penjelasan), el('p', { kelas: 'dba-istilah' }, A.istilah), el('p', { kelas: 'dba-lokasi-bukti' }, 'Bisa dilihat di ' + [...new Set(A.terima.map(k => komponen.get(k).dokumen.nama))].join(', ') + '.')]
        : [el('h4', {}, 'Satu anomali belum ditemukan'), el('p', {}, A.arah)]);
  };
  const daftar = el('ul', { kelas: 'dba-jawaban' });
  const isiDaftar = (terbuka) => daftar.replaceChildren(...H.temuan.map(t => kartu(t, terbuka)));
  isiDaftar(H.lulus);
  // Kalau belum lulus, jawabannya tidak langsung dibuka supaya masih ada
  // alasan untuk mencoba lagi. Yang ditampilkan hanya arah pencariannya.
  const bukaJawaban = !H.lulus && H.terlewat ? el('button', { type: 'button', kelas: 'dba-tombol', saat: { click: () => { isiDaftar(true); bukaJawaban.remove(); } } }, 'Buka semua jawaban') : null;
  const angka = (n, t, kelas = '') => el('div', { kelas }, el('b', {}, String(n)), el('span', {}, t));

  $('layarHasil').replaceChildren(el('div', { kelas: 'dba-hasil-isi' },
    el('header', { kelas: H.lulus ? 'lulus' : 'gagal' },
      el('p', { kelas: 'dba-atas-judul' }, `${kasus.nomor ? 'Stage ' + kasus.nomor : 'Tutorial'}, ${kasus.klien}`),
      el('h2', {}, kasus.akhir[H.lulus ? 'sukses' : 'gagal'].judul),
      el('div', { kelas: 'dba-skor' }, el('div', { kelas: 'dba-lingkar', style: `--n:${H.skor}`, role: 'img', 'aria-label': `Skor ${H.skor} persen` }, el('b', {}, H.skor + '%')),
        el('div', { kelas: 'dba-angka' }, angka(H.benar, `benar dari ${H.jumlah}`, 'benar'), angka(H.salah.length, 'salah tandai', 'salah'), angka(H.terlewat, 'terlewat'), angka(`${menit}:${String(detik).padStart(2, '0')}`, 'waktu audit'))),
      el('p', {}, H.lulus ? (berikut ? `${lama < BATAS_LULUS ? 'Stage berikutnya terbuka' : 'Stage berikutnya sudah terbuka'}: ${berikut.kasus.klien}.` : 'Anda menyelesaikan semua stage yang tersedia. Stage baru akan ditambahkan.') : `Dibutuhkan skor ${BATAS_LULUS} untuk lulus.`, H.skor > lama && lama ? ` Skor terbaik Anda naik dari ${lama} menjadi ${H.skor}.` : '', kerja.petunjuk ? ` Petunjuk mengurangi ${kerja.petunjuk * HARGA_PETUNJUK} poin.` : ''),
      el('div', { kelas: 'dba-aksi' },
        H.lulus && berikut ? el('button', { type: 'button', kelas: 'dba-tombol emas', saat: { click: () => mulai(berikut, false) } }, 'Stage berikutnya') : null,
        el('button', { type: 'button', kelas: 'dba-tombol' + (H.lulus ? '' : ' emas'), saat: { click: () => mulai(stage, false) } }, 'Ulangi audit'),
        el('button', { type: 'button', kelas: 'dba-tombol', saat: { click: keMenu } }, 'Kembali ke menu'))),
    el('section', {}, el('h3', {}, 'Anomali di kasus ini'), daftar, bukaJawaban),
    H.salah.length ? el('section', {}, el('h3', {}, 'Yang sebenarnya wajar'), el('ul', { kelas: 'dba-jawaban' }, H.salah.map(k => el('li', { kelas: 'salah' }, el('span', { kelas: 'dba-cap' }, 'Salah tandai'), el('h4', {}, lokasi([k])[0]), el('p', {}, kasus.wajar[k] || 'Baris ini sudah sesuai dengan dokumen lain dan bukan bagian dari anomali.'))))) : null));
}

/* ============================================================
   7. Sambungan tombol dan keyboard
   ============================================================ */

function pasangSuara(){
  Suara.atur('efek', atur.efek); Suara.atur('suasana', atur.latar);
  $('suaraEfek').checked = atur.efek; $('suaraLatar').checked = atur.latar;
  const hidup = atur.efek || atur.latar, t = $('tombolSuara');
  t.replaceChildren(ikon(hidup ? 'ik-suara' : 'ik-bisu')); t.setAttribute('aria-label', hidup ? 'Matikan suara' : 'Nyalakan suara');
}
function pasangPilihanMode(){ for(const r of document.querySelectorAll('input[name=mode]')) r.checked = r.value === atur.mode; }

function sambungkan(){
  const S = saranMode();
  $(S.saran === 'kompleks' ? 'saranKompleks' : 'saranSimple').hidden = false;
  if(!atur.mode || (atur.mode === 'kompleks' && !S.gl2)) atur.mode = S.saran;
  if(!S.gl2) document.querySelector('input[value=kompleks]').disabled = true;
  pasangPilihanMode(); pasangSuara();
  $('pilihMode').addEventListener('change', (e) => { atur.mode = e.target.value; simpanAtur(); });
  $('suaraEfek').addEventListener('change', (e) => { atur.efek = e.target.checked; simpanAtur(); pasangSuara(); Suara.siapkan(); Suara.bunyi('benar'); });
  $('suaraLatar').addEventListener('change', (e) => { atur.latar = e.target.checked; simpanAtur(); pasangSuara(); });
  $('tombolSuara').addEventListener('click', () => { const h = !(atur.efek || atur.latar); atur.efek = atur.latar = h; simpanAtur(); pasangSuara(); });
  $('hapusProgres').addEventListener('click', async () => {
    if(!await tanya('Hapus progres?', 'Skor semua stage dan audit yang belum selesai di device ini akan dihapus. Tindakan ini tidak bisa dibatalkan.', 'Hapus', 'Batal')) return;
    for(const s of STAGE_SIAP) await KafbeStorage.setBest(idSkor(s), 0);
    simpan(KUNCI_KERJA, null); gambarMenu();
  });
  $('pindahSimple').addEventListener('click', () => { atur.mode = 'simple'; simpanAtur(); pasangPilihanMode(); $('adeganLewati').click(); });
  $('tombolKeluar').addEventListener('click', () => { simpanKerja(); tutupMenu(); keMenu(); });
  $('tombolSubmit').addEventListener('click', submit);
  $('alatUtama').addEventListener('click', (e) => { const b = e.target.closest('[data-alat]'); if(b) pilihAlat(b.dataset.alat); });
  $('alatBanding').addEventListener('click', () => aturBanding(!banding));
  $('alatKalkulator').addEventListener('click', () => { const buka = tabSamping !== 'kalkulator' || $('ruang').dataset.laci !== 'samping' && innerWidth <= 1100; tabSamping = buka ? 'kalkulator' : 'temuan'; gambarSamping(); gambarAlat(); buka ? bukaLaci('samping') : tutupLaci(); Suara.bunyi('klik'); });
  $('alatPetunjuk').addEventListener('click', mintaPetunjuk);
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
    if($('ruang').dataset.laci && e.target.id === 'lembar') tutupLaci();
  });
  document.addEventListener('keydown', (e) => {
    if($('game').hidden || $('layarMeja').hidden || $('tanya').open) return;
    if(e.key === 'Escape'){ tutupMenu(true); $('hasilCari').hidden = true; tutupLaci(); return; }
    if(e.target.closest('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const aksi = { 1: () => pilihAlat('pilih'), 2: () => pilihAlat('sorot'), 3: () => pilihAlat('cek'), 4: () => pilihAlat('hapus'), b: () => innerWidth > 820 && aturBanding(!banding), k: () => $('alatKalkulator').click(), '/': () => $('inputCari').focus() }[e.key.toLowerCase()];
    if(aksi){ e.preventDefault(); aksi(); }
  });
  addEventListener('pagehide', () => { if(kerja && !$('layarMeja').hidden) simpanKerja(); });
}

// Halaman ini bisa ditutup dari admin. Kalau begitu, isinya sudah diganti.
if($('game')){ sambungkan(); gambarMenu(); }
