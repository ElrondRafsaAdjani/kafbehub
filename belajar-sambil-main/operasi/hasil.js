/*
  Halaman hasil Serve Please!: diagram jaringan, Gantt chart, pembagian waktu,
  jejak langkah, dan saran. Semuanya dihitung dari Simulasi yang baru selesai.

  Seluruh teks dimasukkan lewat textContent, tidak pernah lewat innerHTML.
*/
import { telaah } from './simulasi.js';
import { ARAH } from './tata.js';
import { batasBintang } from './cpm.js';

const NS = 'http://www.w3.org/2000/svg';
export function el(nama, atribut = {}, ...isi){
  const e = document.createElement(nama);
  for(const [k, v] of Object.entries(atribut)){
    if(v === null || v === undefined || v === false) continue;
    if(k === 'kelas') e.className = v; else if(k === 'saat') for(const [j, f] of Object.entries(v)) e.addEventListener(j, f); else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...isi.flat().filter(x => x !== null && x !== undefined && x !== false));
  return e;
}
function svg(nama, atribut = {}, ...isi){
  const e = document.createElementNS(NS, nama);
  for(const [k, v] of Object.entries(atribut)) if(v !== null && v !== undefined) e.setAttribute(k, v);
  e.append(...isi.flat().filter(x => x !== null && x !== undefined));
  return e;
}
export function ikon(nama, kelas = ''){ return svg('svg', { class: 'ikon ' + kelas, 'aria-hidden': 'true' }, svg('use', { href: '/shared/ikon.svg#' + nama })); }
export function bintang(n, label = true){
  return el('span', { kelas: 'ok-bintang', role: label ? 'img' : null, 'aria-label': label ? `${n} dari 3 bintang` : null, 'aria-hidden': label ? null : 'true' }, [1, 2, 3].map(i => ikon('ik-bintang', i <= n ? 'penuh' : '')));
}
// Huruf pertama dikecilkan untuk dipakai di tengah kalimat, kecuali singkatan.
export const kecil = (t) => /^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
export const desimal = (n, d = 1) => n.toFixed(d).replace('.', ',');
const deret = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (a.length > 2 ? ', dan ' : ' dan ') + a.at(-1);

/* ============================================================
   1. Diagram jaringan (activity on node)
   ============================================================ */

