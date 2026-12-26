/*
  Tab "Game" di /adminkafbe: menutup satu game untuk maintenance, atau membuka
  salah satu game untuk memilih stage mana yang tampil sebagai Coming Soon.

  Isinya disimpan di kolom "game" pada dokumen publik/situs, terpisah dari
  status fitur. firestore.rules mengizinkan kolom ini berubah saat situs sedang
  aktif, jadi satu game bisa ditutup tanpa menutup seluruh situs. Bentuknya:

      game: { 'menjadi-auditor': { status: 'maintenance', tutup: ['beton'] } }

  Hanya yang berbeda dari keadaan biasa yang disimpan. Game yang aktif dengan
  semua stage terbuka tidak punya catatan sama sekali.

  MENAMBAH GAME BARU

    1. Tambahkan satu baris di DAFTAR_GAME di bawah.
    2. Di index.html, beri kartunya atribut data-game="id-gamenya".
    3. Di halaman gamenya, beri <body> atribut data-game-halaman dan
       data-game-uji.
    4. Kalau gamenya punya stage, baca daftar yang ditutup lewat
       KafbeSitus.pantauGame, seperti di belajar-sambil-main/operasi/main.js.

  Daftar stage dibaca dari file game itu sendiri, jadi menambah stage tidak
  perlu menyentuh file ini.
*/
import { el } from '../belajar-sambil-main/auditor/dokumen.js';

const DAFTAR_GAME = [
  { id: 'menjadi-auditor', nama: 'Dit, Auditin Dit', bagian: 'Belajar Sambil Bermain', halaman: '/belajar-sambil-main/dit-auditin-dit.html', uji: 'kafbe_angka_uji',
    async stage(){
      const { STAGE_SIAP, TINGKAT } = await import('../belajar-sambil-main/auditor/kasus/daftar.js');
      return STAGE_SIAP.map(s => ({ id: s.kasus.id, nomor: s.nomor ? 'Stage ' + s.nomor : 'Tutorial', judul: s.kasus.judul, ket: `${s.kasus.klien}. ${TINGKAT[s.tingkat].nama}` }));
    } },
  { id: 'serve-please', nama: 'Serve Please!', bagian: 'Belajar Sambil Bermain', halaman: '/belajar-sambil-main/serve-please.html', uji: 'kafbe_operasi_uji',
    async stage(){
      const { STAGE, TINGKAT } = await import('../belajar-sambil-main/operasi/stage.js');
      return STAGE.map(s => ({ id: s.id, nomor: 'Stage ' + s.nomor, judul: s.judul, ket: TINGKAT[s.tingkat].nama }));
    } },
  { id: 'flappy-owl', nama: 'Flappy Owl', bagian: 'Game Santai', halaman: '/game-santai/flappy-owl.html', uji: 'kafbe_flappy_uji' },
  { id: 'agenda-tersembunyi', nama: 'Agenda Tersembunyi', bagian: 'Game Santai', halaman: '/game-santai/agenda-tersembunyi.html', uji: 'kafbe_agenda_uji' },
];

const STATUS = {
  aktif:        { nama: 'Aktif', kelas: 'badge-live' },
  pengembangan: { nama: 'Dalam Pengembangan', kelas: 'badge-soon' },
  maintenance:  { nama: 'Maintenance', kelas: 'badge-maint' },
};

const $ = id => document.getElementById(id);
let alat = null, stage = null, terbuka = '', sibuk = false;

const catatan = id => alat.ambil()[id] || {};
const statusGame = id => STATUS[catatan(id).status] ? catatan(id).status : 'aktif';
// Stage yang sudah dihapus dari gamenya tidak ikut dihitung.
const tutupGame = id => (catatan(id).tutup || []).filter(t => (stage.get(id) || []).some(s => s.id === t));

/*
  Menyimpan langsung begitu diubah. Kalau ditolak server, tampilannya
  dikembalikan ke keadaan yang tersimpan, supaya layar ini tidak pernah
  menunjukkan sesuatu yang sebenarnya tidak berlaku.
*/
async function ubah(id, isi, kabar){
  if(sibuk) return;
  sibuk = true;
  // Dibaca sebelum kotaknya dimatikan, karena mematikannya menghilangkan fokus.
  const fokus = document.activeElement && document.activeElement.id;
  $('gameIsi').querySelectorAll('select, button').forEach(x => { x.disabled = true; });
  const baru = { status: statusGame(id), tutup: tutupGame(id), ...isi }, semua = { ...alat.ambil() };
  if(baru.status === 'aktif') delete baru.status;
  if(!baru.tutup.length) delete baru.tutup;
  if(Object.keys(baru).length) semua[id] = baru; else delete semua[id];
  await alat.simpan(semua, kabar);
  sibuk = false;
  gambar();
  if(fokus && $(fokus)) $(fokus).focus();
}

function pilihStatus(g){
  const id = 'gameStatus-' + g.id;
  return el('div', { kelas: 'op-field' }, el('label', { for: id }, 'Status game'),
    el('select', { id, saat: { change: e => ubah(g.id, { status: e.target.value }, `${g.nama}: ${STATUS[e.target.value].nama}.`) } },
      Object.entries(STATUS).map(([nilai, s]) => el('option', { value: nilai, selected: statusGame(g.id) === nilai }, s.nama))));
}

