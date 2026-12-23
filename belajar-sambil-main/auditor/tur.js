/*
  Tur alat: menjelaskan isi meja audit satu per satu.

  Tiap langkah menyorot satu bagian layar dan menjelaskannya. Pemain bisa maju,
  mundur, atau berhenti kapan saja, dan bisa membukanya lagi lewat tombol
  Tutorial. Selama tur berjalan, meja di belakangnya tidak bisa diklik.

  Langkah yang bagiannya sedang tidak tampil dilewati. Karena itu urutan yang
  sama bisa dipakai di laptop maupun smartphone.
*/
const $ = (id) => document.getElementById(id);

// Satu langkah boleh menyebut beberapa sasaran. Yang dipakai adalah yang tampil.
function sasaran(l){
  for(const s of [].concat(l.sasaran || [])){
    const e = document.querySelector(s);
    if(e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') return e;
  }
  return null;
}

let daftar = [], kini = 0, saatSelesai = null, asalFokus = null;

export const turBerjalan = () => !$('tur').hidden;

export function mulaiTur(langkah, selesai){
  daftar = langkah.filter(l => !l.sasaran || sasaran(l));
  kini = 0; saatSelesai = selesai || null; asalFokus = document.activeElement;
  $('tur').hidden = false;
  tampilkan();
}
export function tutupTur(){
  if($('tur').hidden) return;
  $('tur').hidden = true;
  if(asalFokus && asalFokus.isConnected) asalFokus.focus({ preventScroll: true });
  const f = saatSelesai; saatSelesai = null;
  if(f) f();
}

function tampilkan(){
  const l = daftar[kini], akhir = kini === daftar.length - 1;
  $('turNomor').textContent = `${kini + 1} dari ${daftar.length}`;
  $('turJudul').textContent = l.judul; $('turTeks').textContent = l.teks;
  $('turKembali').disabled = kini === 0;
  $('turLanjut').textContent = akhir ? 'Selesai' : 'Lanjut';
  $('turLewati').hidden = akhir;
  letakkan();
  $('turLanjut').focus({ preventScroll: true });
}

// Kartu penjelasan diletakkan di sisi yang cukup luas, atau di tengah layar.
function letakkan(){
  const e = sasaran(daftar[kini]), lubang = $('turLubang'), kartu = $('turKartu'), W = innerWidth, H = innerHeight, sela = 14;
  const w = kartu.offsetWidth, h = kartu.offsetHeight, jepit = (v, maks) => Math.max(10, Math.min(v, maks - 10));
  let x = (W - w) / 2, y = (H - h) / 2;
  if(e){
    const r = e.getBoundingClientRect(), a = 5;
    const kiri = Math.max(2, r.left - a), atas = Math.max(2, r.top - a);
    Object.assign(lubang.style, { left: kiri + 'px', top: atas + 'px', width: Math.min(W - 2, r.right + a) - kiri + 'px', height: Math.min(H - 2, r.bottom + a) - atas + 'px' });
    const tengahX = jepit(r.left + r.width / 2 - w / 2, W - w), tengahY = jepit(r.top + r.height / 2 - h / 2, H - h);
    if(r.bottom + sela + h < H) [x, y] = [tengahX, r.bottom + sela];
    else if(r.top - sela - h > 0) [x, y] = [tengahX, r.top - sela - h];
    else if(r.right + sela + w < W) [x, y] = [r.right + sela, tengahY];
    else if(r.left - sela - w > 0) [x, y] = [r.left - sela - w, tengahY];
  }
  lubang.hidden = !e; $('tur').classList.toggle('polos', !e);
  kartu.style.left = x + 'px'; kartu.style.top = y + 'px';
}

const pindah = (n) => { const baru = kini + n; if(baru < 0) return; if(baru >= daftar.length) return tutupTur(); kini = baru; tampilkan(); };

export function sambungkanTur(bunyi){
  $('turLanjut').addEventListener('click', () => { bunyi('klik'); pindah(1); });
  $('turKembali').addEventListener('click', () => { bunyi('klik'); pindah(-1); });
  $('turLewati').addEventListener('click', () => { bunyi('klik'); tutupTur(); });
  addEventListener('resize', () => { if(turBerjalan()) letakkan(); });
  $('tur').addEventListener('keydown', (e) => {
    e.stopPropagation();
    if(e.key === 'Escape'){ e.preventDefault(); tutupTur(); }
    else if(e.key === 'ArrowRight'){ e.preventDefault(); pindah(1); }
    else if(e.key === 'ArrowLeft'){ e.preventDefault(); pindah(-1); }
    else if(e.key === 'Tab'){
      // Fokus tetap berputar di dalam kartu selama tur terbuka.
      const t = [...$('turKartu').querySelectorAll('button')].filter(b => !b.hidden && !b.disabled), i = t.indexOf(document.activeElement);
      e.preventDefault(); t[(i + (e.shiftKey ? -1 : 1) + t.length) % t.length].focus();
    }
  });
}