/*
  Aktivitas disusun per kolom menurut urutan syaratnya. Garis yang melompati
  kolom diberi titik singgah, supaya tidak menembus kotak aktivitas lain.
*/
export function diagramJaringan(aktivitas, cpm, lengkap){
  const lapis = new Map(), kolom = [];
  for(const id of cpm.urut){ const a = aktivitas.find(x => x.id === id); lapis.set(id, a.syarat.length ? 1 + Math.max(...a.syarat.map(s => lapis.get(s))) : 0); }
  for(const id of cpm.urut) (kolom[lapis.get(id)] ||= []).push({ id });
  const garis = [];
  for(const a of aktivitas) for(const s of a.syarat){
    const lewat = [s];
    for(let l = lapis.get(s) + 1; l < lapis.get(a.id); l++){ const id = `${s}>${a.id}@${l}`; kolom[l].push({ id, singgah: true }); lewat.push(id); }
    lewat.push(a.id); garis.push({ dari: s, ke: a.id, lewat });
  }
  const tetangga = new Map();
  for(const g of garis) for(let i = 1; i < g.lewat.length; i++) for(const [p, q] of [[g.lewat[i - 1], g.lewat[i]], [g.lewat[i], g.lewat[i - 1]]]){ if(!tetangga.has(p)) tetangga.set(p, []); tetangga.get(p).push(q); }
  const y = new Map(), rapikan = () => kolom.forEach(k => k.forEach((n, i) => y.set(n.id, i - (k.length - 1) / 2)));
  rapikan();
  for(let putaran = 0; putaran < 12; putaran++){
    const arah = putaran % 2 ? [...kolom.keys()].reverse() : [...kolom.keys()];
    for(const l of arah){
      const pusat = (n) => { const t = (tetangga.get(n.id) || []).filter(m => lapisDari(m) === l + (putaran % 2 ? 1 : -1)).map(m => y.get(m)); return t.length ? t.reduce((a, b) => a + b, 0) / t.length : y.get(n.id); };
      kolom[l] = kolom[l].map(n => [n, pusat(n)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      rapikan();
    }
  }
  function lapisDari(id){ return id.includes('@') ? Number(id.split('@')[1]) : lapis.get(id); }

  const LK = lengkap ? 86 : 74, TK = lengkap ? 72 : 46, JX = LK + 44, JY = TK + (lengkap ? 34 : 22), baris = Math.max(...kolom.map(k => k.length)), W = kolom.length * JX - 44 + 16, H = baris * JY + (lengkap ? 6 : 0);
  const px = (id) => 8 + lapisDari(id) * JX, py = (id) => H / 2 + y.get(id) * JY - (lengkap ? 8 : 0);
  const tanda = 'ok-panah-' + (lengkap ? 'a' : 'b'), kritis = (g) => lengkap && cpm.h[g.dari].kritis && cpm.h[g.ke].kritis && cpm.h[g.ke].es === cpm.h[g.dari].ef;
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ok-jaringan', role: 'img', style: `min-width:${Math.round(W * 0.82)}px`, 'aria-label': `Diagram jaringan ${aktivitas.length} aktivitas.` + (lengkap ? ` Critical path: ${cpm.jalur.join(', ')}.` : '') },
    svg('defs', {}, ['', 'k'].map(j => svg('marker', { id: tanda + j, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 11, markerHeight: 11, markerUnits: 'userSpaceOnUse', orient: 'auto' }, svg('path', { d: 'M0 0 L10 5 L0 10 z', class: j ? 'ok-ujung kritis' : 'ok-ujung' })))));
  for(const g of [...garis].sort((a, b) => kritis(a) - kritis(b))){
    const t = [[px(g.dari) + LK, py(g.dari)]];
    for(const id of g.lewat.slice(1, -1)) t.push([px(id), py(id)], [px(id) + LK, py(id)]);
    t.push([px(g.ke) - 2, py(g.ke)]);
    let d = `M${t[0]}`;
    for(let i = 1; i < t.length; i++){ const [a, b] = [t[i - 1], t[i]], m = (b[0] - a[0]) / 2; d += Math.abs(a[1] - b[1]) < 0.5 ? ` L${b}` : ` C${a[0] + m} ${a[1]} ${b[0] - m} ${b[1]} ${b}`; }
    s.append(svg('path', { d, class: 'ok-garis' + (kritis(g) ? ' kritis' : ''), 'marker-end': `url(#${tanda}${kritis(g) ? 'k' : ''})` }));
  }
  for(const a of aktivitas){
    const x = px(a.id), t = py(a.id) - TK / 2, h = cpm.h[a.id], g = svg('g', { class: 'ok-simpul' + (lengkap && h.kritis ? ' kritis' : '') });
    g.append(svg('title', {}, `${a.id}. ${a.nama}, ${a.detik} detik`), svg('rect', { x, y: t, width: LK, height: TK, rx: 10 }));
    const teks = (tx, ty, isi, kelas) => svg('text', { x: tx, y: ty, class: kelas, 'text-anchor': 'middle' }, String(isi));
    g.append(teks(x + LK / 2, t + TK / 2 + 6, `${a.id}, ${a.detik}`, 'ok-kode'));
    if(lengkap){
      for(const yy of [t + 21, t + TK - 21]) g.append(svg('path', { d: `M${x} ${yy}h${LK}`, class: 'ok-sekat' }));
      g.append(teks(x + LK / 4, t + 15, h.es, 'ok-maju'), teks(x + LK * 0.75, t + 15, h.ef, 'ok-maju'), teks(x + LK / 4, t + TK - 6, h.ls, 'ok-mundur'), teks(x + LK * 0.75, t + TK - 6, h.lf, 'ok-mundur'), teks(x + LK / 2, t + TK + 15, `slack ${h.slack}`, 'ok-slack'));
    }
    s.append(g);
  }
  return el('div', { kelas: 'ok-gulir', tabindex: '0', role: 'group', 'aria-label': 'Diagram jaringan, bisa digeser' }, s);
}

/* ============================================================
   2. Gantt chart
   ============================================================ */

function gantt(sim){
  const A = sim.stage.aktivitas, B = batasBintang(sim.cpm.waktu), akhir = Math.max(sim.waktu, B.tiga) * 1.04, KIRI = 32, W = 1000, BT = 27, ATAS = 24, H = ATAS + A.length * BT + 24;
  const x = (d) => KIRI + d / akhir * (W - KIRI - 12), langkah = akhir > 70 ? 20 : akhir > 34 ? 10 : 5;
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ok-gantt', role: 'img', 'aria-label': 'Gantt chart yang membandingkan jadwal critical path dengan waktu sebenarnya. Angkanya ada di tabel.' });
  for(let d = 0; d <= akhir; d += langkah) s.append(svg('path', { d: `M${x(d)} ${ATAS - 4}V${H - 20}`, class: 'ok-grid' }), svg('text', { x: x(d), y: H - 6, 'text-anchor': 'middle', class: 'ok-sumbu' }, String(d)));
  const kotakTip = el('div', { kelas: 'ok-tip', hidden: true });
  A.forEach((a, i) => {
    const y = ATAS + i * BT, h = sim.cpm.h[a.id], n = sim.akt.get(a.id);
    const g = svg('g', { class: 'ok-baris' }, svg('rect', { x: 0, y, width: W, height: BT, class: 'ok-sasaran' }), svg('text', { x: 8, y: y + 17, class: 'ok-kode-kecil' }, a.id),
      svg('rect', { x: x(h.es), y: y + 3, width: x(h.ef) - x(h.es), height: 5, rx: 2.5, class: 'ok-rencana' }), svg('rect', { x: x(n.mulai), y: y + 10, width: Math.max(3, x(n.usai) - x(n.mulai)), height: 11, rx: 4, class: h.kritis ? 'ok-nyata kritis' : 'ok-nyata' }));
    const tampil = (e) => {
      const r = kotakTip.parentElement.getBoundingClientRect();
      kotakTip.replaceChildren(el('b', {}, `${a.id}. ${a.nama}`), el('span', {}, `Jadwal: detik ${h.es} sampai ${h.ef}`), el('span', {}, `Sebenarnya: detik ${desimal(n.mulai)} sampai ${desimal(n.usai)}`));
      kotakTip.hidden = false;
      kotakTip.style.left = Math.max(4, Math.min(r.width - 220, e.clientX - r.left + 12)) + 'px'; kotakTip.style.top = Math.max(4, e.clientY - r.top + 16) + 'px';
    };
    g.addEventListener('pointermove', tampil); g.addEventListener('pointerdown', tampil); g.addEventListener('pointerleave', () => { kotakTip.hidden = true; });
    s.append(g);
  });
  s.append(svg('path', { d: `M${x(B.tiga)} ${ATAS - 6}V${H - 20}`, class: 'ok-batas' }), svg('text', { x: x(B.tiga) - 5, y: 12, 'text-anchor': 'end', class: 'ok-sumbu tebal' }, `Target tiga bintang, ${B.tiga}`));
  return el('div', { kelas: 'ok-wadah-gantt' }, el('ul', { kelas: 'ok-legenda' }, el('li', {}, el('i', { kelas: 'rencana' }), 'Jadwal menurut critical path'), el('li', {}, el('i', { kelas: 'kritis' }), 'Waktu Anda, critical path'), el('li', {}, el('i', { kelas: 'biasa' }), 'Waktu Anda, aktivitas lain')), el('div', { kelas: 'ok-gulir', tabindex: '0', role: 'group', 'aria-label': 'Gantt chart, bisa digeser' }, s), kotakTip);
}

function tabelRinci(sim){
  const kepala = ['Kode', 'Aktivitas', 'ES', 'EF', 'LS', 'LF', 'Slack', 'Mulai', 'Selesai'];
  return el('details', { kelas: 'ok-rinci' }, el('summary', {}, 'Lihat angkanya dalam tabel'), el('div', { kelas: 'ok-gulir', tabindex: '0', role: 'group', 'aria-label': 'Tabel waktu aktivitas, bisa digeser' }, el('table', {}, el('thead', {}, el('tr', {}, kepala.map(k => el('th', { scope: 'col' }, k)))),
    el('tbody', {}, sim.stage.aktivitas.map(a => { const h = sim.cpm.h[a.id], n = sim.akt.get(a.id); return el('tr', { kelas: h.kritis ? 'kritis' : null }, el('th', { scope: 'row' }, a.id), el('td', { kelas: 'nama' }, a.nama), [h.es, h.ef, h.ls, h.lf, h.slack].map(v => el('td', {}, String(v))), el('td', {}, desimal(n.mulai)), el('td', {}, desimal(n.usai))); })))));
}

/* ============================================================
   3. Pembagian waktu menurut lean
   ============================================================ */

const GOLONGAN = [
  ['kerja', 'Bekerja', 'Waktu yang menambah nilai. Anda sedang mengerjakan aktivitas.'],
  ['bawa', 'Membawa barang', 'Pemborosan transportation. Barang berpindah tanpa berubah.'],
  ['kosong', 'Berjalan tanpa barang', 'Pemborosan motion. Anda bergerak tanpa membawa apa pun.'],
  ['tunggu', 'Diam menunggu', 'Pemborosan waiting. Tidak ada yang sedang Anda kerjakan.'],
];
function pembagian(sim){
  const total = GOLONGAN.reduce((n, [k]) => n + sim.catatan[k], 0) || 1;
  return el('div', {}, el('div', { kelas: 'ok-tumpuk', 'aria-hidden': 'true' }, GOLONGAN.map(([k, nama]) => sim.catatan[k] / total > 0.004 ? el('span', { kelas: k, style: `flex-grow:${sim.catatan[k] / total}`, title: `${nama}: ${desimal(sim.catatan[k])} detik` }) : null)),
    el('dl', { kelas: 'ok-golongan' }, GOLONGAN.map(([k, nama, isi]) => el('div', {}, el('dt', {}, el('i', { kelas: k }), nama), el('dd', {}, el('b', {}, `${desimal(sim.catatan[k])} detik`), ` (${Math.round(sim.catatan[k] / total * 100)}%)`), el('dd', { kelas: 'arti' }, isi)))));
}

/* ============================================================
   4. Jejak langkah (spaghetti diagram)
   ============================================================ */

function jejak(sim){
  const [lebar, dalam] = sim.stage.kisi, P = 52, W = lebar * P, H = dalam * P, s = svg('svg', { viewBox: `-4 -4 ${W + 8} ${H + 8}`, class: 'ok-jejak', role: 'img', 'aria-label': `Denah kerja dengan jejak langkah sepanjang ${desimal(sim.catatan.jarak, 0)} petak` });
  s.append(svg('rect', { x: 0, y: 0, width: W, height: H, rx: 8, class: 'ok-lantai' }));
  for(let x = 1; x < lebar; x++) s.append(svg('path', { d: `M${x * P} 0V${H}`, class: 'ok-kotak' })); for(let z = 1; z < dalam; z++) s.append(svg('path', { d: `M0 ${z * P}H${W}`, class: 'ok-kotak' }));
  for(const [x, z] of sim.stage.rintang) s.append(svg('rect', { x: x * P + 7, y: z * P + 7, width: P - 14, height: P - 14, rx: 5, class: 'ok-tiang' }));
  for(const a of sim.alat.values()){
    const k = a.kotak, cx = (k.x + k.w / 2) * P, cy = (k.z + k.d / 2) * P, kata = a.nama.split(' ');
    // Sisi depan ditebalkan, supaya jejaknya bisa dibaca bersama arah alatnya.
    const depan = (n) => { const [dx, dz] = ARAH[n], tx = cx + dx * (k.w * P / 2 - 3), tz = cy + dz * (k.d * P / 2 - 3), p = (dz ? k.w : k.d) * P / 2 - 12; return svg('path', { d: dz ? `M${tx - p} ${tz}H${tx + p}` : `M${tx} ${tz - p}V${tz + p}`, class: 'ok-depan-denah' }); };
    s.append(svg('rect', { x: k.x * P + 2.5, y: k.z * P + 2.5, width: k.w * P - 5, height: k.d * P - 5, rx: 7, class: 'ok-alat-denah' }), ...a.sisi.map(depan), ...kata.map((w, i) => svg('text', { x: cx, y: cy + 3.6 + (i - (kata.length - 1) / 2) * 11.5, 'text-anchor': 'middle', class: 'ok-nama-denah' }, w)));
  }
  // Jejak dipotong setiap kali tangan karakter berubah dari kosong menjadi terisi.
  const J = sim.catatan.jejak;
  let awal = 0;
  for(let i = 1; i <= J.length; i++) if(i === J.length || J[i][2] !== J[awal][2]){
    const potong = J.slice(awal, Math.min(i + 1, J.length));
    if(potong.length > 1) s.append(svg('path', { d: 'M' + potong.map(([x, z]) => `${(x * P).toFixed(1)} ${(z * P).toFixed(1)}`).join('L'), class: 'ok-langkah ' + (J[awal][2] ? 'bawa' : 'kosong') }));
    awal = i;
  }
  return el('div', {}, el('ul', { kelas: 'ok-legenda' }, el('li', {}, el('i', { kelas: 'bawa' }), 'Membawa barang'), el('li', {}, el('i', { kelas: 'kosong' }), 'Tangan kosong'), el('li', {}, el('i', { kelas: 'depan' }), 'Sisi depan alat')), s);
}

/* ============================================================
   5. Saran
   ============================================================ */

function saran(sim, n, dipasang){
  const { tunda, jauh } = telaah(sim), h = [], C = sim.catatan;
  const awal = sim.stage.aktivitas.filter(a => a.cara === 'mesin' && !a.syarat.length).map(a => sim.akt.get(a.id)).filter(a => a.mulai > 6 && a.mulai > sim.cpm.h[a.id].ls).sort((a, b) => b.mulai - a.mulai)[0];
  if(awal) h.push(`${awal.nama} tidak punya syarat dan berjalan sendiri, tetapi baru dimulai pada detik ${desimal(awal.mulai)}. Nyalakan mesin seperti ini di awal.`);
  // Mulai satu dua detik setelah hitungan mundur masih wajar, jadi tidak disebut.
  const t = tunda.find(x => x.telat + x.terputus > 1.3 && !(x.awal && x.telat < 3));
  if(t && h.length < 3){
    if(t.terputus > t.telat) h.push(`Aktivitas ${t.id} ada di critical path dan sempat Anda tinggalkan ${desimal(t.terputus)} detik. Selesaikan dulu sebelum pindah.`);
    else if(t.awal) h.push(`Aktivitas ${t.id} (${t.nama}) ada di critical path dan tidak punya syarat. Anda baru memulainya pada detik ${desimal(t.telat)}, jadi dahulukan aktivitas ini.`);
    else h.push(`Aktivitas ${t.id} (${t.nama}) ada di critical path, tetapi baru dimulai ${desimal(t.telat)} detik setelah syaratnya selesai. ` + (t.dari && t.dari !== t.alat ? `Dekatkan ${t.dari} dengan ${t.alat}, atau bersiap di sana sebelum prosesnya selesai.` : `Bersiaplah di dekat ${t.alat} sebelum syaratnya selesai.`));
  }
  const j = jauh.find(x => x.kritis) || jauh[0];
  if(j && j.jarak > 3.4 && h.length < 3) h.push(`${j.dari} dan ${j.ke} berjarak sekitar ${desimal(j.jarak, 0)} petak, padahal barangnya berpindah langsung di antara keduanya.`);
  if(C.tunggu > sim.waktu * 0.3 && n < 3 && h.length < 3) h.push(`Anda diam menunggu selama ${desimal(C.tunggu, 0)} detik. Cari aktivitas berstatus siap yang bisa dikerjakan pada saat itu.`);
  if(dipasang.length && h.length < 3) h.push(`${deret(dipasang.map(a => a.nama))} tidak dipakai aktivitas mana pun. Prinsip pertama 5S adalah menyingkirkan yang tidak diperlukan.`);
  if(n === 3 && !h.length) h.push('Layout dan urutan kerja Anda sudah sangat rapi. Pangkas lagi waktu berjalan Anda untuk memecahkan rekor sendiri.');
  if(!h.length) h.push('Selisihnya sudah tipis. Perpendek jarak antar alat di critical path, lalu coba lagi.');
  return h;
}

/* ============================================================
   6. Menyusun halaman
   ============================================================ */

const kartu = (judul, ket, isi, kelas = '') => el('section', { kelas: 'ok-kartu ' + kelas }, el('h3', {}, judul), ket ? el('p', { kelas: 'ok-ket' }, ket) : null, isi);

export function halamanHasil({ sim, n, rekor, rekorBaru, dipasang, aksi }){
  const cp = sim.cpm.waktu, B = batasBintang(cp), K = sim.stage.konsep;
  const pesan = n === 3 ? 'Tiga bintang! Anda hampir menyamai critical path.' : n === 2 ? `Kurang ${desimal(sim.waktu - B.tiga)} detik lagi untuk tiga bintang.` : `Kurang ${desimal(sim.waktu - B.dua)} detik lagi untuk dua bintang.`;
  return [
    el('div', { kelas: 'ok-hasil-atas' },
      el('p', { kelas: 'ok-hasil-stage' }, `Stage ${sim.stage.nomor}: ${sim.stage.judul}`),
      el('div', { kelas: 'ok-bintang-besar', role: 'img', 'aria-label': `${n} dari 3 bintang` }, [1, 2, 3].map(i => el('span', { kelas: i <= n ? 'dapat' : '', style: `--urut:${i}` }, ikon('ik-bintang')))),
      el('h2', { tabindex: '-1', id: 'judulHasil' }, `${desimal(sim.waktu)} detik`),
      el('p', { kelas: 'ok-hasil-pesan' }, pesan),
      el('dl', { kelas: 'ok-angka' }, [['Critical path', `${cp} detik`], ['Tiga bintang', `${B.tiga} detik`], ['Dua bintang', `${B.dua} detik`], [rekorBaru ? 'Rekor baru' : 'Rekor Anda', `${desimal(rekor)} detik`]].map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))),
      el('div', { kelas: 'ok-aksi' }, aksi)),
    el('div', { kelas: 'ok-hasil-isi' },
      kartu('Saran untuk percobaan berikutnya', null, el('ul', { kelas: 'ok-saran' }, saran(sim, n, dipasang).map(t => el('li', {}, t)))),
      kartu(K.judul, null, el('div', {}, el('p', {}, K.isi), K.tautan ? el('a', { href: K.tautan.href, target: '_blank', rel: 'noopener noreferrer', kelas: 'ok-tautan' }, K.tautan.teks) : null), 'konsep'),
      kartu('Critical path stage ini', `Jalur ${cpmTeks(sim.cpm)} membutuhkan ${cp} detik. Kotaknya memuat ES dan EF di atas, LS dan LF di bawah.`, diagramJaringan(sim.stage.aktivitas, sim.cpm, true), 'lebar'),
      kartu('Jadwal dan kenyataan', 'Garis tipis adalah jadwal tercepat. Batang di bawahnya adalah waktu Anda, dalam detik.', el('div', {}, gantt(sim), tabelRinci(sim)), 'lebar'),
      kartu('Ke mana waktu Anda habis', 'Menurut lean, hanya waktu bekerja yang menambah nilai.', pembagian(sim), 'lebar'),
      kartu('Jejak langkah Anda', `Anda berjalan sejauh ${desimal(sim.catatan.jarak, 0)} petak. Dalam lean, gambar ini disebut spaghetti diagram.`, jejak(sim), 'lebar')),
  ];
}
const cpmTeks = (cpm) => deret(cpm.jalur);
