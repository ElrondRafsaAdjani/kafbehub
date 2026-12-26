/*
  Tab "Kunci Jawaban" di /adminkafbe, untuk memeriksa dan menguji game
  Dit, Auditin Dit.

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
// Dibaca juga oleh belajar-sambil-main/operasi/main.js.
const KUNCI_UJI_OPERASI = 'kafbe_operasi_uji';

const namaStage = s => s.nomor ? 'Stage ' + s.nomor : 'Tutorial';

function gambarStage(s){
  const K = s.kasus, T = TINGKAT[s.tingkat], komponen = daftarKomponen(K);
  const baris = (kunci, alasan) => {
    const info = komponen.get(kunci);
    return el('li', {}, el('strong', {}, info.dokumen.nama), el('span', {}, info.sel.filter(Boolean).join(', ')), alasan ? el('em', {}, alasan) : null);
  };
  const wajar = Object.entries(K.wajar || {}), netral = K.netral || [];

  for(const b of $('kunciStage').children) b.setAttribute('aria-pressed', String(Number(b.dataset.nomor) === s.nomor));

  // Tombol di bagian bawah, supaya tidak perlu menggulir ke atas untuk berpindah.
  const urut = STAGE_SIAP.indexOf(s);
  const pindah = (tujuan, kata) => tujuan ? el('button', { type: 'button', kelas: 'btn btn-ghost op-kecil' + (kata === 'Berikutnya' ? ' maju' : ''), saat: { click: () => { gambarStage(tujuan); $('kunciIsi').scrollIntoView({ block: 'start' }); } } }, `${kata}: ${namaStage(tujuan)}`) : null;

  // Bagian yang kosong dibuang dulu. replaceChildren menuliskan null sebagai
  // tulisan "null", tidak mengabaikannya.
  $('kunciIsi').replaceChildren(...[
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
      el('ul', { kelas: 'ak-jawab-bukti' }, netral.map(k => baris(k)))) : null,
    el('div', { kelas: 'ak-jawab-pindah' }, pindah(STAGE_SIAP[urut - 1], 'Sebelumnya'), pindah(STAGE_SIAP[urut + 1], 'Berikutnya')),
  ].filter(Boolean));
}

const SAKLAR_UJI = [['kunciUji', KUNCI_UJI], ['kunciUjiOperasi', KUNCI_UJI_OPERASI]];

let terpasang = false;
export function pasangKunci(){
  // Saklar yang sama juga ada di tab Game, jadi dibaca ulang tiap tab ini dibuka.
  for(const [id, kunci] of SAKLAR_UJI){
    try{ $(id).checked = localStorage.getItem(kunci) === 'true'; }catch(e){ $(id).disabled = true; }
  }
  if(terpasang) return;
  terpasang = true;

  $('kunciStage').replaceChildren(...STAGE_SIAP.map(s => el('button', { type: 'button', data: { nomor: String(s.nomor) }, saat: { click: () => gambarStage(s) } },
    el('strong', {}, namaStage(s)), el('span', {}, s.kasus.klien), el('span', {}, `${TINGKAT[s.tingkat].nama}, ${s.kasus.anomali.length} anomali`))));
  $('kunciHint').textContent = `Setiap hint mengurangi ${HARGA_HINT} poin, kecuali di Tutorial.`;

  for(const [id, kunci] of SAKLAR_UJI){
    const saklar = $(id);
    saklar.addEventListener('change', () => { saklar.checked ? localStorage.setItem(kunci, 'true') : localStorage.removeItem(kunci); });
  }

  gambarStage(STAGE_SIAP[0]);
}