function ringkasStage(g){
  const n = (stage.get(g.id) || []).length, t = tutupGame(g.id).length;
  return !n ? 'Tidak punya stage.' : !t ? `${n} stage, semuanya terbuka.` : t === n ? `${n} stage, semuanya Coming Soon.` : `${n - t} stage terbuka, ${t} Coming Soon.`;
}

function saklarUji(g){
  let nyala = false;
  try{ nyala = localStorage.getItem(g.uji) === 'true'; }catch(e){}
  return el('label', { kelas: 'ak-game-uji' }, el('input', { type: 'checkbox', id: 'gameUji-' + g.id, checked: nyala, saat: { change: e => { e.target.checked ? localStorage.setItem(g.uji, 'true') : localStorage.removeItem(g.uji); } } }),
    el('span', {}, 'Mode uji di browser ini'));
}
const tautanGame = g => el('a', { kelas: 'btn btn-ghost op-kecil', href: g.halaman, target: '_blank', rel: 'noopener noreferrer' }, 'Buka game');

function gambarDaftar(){
  $('gameIsi').replaceChildren(el('ul', { kelas: 'ak-game-kisi' }, DAFTAR_GAME.map(g => {
    const s = STATUS[statusGame(g.id)];
    return el('li', { kelas: 'ak-game' }, el('div', { kelas: 'ak-game-kepala' }, el('h3', {}, g.nama), el('span', { kelas: 'badge ' + s.kelas }, s.nama)),
      el('p', {}, `${g.bagian}. ${ringkasStage(g)}`), pilihStatus(g), saklarUji(g),
      el('div', { kelas: 'op-tombol-baris' }, g.stage ? el('button', { type: 'button', id: 'gameAtur-' + g.id, kelas: 'btn btn-primary op-kecil', 'aria-label': `Atur stage ${g.nama}`, saat: { click: () => { terbuka = g.id; gambar(); $('gameKembali').focus(); } } }, 'Atur stage') : null, tautanGame(g)));
  })));
}

function gambarRinci(g){
  const daftar = stage.get(g.id), tutup = tutupGame(g.id);
  const atur = (t, kabar) => ubah(g.id, { tutup: daftar.map(s => s.id).filter(x => t.includes(x)) }, kabar);
  $('gameIsi').replaceChildren(
    el('button', { type: 'button', id: 'gameKembali', kelas: 'btn btn-ghost op-kecil', saat: { click: () => { terbuka = ''; gambar(); $('gameAtur-' + g.id).focus(); } } }, 'Kembali ke semua game'),
    el('div', { kelas: 'ak-game-kepala ak-game-judul' }, el('h3', {}, g.nama), el('span', { kelas: 'badge ' + STATUS[statusGame(g.id)].kelas }, STATUS[statusGame(g.id)].nama)),
    el('p', { kelas: 'ak-game-ringkas' }, ringkasStage(g) + (statusGame(g.id) !== 'aktif' ? ' Game ini sedang ditutup, jadi pemain belum bisa membuka stage mana pun.' : '')),
    el('div', { kelas: 'ak-game-atas' }, pilihStatus(g), saklarUji(g), el('div', { kelas: 'op-tombol-baris' },
      el('button', { type: 'button', id: 'gameBukaSemua', kelas: 'btn btn-ghost op-kecil', disabled: !tutup.length, saat: { click: () => atur([], `Semua stage ${g.nama} dibuka.`) } }, 'Buka semua stage'),
      el('button', { type: 'button', id: 'gameTutupSemua', kelas: 'btn btn-ghost op-kecil', disabled: tutup.length === daftar.length, saat: { click: () => atur(daftar.map(s => s.id), `Semua stage ${g.nama} menjadi Coming Soon.`) } }, 'Coming Soon semua'), tautanGame(g))),
    el('ul', { kelas: 'ak-game-stage' }, daftar.map(s => {
      const id = 'gameStage-' + s.id, mati = tutup.includes(s.id);
      return el('li', { kelas: mati ? 'tutup' : '' }, el('div', {}, el('strong', {}, `${s.nomor}: ${s.judul}`), el('span', {}, s.ket)),
        el('select', { id, 'aria-label': `Status ${s.nomor}`, saat: { change: e => atur(e.target.value === 'tutup' ? [...tutup, s.id] : tutup.filter(x => x !== s.id), `${s.nomor} ${g.nama}: ${e.target.value === 'tutup' ? 'Coming Soon' : 'dibuka'}.`) } },
          el('option', { value: 'buka', selected: !mati }, 'Dibuka'), el('option', { value: 'tutup', selected: mati }, 'Coming Soon')));
    })));
}

function gambar(){
  const g = DAFTAR_GAME.find(x => x.id === terbuka);
  g ? gambarRinci(g) : gambarDaftar();
}

// alat: { ambil(): isi kolom game, simpan(isi, kabar): menulis ke Firestore }
export async function pasangGame(a){
  alat = a;
  if(!stage){
    const isi = new Map();
    for(const g of DAFTAR_GAME) if(g.stage) isi.set(g.id, await g.stage());
    stage = isi;
  }
  gambar();
}
