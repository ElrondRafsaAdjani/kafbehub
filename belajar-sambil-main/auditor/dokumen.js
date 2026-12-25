/*
  Menggambar dokumen kasus menjadi elemen halaman, lalu memasang tandanya.

  Seluruh isi dipasang lewat textContent. Catatan pemain ikut tampil di layar,
  jadi tidak ada satu pun teks yang boleh dibaca sebagai HTML.
*/
export function el(tag, atribut = {}, ...anak){
  const e = document.createElement(tag);
  for(const [k, v] of Object.entries(atribut)){
    if(v === null || v === undefined || v === false) continue;
    if(k === 'kelas') e.className = v;
    else if(k === 'saat') for(const [n, f] of Object.entries(v)) e.addEventListener(n, f);
    else if(k === 'data') Object.assign(e.dataset, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...anak.flat(Infinity).filter(a => a !== null && a !== undefined && a !== false));
  return e;
}
export function ikon(nama){
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
  s.setAttribute('class', 'ikon'); s.setAttribute('aria-hidden', 'true');
  u.setAttribute('href', '/shared/ikon.svg#' + nama);
  s.append(u);
  return s;
}

// Baris tanpa kunci berasal dari dokumen yang hanya untuk dibaca.
const komponen = (tag, x, anak, kelas = '') => x.kunci ? el(tag, { kelas: ('dba-k ' + kelas).trim(), tabindex: '0', data: { kunci: x.kunci } }, anak) : el(tag, { kelas: kelas || null }, anak);

// Isi pendek seperti tanggal dan nomor bukti tidak boleh terpotong ke baris baru.
const kelasSel = (rata, s) => [rata, s.length <= 12 ? 'rapat' : ''].filter(Boolean).join(' ') || null;

function gambarTabel(b){
  const rata = [...b.rata].map(r => ({ k: '', a: 'angka', t: 'tengah' }[r]));
  const kepala = b.kolom.some(Boolean) ? el('thead', {}, el('tr', {}, b.kolom.map((k, i) => el('th', { scope: 'col', kelas: rata[i] || null }, k)))) : null;
  const isi = b.baris.map(x => x.gaya === 'kepala'
    ? el('tr', { kelas: 'dba-kepala' }, el('th', { colspan: b.kolom.length, scope: 'colgroup' }, x.sel[0]))
    : komponen('tr', x, x.sel.map((s, i) => el('td', { kelas: kelasSel(rata[i], s), data: { judul: b.kolom[i] || '' } }, s)), x.gaya === 'total' ? 'dba-total' : ''));
  return el('div', { kelas: 'dba-gulir' }, b.judul ? el('h3', {}, b.judul) : null, el('table', { data: { kolom: String(b.kolom.length) } }, kepala, el('tbody', {}, isi)));
}
/*
  Menjaga supaya tidak ada angka yang terpotong di tepi dokumen. Tabel yang
  tidak muat dirapatkan dulu, lalu disusun menjadi kartu per baris kalau masih
  tidak muat. Tabel berkolom banyak langsung menjadi kartu di tempat sempit.

  Bentuknya hanya ditinjau ulang dari awal kalau "ulang" diisi, yaitu saat lebar
  layar atau ukuran huruf berubah, supaya posisi baca pemain tidak melompat.
*/
const LEBAR_KARTU = 560;
export function muatkanTabel(wadah, ulang = false){
  const posisi = [...wadah.querySelectorAll('.dba-gulung')].map(g => [g, g.scrollTop]);
  for(const t of wadah.querySelectorAll('.dba-gulir > table')){
    const tempat = t.parentElement, luber = () => t.scrollWidth > tempat.clientWidth + 1;
    if(ulang) t.classList.remove('dba-padat', 'dba-kartu');
    if(t.dataset.kolom > 4 && tempat.clientWidth <= LEBAR_KARTU) t.classList.add('dba-kartu');
    if(luber()) t.classList.add('dba-padat');
    if(luber()) t.classList.add('dba-kartu');
  }
  for(const [g, y] of posisi) g.scrollTop = y;
}

function gambarAkunT(b){
  const sisi = (judul, baris) => el('div', {}, el('h4', {}, judul),
    el('table', {}, el('tbody', {}, baris.length ? baris.map(x => komponen('tr', x, x.sel.map((s, i) => el('td', { kelas: kelasSel(i === 2 ? 'angka' : '', s) }, s)))) : el('tr', {}, el('td', { kelas: 'dba-kosong' }, 'Tidak ada mutasi')))));
  return el('section', { kelas: 'dba-akun-t' }, el('h3', {}, b.judul), el('div', { kelas: 'dba-t' }, sisi('Debit', b.debit), sisi('Kredit', b.kredit)),
    el('p', { kelas: 'dba-saldo' }, 'Saldo akhir ', el('b', {}, b.saldo.toLocaleString('id-ID'))));
}

export function gambarDokumen(d){
  const blok = d.blok.map(b => {
    if(b.tipe === 'tabel') return gambarTabel(b);
    if(b.tipe === 'akunT') return gambarAkunT(b);
    if(b.tipe === 'meta') return el('div', { kelas: 'dba-meta' }, b.isi.map(x => komponen('div', x, [el('span', {}, x.label), el('b', {}, x.nilai)])));
    return el('section', { kelas: 'dba-butir' }, b.judul ? el('h3', {}, b.judul) : null, b.isi.map(x => komponen('p', x, [x.teks])));
  });
  return el('article', { kelas: 'dba-kertas dba-' + d.rupa, 'aria-label': d.nama },
    el('header', { kelas: 'dba-kop' }, el('span', {}, d.kop.atas), el('h2', {}, d.kop.judul), el('p', {}, d.kop.sub)), blok);
}

// Memasang highlight, tanda cek, catatan, dan tanda anomali pada komponen.
export function pasangTanda(akar, kerja){
  const nomor = new Map(kerja.temuan.flatMap((t, i) => t.bukti.map(k => [k, i + 1])));
  for(const k of akar.querySelectorAll('[data-kunci]')){
    const kunci = k.dataset.kunci, sorot = kerja.sorot[kunci], anomali = nomor.get(kunci), cek = kerja.cek.has(kunci), catatan = !!kerja.catatan[kunci];
    for(const w of ['kuning', 'hijau', 'merah']) k.classList.toggle('sorot-' + w, sorot === w);
    k.classList.toggle('ada-anomali', !!anomali);
    const wadah = k.tagName === 'TR' ? k.cells[0] : k;
    const teks = [anomali && 'Anomali ' + anomali, cek && 'Sudah dicek', catatan && 'Catatan'].filter(Boolean);
    let l = wadah.querySelector(':scope > .dba-lencana');
    if(!teks.length){ if(l) l.remove(); continue; }
    if(!l){ l = el('span', { kelas: 'dba-lencana' }); wadah.append(l); }
    l.replaceChildren(...teks.map(t => el('i', { kelas: t.startsWith('Anomali') ? 'merah' : t === 'Catatan' ? 'biru' : 'hijau' }, t)));
  }
}

// Nama singkat sebuah komponen untuk daftar temuan.
export function namaKomponen(info){
  const s = info.sel.filter(Boolean);
  if(s.length === 1) return s[0].length > 74 ? s[0].slice(0, 72).trimEnd() + '…' : s[0];
  return s.slice(0, 3).join(', ');
}
export const angkaKomponen = (info) => [...new Set(info.sel.filter(s => /^\(?[\d.]+(,\d+)?\)?$/.test(s) && /\d/.test(s)))];
