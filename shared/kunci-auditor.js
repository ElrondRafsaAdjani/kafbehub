/*
  Tab "Kunci Jawaban" di /adminkafbe, untuk memeriksa dan menguji game
  Menjadi Auditor.

  Tidak ada jawaban yang ditulis ulang di sini. Semuanya dibaca dari file kasus
  yang dipakai game itu sendiri, jadi yang tampil selalu sama dengan yang
  dinilai. Menambah stage baru juga tidak perlu menyentuh file ini.

  File kasus itu memang terkirim ke browser setiap pemain. Tab ini hanya
  memudahkan pengurus membacanya, bukan tempat menyimpan rahasia.
*/
import { el } from '../belajar-sambil-main/auditor/dokumen.js';
import { daftarKomponen, HARGA_HINT } from '../belajar-sambil-main/auditor/mesin.js';
import { STAGE_SIAP, TINGKAT } from '../belajar-sambil-main/auditor/kasus/daftar.js';

const $ = id => document.getElementById(id);

// Dibaca juga oleh belajar-sambil-main/auditor/main.js.
const KUNCI_UJI = 'kafbe_angka_uji';

const namaStage = s => s.nomor ? 'Stage ' + s.nomor : 'Tutorial';

function gambarStage(s){
  const K = s.kasus, T = TINGKAT[s.tingkat], komponen = daftarKomponen(K);
  const baris = (kunci, alasan) => {
    const info = komponen.get(kunci);
    return el('li', {}, el('strong', {}, info.dokumen.nama), el('span', {}, info.sel.filter(Boolean).join(', ')), alasan ? el('em', {}, alasan) : null);
  };
  const wajar = Object.entries(K.wajar || {}), netral = K.netral || [];

  $('kunciIsi').replaceChildren(
    el('h3', { kelas: 'ak-judul-kecil' }, `${namaStage(s)}: ${K.judul}`),
    el('p', { kelas: 'ak-jawab-ringkas' }, `${K.klien}. Level ${T.lencana}, ${K.anomali.length} anomali. ` + (T.hint ? `Hint tersedia ${T.hint} kali.` : 'Tanpa hint, dan pemain tidak diberi tahu jumlah anomalinya.')),
    el('ol', { kelas: 'ak-jawab' }, K.anomali.map((a, i) => el('li', {},
      el('h4', {}, `${i + 1}. ${a.judul}`),
      el('p', {}, a.penjelasan),
      el('p', { kelas: 'ak-jawab-istilah' }, a.istilah),
      a.clue && T.hint ? el('p', {}, el('strong', {}, 'Clue: '), a.clue) : null,
      el('h5', {}, a.terima.length > 1 ? 'Bukti yang diterima, cukup salah satu' : 'Bukti yang diterima'),
      el('ul', { kelas: 'ak-jawab-bukti' }, a.terima.map(k => baris(k)))))),
    wajar.length ? el('details', { kelas: 'ak-jawab-lain' }, el('summary', {}, `Pengecoh yang sebenarnya wajar (${wajar.length})`),
      el('p', {}, 'Menandai baris ini sebagai anomali mengurangi skor. Alasannya ikut ditampilkan kepada pemain di halaman hasil.'),
      el('ul', { kelas: 'ak-jawab-bukti' }, wajar.map(([k, alasan]) => baris(k, alasan)))) : null,
    netral.length ? el('details', { kelas: 'ak-jawab-lain' }, el('summary', {}, `Baris terkait yang tidak dinilai (${netral.length})`),
      el('p', {}, 'Baris ini ikut terdampak anomali, tetapi belum menunjukkan masalahnya. Menandainya tidak menambah dan tidak mengurangi skor.'),
      el('ul', { kelas: 'ak-jawab-bukti' }, netral.map(k => baris(k)))) : null);
}

let terpasang = false;
export function pasangKunci(){
  if(terpasang) return;
  terpasang = true;

  $('kunciStage').replaceChildren(...Object.entries(TINGKAT).map(([tingkat, T]) => el('optgroup', { label: T.lencana },
    STAGE_SIAP.filter(s => s.tingkat === tingkat).map(s => el('option', { value: s.nomor }, `${namaStage(s)}: ${s.kasus.klien}`)))));
  $('kunciStage').addEventListener('change', e => gambarStage(STAGE_SIAP.find(s => s.nomor === Number(e.target.value))));
  $('kunciHint').textContent = `Setiap hint mengurangi ${HARGA_HINT} poin, kecuali di Tutorial.`;

  const saklar = $('kunciUji');
  try{ saklar.checked = localStorage.getItem(KUNCI_UJI) === 'true'; }catch(e){ saklar.disabled = true; }
  saklar.addEventListener('change', () => { saklar.checked ? localStorage.setItem(KUNCI_UJI, 'true') : localStorage.removeItem(KUNCI_UJI); });

  gambarStage(STAGE_SIAP[0]);
}
