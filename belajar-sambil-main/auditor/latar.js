/*
  Latar tempat untuk scene. Tiap latar menyusun kotak ke panggung lalu
  mengembalikan:

    titik    posisi berdiri atau duduk yang bisa dipakai tokoh
    lebar    kamera untuk melihat seluruh ruangan
    suasana  warna cahaya, langit, dan kabut
    bunyi    suara latar yang diputar
    hidup    gerakan yang digambar tiap bingkai, misalnya hujan

  h adalah arah hadap: 0 menghadap kamera, positif menoleh ke kanan layar.
*/
import { ASAL, geser, putarX, putarY, putarZ, rgb } from './panggung.js';

const acak = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const HURUF = "'Plus Jakarta Sans', system-ui, sans-serif";

const SIANG = { arah: [0.45, 1, 0.75], matahari: [1.15, 1.08, 0.95], langit: [0.62, 0.68, 0.78], tanah: [0.42, 0.38, 0.34], latar: '#bfe0f2' };
const MALAM = { arah: [0.35, 1, 0.8], matahari: [0.42, 0.46, 0.62], langit: [0.24, 0.28, 0.42], tanah: [0.16, 0.14, 0.16], latar: '#141d33' };

function hujan(g, t, { x, z, banyak = 130, tinggi = 11 }){
  for(let i = 0; i < banyak; i++){
    const y = tinggi - ((t * (13 + acak(i) * 5) + acak(i + 300) * tinggi) % tinggi);
    g.kotakM(geser(ASAL, x[0] + acak(i + 50) * (x[1] - x[0]), y, z[0] + acak(i + 90) * (z[1] - z[0])), 0.028, 0.55, 0.028, '#a9c8e6', { r: 0.01, pijar: 0.35 });
  }
}
export function pesta(g, t){
  const warna = ['#f0b93d', '#6fa8c9', '#d9534f', '#5fae7b', '#b48ae0', '#ffffff'];
  for(let i = 0; i < 130; i++){
    const y = 9.5 - ((t * (1.5 + acak(i) * 1.4) + acak(i + 9) * 9.5) % 9.5);
    const m = putarX(putarZ(geser(ASAL, -10 + acak(i + 20) * 20 + Math.sin(t + i) * 0.4, y, -3 + acak(i + 40) * 9), t * (1 + acak(i)) + i), t * 2.2 + i);
    g.kotakM(m, 0.16, 0.24, 0.02, warna[i % warna.length], { r: 0.005, pijar: 0.12 });
  }
}

/* ---------- Perabot ---------- */
const kursi = (g, x, z, ry, warna = '#2f3b52') => {
  const m = putarY(geser(ASAL, x, 0, z), ry);
  g.kotakM(geser(m, 0, 1.12, 0.05), 1.7, 0.26, 1.6, warna, { r: 0.1 });
  g.kotakM(geser(m, 0, 2.15, -0.76), 1.6, 1.9, 0.22, warna, { r: 0.1 });
  g.kotakM(geser(m, 0, 0.55, 0), 0.2, 1, 0.2, '#8a97a6', { r: 0.05 }); g.kotakM(geser(m, 0, 0.08, 0), 1.3, 0.14, 1.3, '#59667a', { r: 0.06 });
};
const tanaman = (g, x, z) => {
  g.kotak(x, 0, z, 0.9, 0.9, 0.9, '#c98f62', { r: 0.12 });
  [[0, 1.5, 0, 1.3], [-0.35, 2.2, 0.1, 1], [0.4, 2.4, -0.1, 0.95], [0, 3, 0, 0.8]].forEach(([a, y, b, s]) => g.kotak(x + a, y - s / 2, z + b, s, s, s, '#3f8a5c', { r: 0.25 }));
};
const kertas = (g, x, y, z, n, benih = 1) => { for(let i = 0; i < n; i++) g.kotak(x + (acak(benih + i) - 0.5) * 0.12, y + i * 0.07, z + (acak(benih + i + 30) - 0.5) * 0.12, 0.9, 0.065, 1.2, i % 4 === 3 ? '#f0b93d' : '#f4f6f8', { r: 0.01, ry: (acak(benih + i + 60) - 0.5) * 0.24 }); };
const laptop = (g, x, y, z, ry, dariBelakang) => {
  const m = putarY(geser(ASAL, x, y, z), ry);
  g.kotakM(geser(m, 0, 0.04, 0), 1.5, 0.08, 1, '#aab4c0', { r: 0.03 });
  const l = putarX(geser(m, 0, 0.06, -0.5), -0.28);
  g.kotakM(geser(l, 0, 0.5, 0), 1.5, 1, 0.07, '#8a97a6', { r: 0.04 });
  if(dariBelakang) g.tempelM(putarY(geser(l, 0, 0.5, -0.045), Math.PI), 0.3, 0.3, g.gambar2D('lambang', 64, 64, c => { c.fillStyle = '#f0b93d'; c.beginPath(); c.arc(32, 32, 22, 0, 7); c.fill(); }), 0.3);
};
const kota = (g, z, malam, x0 = -16, x1 = 20) => {
  for(let i = 0, x = x0; x < x1; i++){
    const w = 2.4 + acak(i + 3) * 2, h = 5 + acak(i + 7) * 9;
    g.kotak(x + w / 2, -4, z - acak(i) * 7, w - 0.25, h + 4, 2.4, malam ? '#26324d' : '#9fbdd2', { r: 0.04 });
    if(malam) g.tempel(x + w / 2, h / 2 - 0.6, z - acak(i) * 7 + 1.23, w - 0.6, h - 0.8, g.gambar2D('jendela' + (i % 4), 64, 128, c => {
      for(let a = 0; a < 4; a++) for(let b = 0; b < 9; b++) if(acak(i % 4 * 50 + a * 11 + b * 3) > 0.45){ c.fillStyle = acak(a + b * 7 + i) > 0.3 ? '#ffd98a' : '#a8d0ee'; c.fillRect(6 + a * 14, 5 + b * 14, 9, 8); }
    }), 0.8);
    x += w;
  }
};
const papanNama = (g, x, y, z, w, h, teks, { latar = '#16294a', tinta = '#ffffff', pijar = 0.25, ry = 0 } = {}) => g.tempel(x, y, z, w, h, g.gambar2D(['papan', teks, latar, tinta].join('|'), 768, Math.round(768 * h / w), (c, a, b) => {
  c.fillStyle = latar; c.beginPath(); c.roundRect(0, 0, a, b, 18); c.fill();
  let ukuran = b * 0.56; c.font = `800 ${ukuran}px ${HURUF}`;
  const lebar = c.measureText(teks).width; if(lebar > a * 0.88) ukuran *= a * 0.88 / lebar;
  c.font = `800 ${ukuran}px ${HURUF}`; c.fillStyle = tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(teks, a / 2, b * 0.53);
}), { pijar, ry });
const layarGrafik = (g, x, y, z, w, h, naik, judul, angka) => g.tempel(x, y, z, w, h, g.gambar2D(['grafik', naik, judul, angka].join('|'), 1024, Math.round(1024 * h / w), (c, a, b) => {
  c.fillStyle = '#0f1c33'; c.fillRect(0, 0, a, b);
  c.strokeStyle = 'rgba(183,218,232,0.16)'; c.lineWidth = 2;
  for(let i = 1; i < 6; i++){ c.beginPath(); c.moveTo(40, b * i / 6); c.lineTo(a - 40, b * i / 6); c.stroke(); }
  const warna = naik ? '#5fd08a' : '#ff6b62', titik = [];
  for(let i = 0; i <= 12; i++) titik.push([60 + i * (a - 120) / 12, b * (naik ? 0.82 - i * 0.045 : 0.34 + i * 0.044) + (acak(i + (naik ? 0 : 40)) - 0.5) * b * 0.13]);
  titik.forEach(([px, py], i) => { c.fillStyle = naik ? 'rgba(95,208,138,0.28)' : 'rgba(255,107,98,0.26)'; c.fillRect(px - 16, py + 26, 32, b * 0.94 - py - 26); });
  c.strokeStyle = warna; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath(); titik.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
  c.font = `800 ${b * 0.12}px ${HURUF}`; c.fillStyle = '#ffffff'; c.textBaseline = 'top'; c.fillText(judul, 48, b * 0.06, a * 0.7);
  c.fillStyle = warna; c.textAlign = 'right'; c.fillText(angka, a - 48, b * 0.06);
}), { pijar: 0.85 });

function ruangKantor(g, malam){
  const dinding = malam ? '#51607c' : '#dfe8ee';
  g.kotak(0, -0.3, 0, 40, 0.3, 26, malam ? '#6b5344' : '#c9a37e', { r: 0.01 });
  for(let i = -9; i <= 9; i++) g.kotak(i * 2, 0, 0, 0.03, 0.012, 26, malam ? '#5a4538' : '#b48f6c', { r: 0 });
  g.kotak(-12.5, 0, -6, 17, 18, 0.4, dinding, { r: 0.01 }); g.kotak(15, 0, -6, 11, 18, 0.4, dinding, { r: 0.01 });
  g.kotak(2.8, 0, -6, 14, 1.7, 0.4, dinding, { r: 0.01 }); g.kotak(2.8, 6.6, -6, 14, 11.4, 0.4, dinding, { r: 0.01 });
  for(const x of [-3.9, 0.55, 5.05, 9.4]) g.kotak(x, 1.6, -5.95, 0.24, 5.1, 0.5, '#f4f6f8', { r: 0.04 });
  g.kotak(2.8, 1.6, -5.8, 13.8, 0.2, 0.8, '#f4f6f8', { r: 0.05 });
  kota(g, -13, malam);
}

export const LATAR = {
  kantor(g, o){
    const malam = o.waktu === 'malam';
    ruangKantor(g, malam);
    // Rak map dan papan tulis
    g.kotak(-9.4, 0, -5.2, 4.4, 6.4, 1.1, '#7a5a43', { r: 0.05 });
    const warna = ['#20598a', '#a5322d', '#f0b93d', '#3f8a5c', '#51379a', '#eef1f4'];
    for(let b = 0; b < 4; b++) for(let i = 0; i < 11; i++) g.kotak(-11.2 + i * 0.36, 0.35 + b * 1.5, -4.75, 0.3, 1.05 + acak(b * 20 + i) * 0.2, 0.7, warna[Math.floor(acak(b * 13 + i * 3) * 6)], { r: 0.03 });
    // Meja kerja
    g.kotak(3.4, 1.95, -1.4, 5.6, 0.22, 2.3, '#e9dcc9', { r: 0.06 }); g.kotak(0.9, 0, -1.4, 0.3, 1.95, 2, '#d3c1a8', { r: 0.04 }); g.kotak(5.9, 0, -1.4, 0.3, 1.95, 2, '#d3c1a8', { r: 0.04 }); g.kotak(3.4, 0.5, -0.5, 4.8, 1.4, 0.12, '#dccbb3', { r: 0.03 });
    laptop(g, 2.75, 2.17, -1.05, Math.PI + 0.16, true);
    kertas(g, 5.2, 2.17, -1.3, o.burung ? 3 : 12, 3); kertas(g, 1.6, 2.17, -1.5, 6, 9);
    if(!o.burung) g.kotak(4.35, 2.17, -0.6, 0.34, 0.42, 0.34, '#d9534f', { r: 0.1 });
    g.kotak(1.35, 2.17, -2.1, 0.5, 0.08, 0.5, '#2f3b52', { r: 0.04 }); g.kotak(1.35, 2.2, -2.1, 0.09, 1.3, 0.09, '#2f3b52', { r: 0.03 }); g.kotak(1.6, 3.35, -1.9, 0.9, 0.34, 0.6, '#f0b93d', { r: 0.1, pijar: malam ? 1.2 : 0 });
    kursi(g, 3.4, -3.1, 0);
    tanaman(g, -5.6, -4.6); tanaman(g, 9.8, -4.4);
    g.kotak(-1, 0, 2.6, 9, 0.05, 4.6, malam ? '#2d3f63' : '#8fb6cc', { r: 0.02 });
    if(malam){ g.lampu.push({ x: 1.9, y: 3.5, z: -0.9, jauh: 9, warna: [2.6, 1.7, 0.75] }, { x: -4, y: 7.5, z: 3, jauh: 14, warna: [0.75, 0.68, 0.6] }, { x: 6, y: 7.5, z: 4, jauh: 14, warna: [0.6, 0.56, 0.54] }); }
    return {
      titik: { meja: { x: 3.4, z: -3, h: -0.12, duduk: true, naik: 1.1 }, depan: { x: -1.9, z: 1.5, h: 0.75 }, samping: { x: 1.9, z: 2.3, h: -0.85 }, burung: { x: 4.3, y: 2.17, z: -0.9, h: -0.3 } },
      lebar: { mata: [0.4, 4.7, 12.6], sasaran: [0.8, 2.5, -1], fov: 0.72 },
      suasana: malam ? MALAM : { ...SIANG, matahari: [0.95, 0.9, 0.8] },
      bunyi: o.hujan ? 'hujan' : 'kantor',
      hidup: o.hujan ? (g2, t) => hujan(g2, t, { x: [-4, 10], z: [-11, -6.6] }) : null,
    };
  },

  toko(g, o){
    const malam = o.waktu === 'malam', kopi = o.jenis === 'kopi', aksen = kopi ? '#6b4226' : '#c4573f';
    g.kotak(0, -0.3, 0, 40, 0.3, 26, '#e7dccb', { r: 0.01 });
    for(let x = -9; x <= 9; x++) for(let z = -2; z <= 4; z++) if((x + z) % 2 === 0) g.kotak(x * 1.7, 0, z * 1.7, 1.68, 0.02, 1.68, malam ? '#8d7f70' : '#cdb99f', { r: 0 });
    g.kotak(0, 0, -6, 34, 18, 0.4, malam ? '#5b4a44' : '#f6ead8', { r: 0.01 }); g.kotak(0, 0, -5.75, 34, 1.5, 0.2, aksen, { r: 0.02 });
    papanNama(g, 0.4, 7.3, -5.74, 9.4, 1.25, o.papan, { latar: aksen, tinta: '#fff4e2', pijar: malam ? 0.1 : 0.3 });
    // Rak di belakang meja kasir
    for(let b = 0; b < 3; b++){
      g.kotak(1.6, 2.5 + b * 1.35, -5.35, 7.6, 0.14, 0.9, '#8a6448', { r: 0.03 });
      for(let i = 0; i < 9; i++){
        const x = -1.7 + i * 0.82, w = acak(b * 9 + i);
        if(o.tutup && w > 0.3) continue;
        if(kopi) g.kotak(x, 2.64 + b * 1.35, -5.35, 0.42, 0.62, 0.42, ['#6b4226', '#e9dcc9', '#3f8a5c', '#d9a066'][Math.floor(w * 4)], { r: 0.1 });
        else g.kotak(x, 2.64 + b * 1.35, -5.35, 0.66, 0.36 + w * 0.2, 0.5, ['#d9a066', '#c78445', '#e8bd84', '#a9682f'][Math.floor(w * 4)], { r: 0.17 });
      }
    }
    g.kotak(-7.6, 3.4, -5.7, 4, 3.2, 0.14, '#2a2f38', { r: 0.05 });
    g.tempel(-7.6, 5, -5.61, 3.7, 2.9, g.gambar2D('menu' + o.jenis, 256, 200, c => { c.fillStyle = '#ffffff'; c.font = `800 26px ${HURUF}`; c.fillText('MENU', 90, 34); (kopi ? ['Kopi susu', 'Es kopi', 'Cokelat', 'Teh tarik'] : ['Roti sobek', 'Roti keju', 'Bolu pandan', 'Donat']).forEach((m, i) => { c.font = `600 21px ${HURUF}`; c.fillStyle = '#f0b93d'; c.fillText(m, 18, 78 + i * 33); c.fillStyle = '#dbe7f2'; c.fillText(18 + i * 3 + 'rb', 196, 78 + i * 33); }); }), { pijar: 0.3 });
    // Meja kasir dengan etalase
    g.kotak(1.6, 0, -1.6, 7.4, 2.1, 1.5, aksen, { r: 0.08 }); g.kotak(1.6, 2.1, -1.6, 7.7, 0.18, 1.8, '#f1e4d0', { r: 0.05 });
    for(let i = 0; i < 7; i++) if(!o.tutup) g.kotak(-1.2 + i * 0.62, 2.28, -1.35, 0.5, kopi ? 0.5 : 0.28, 0.5, kopi ? (i % 2 ? '#ffffff' : '#d9a066') : ['#d9a066', '#c78445', '#e8bd84'][i % 3], { r: 0.13 });
    g.kotak(4.2, 2.28, -1.6, 1.1, 0.9, 0.7, '#3a4252', { r: 0.08 });
    // Meja pengunjung
    g.kotak(-8, 1.6, 0.4, 2.2, 0.16, 2.2, '#e9dcc9', { r: 0.07 }); g.kotak(-8, 0, 0.4, 0.3, 1.6, 0.3, '#59667a', { r: 0.05 }); kursi(g, -9.6, 0.4, Math.PI / 2, aksen);
    tanaman(g, 8.6, -4.2); tanaman(g, -11.6, -4.4);
    for(const x of [-7.4, 7.8]){ g.kotak(x, 6.6, 0, 0.05, 3, 0.05, '#2a2f38', { r: 0 }); g.kotak(x, 6, 0, 1, 0.6, 1, '#f0b93d', { r: 0.2, pijar: malam ? 0.1 : 0.7 }); }
    // Pita pesta digantung di kiri dan kanan papan nama supaya namanya tetap terbaca
    if(o.pesta) for(const [i, x] of [-12, -9.4, -6.8, 7.6, 10.2, 12.8].entries()) g.kotak(x, 7.5, -5.4, 2.7, 0.28, 0.1, i % 2 ? '#f0b93d' : '#d9534f', { r: 0.03, rz: i % 2 ? 0.12 : -0.12 });
    if(malam) g.lampu.push({ x: 0, y: 5.4, z: 2.4, jauh: 10, warna: [1.15, 0.8, 0.45] });
    else g.lampu.push({ x: -0.6, y: 5.6, z: 1, jauh: 11, warna: [0.6, 0.45, 0.25] });
    return {
      titik: { kasir: { x: 2, z: -3.4, h: -0.3 }, pelanggan: { x: -2.9, z: 0.9, h: 0.7 }, kiri: { x: -5.4, z: 1.7, h: 0.8 }, kanan: { x: 6.6, z: 1.2, h: -0.6 } },
      lebar: { mata: [-0.6, 4.6, 13], sasaran: [-0.2, 2.7, -1.4], fov: 0.72 },
      suasana: malam ? { ...MALAM, latar: '#1b1a24' } : { ...SIANG, langit: [0.72, 0.68, 0.64], latar: '#f6ead8' },
      bunyi: o.hujan ? 'hujan' : 'ramai',
      // Toko ini tidak berjendela, jadi hujannya cukup terdengar.
      hidup: o.pesta ? pesta : null,
    };
  },

  rapat(g, o){
    const malam = o.waktu === 'malam';
    g.kotak(0, -0.3, 0, 40, 0.3, 30, '#5d6f86', { r: 0.01 }); g.kotak(0, 0, -7.4, 34, 18, 0.4, malam ? '#46546d' : '#e6edf2', { r: 0.01 });
    for(const x of [-13.6, 13.6]) g.kotak(x, 0, -2, 0.4, 9.5, 14, malam ? '#3d4a62' : '#d5e0e8', { r: 0.01 });
    for(const i of [-2, -1, 1, 2]) g.kotak(i * 6.3, 0, -7.15, 0.14, 9.5, 0.12, '#b98f5f', { r: 0.02 });
    g.kotak(0, 2.9, -7.1, 9, 4.6, 0.2, '#1c2434', { r: 0.06 });
    layarGrafik(g, 0, 5.2, -6.97, 8.6, 4.2, o.layar !== 'turun', o.judul || 'PENJUALAN', o.angka);
    papanNama(g, 0, 8.4, -7.14, 9, 0.9, o.papan, { latar: malam ? '#46546d' : '#e6edf2', tinta: malam ? '#ffffff' : '#16294a', pijar: 0.12 });
    g.kotak(0, 1.85, 0.3, 3.7, 0.24, 8.4, '#7a5a43', { r: 0.1 }); g.kotak(0, 0, -2, 1.6, 1.85, 0.6, '#5e4433', { r: 0.05 }); g.kotak(0, 0, 2.8, 1.6, 1.85, 0.6, '#5e4433', { r: 0.05 });
    for(const z of [-1.4, 1.9]) for(const s of [-1, 1]){ kursi(g, s * 3.15, z, -s * Math.PI / 2, '#26324d'); g.kotak(s * 1.15, 2.09, z, 0.75, 0.04, 1, '#ffffff', { r: 0.01, ry: s * 0.1 }); g.kotak(s * 1.05, 2.09, z + 0.9, 0.24, 0.5, 0.24, '#b7dae8', { r: 0.06 }); }
    kertas(g, 0, 2.09, 0.2, 2, 21);
    tanaman(g, -11.4, -5.6); tanaman(g, 11.4, -5.6);
    g.kotak(0, 8.9, 0, 7, 0.16, 1, '#ffffff', { r: 0.04, pijar: 0.9 });
    g.lampu.push({ x: 0, y: 7.6, z: 0.6, jauh: 13, warna: malam ? [1.25, 1.1, 0.85] : [0.45, 0.42, 0.36] });
    return {
      titik: { ujung: { x: 0.2, z: -4.9, h: 0.06 }, kiri1: { x: -3.05, z: -1.4, h: Math.PI / 2 - 0.28, duduk: true }, kiri2: { x: -3.05, z: 1.9, h: Math.PI / 2 - 0.2, duduk: true }, kanan1: { x: 3.05, z: -1.4, h: -Math.PI / 2 + 0.28, duduk: true }, kanan2: { x: 3.05, z: 1.9, h: -Math.PI / 2 + 0.2, duduk: true } },
      lebar: { mata: [0, 6.3, 13.2], sasaran: [0, 2.5, -2.2], fov: 0.74 },
      suasana: malam ? { ...MALAM, matahari: [0.6, 0.6, 0.7] } : { ...SIANG, matahari: [0.85, 0.84, 0.8], latar: '#d5e0e8' },
      bunyi: 'kantor', hidup: o.pesta ? pesta : null,
    };
  },

  gudang(g, o){
    g.kotak(0, -0.3, 0, 44, 0.3, 34, '#8d97a1', { r: 0.01 }); g.kotak(0, 0, -11, 44, 20, 0.4, '#5a6b7d', { r: 0.01 });
    for(let i = -2; i <= 2; i++) g.kotak(0, 0, i * 3, 5.6, 0.015, 0.14, '#f0b93d', { r: 0 });
    for(const s of [-1, 1]) for(let k = 0; k < 2; k++){
      const x = s * (6.4 + k * 5), z = -3.6;
      for(const a of [-1, 1]) for(const b of [-1, 1]) g.kotak(x + a * 1.9, 0, z + b * 4.6, 0.18, 8.4, 0.18, '#d9653b', { r: 0.03 });
      for(let t = 0; t < 4; t++){
        g.kotak(x, 0.2 + t * 2.1, z, 4, 0.14, 9.4, '#c9d2da', { r: 0.02 });
        for(let i = 0; i < 6; i++){
          const w = acak(s * 31 + k * 17 + t * 7 + i); if(w < 0.16) continue;
          const tinggi = 1 + w * 0.5, zz = z - 3.8 + i * 1.5;
          if(o.isi === 'kain'){
            const kain = ['#a5322d', '#20598a', '#f0b93d', '#3f8a5c', '#d8c7a4', '#51379a'];
            for(let q = 0; q < 2; q++) g.kotak(x - s * 0.5, 0.34 + t * 2.1 + q * 0.62, zz, 2.6, 0.6, 1.1, kain[Math.floor(acak(s * 7 + k * 3 + t * 5 + i * 2 + q) * 6)], { r: 0.29 });
            continue;
          }
          g.kotak(x - s * 0.5, 0.34 + t * 2.1, zz, 2.2, tinggi, 1.25, w > 0.6 ? '#c79a66' : '#b78552', { r: 0.03 });
          g.tempel(x - s * 1.615, 0.34 + t * 2.1 + tinggi / 2, zz, 0.8, 0.5, g.gambar2D('label', 96, 60, c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 96, 60); c.fillStyle = '#16294a'; for(let j = 0; j < 14; j++) c.fillRect(8 + j * 6, 10, j % 3 ? 2 : 4, 26); c.fillRect(8, 44, 60, 6); }), { ry: -s * Math.PI / 2 });
        }
      }
    }
    // Forklift
    g.kotak(0.4, 0.4, -7.4, 1.9, 1.1, 2.6, '#f0b93d', { r: 0.12 }); g.kotak(0.4, 1.5, -8.1, 1.8, 0.8, 0.9, '#2f3b52', { r: 0.08 }); g.kotak(0.4, 3.3, -7.8, 1.9, 0.12, 1.7, '#2f3b52', { r: 0.03 });
    for(const a of [-0.8, 0.8]) for(const b of [-1, 0.9]){ g.kotak(0.4 + a * 1.15, 0, -7.4 + b, 0.34, 0.8, 0.8, '#1d1f26', { r: 0.17 }); g.kotak(0.4 + a, 1.5, -7.7 + b * 0.6, 0.1, 1.9, 0.1, '#2f3b52', { r: 0.02 }); }
    for(const a of [-0.45, 0.45]) g.kotak(0.4 + a, 0.25, -5.4, 0.2, 0.1, 1.9, '#59667a', { r: 0.02 });
    for(const z of [-6, 0, 5]) g.kotak(0, 10, z, 4, 0.2, 0.7, '#ffffff', { r: 0.05, pijar: 1 });
    g.lampu.push({ x: 0, y: 8, z: 1, jauh: 15, warna: [1.05, 1, 0.9] });
    return {
      titik: { kiri: { x: -1.7, z: 1.3, h: 0.72 }, kanan: { x: 1.8, z: 1.5, h: -0.75 }, jauh: { x: 0.1, z: -1.5, h: 0.36 } },
      lebar: { mata: [0.2, 4.4, 12.4], sasaran: [0, 3, -2.5], fov: 0.72 },
      suasana: { arah: [0.3, 1, 0.7], matahari: [0.6, 0.6, 0.62], langit: [0.42, 0.45, 0.52], tanah: [0.28, 0.26, 0.24], latar: '#5a6b7d' },
      bunyi: 'gudang', hidup: o.pesta ? pesta : null,
    };
  },

  bursa(g, o){
    const naik = o.naik !== false;
    g.kotak(0, -0.3, 0, 60, 0.3, 40, '#1c2740', { r: 0.01 }); g.kotak(0, 0, -1.6, 22, 0.5, 8.4, '#2d3f63', { r: 0.06 }); g.kotak(0, 0.5, 2.5, 22, 0.05, 0.16, '#f0b93d', { r: 0, pijar: 0.8 });
    g.kotak(0, 0, -7.4, 60, 22, 0.4, '#17213a', { r: 0.01 }); g.kotak(0, 2.2, -7, 17.4, 7.6, 0.24, '#0b1322', { r: 0.06 });
    layarGrafik(g, 0, 6, -6.85, 16.8, 7, naik, o.papan, naik ? '+24,0%' : '-70,2%');
    for(const s of [-1, 1]){ g.kotak(s * 11.4, 0, -6.4, 2.4, 11, 0.5, naik ? '#1f6b46' : '#7c2a28', { r: 0.05, pijar: 0.25 }); g.kotak(s * 7.8, 10.2, 2, 0.7, 0.6, 0.9, '#0b1322', { r: 0.08 }); }
    // Gong
    for(const s of [-1, 1]) g.kotak(0.3 + s * 1.75, 0.5, -1.5, 0.26, 4.4, 0.26, '#8f1f24', { r: 0.05 });
    g.kotak(0.3, 4.8, -1.5, 4.3, 0.3, 0.34, '#8f1f24', { r: 0.07 });
    const gong = g.gambar2D('gong', 256, 256, c => { const d = c.createRadialGradient(108, 100, 10, 128, 128, 126); d.addColorStop(0, '#ffe9a8'); d.addColorStop(0.35, '#f0b93d'); d.addColorStop(1, '#a8741a'); c.fillStyle = d; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,56,6,0.5)'; c.lineWidth = 5; for(const r of [112, 74, 34]){ c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } });
    g.kotak(7.2, 0.5, 0.4, 1.7, 2.5, 1.1, '#20598a', { r: 0.1 }); g.kotak(7.2, 3, 0.4, 1.9, 0.14, 1.3, '#f0b93d', { r: 0.04 });
    // Penonton, dilihat dari belakang
    for(let b = 0; b < 2; b++) for(let i = 0; i < 13; i++){ const x = -11.4 + i * 1.9 + b * 0.9, z = 7.4 + b * 1.7; g.kotak(x, 0, z, 1.3, 1.5, 0.8, ['#26324d', '#3a3f4b', '#4b3b6b'][(i + b) % 3], { r: 0.14 }); g.kotak(x, 1.55, z, 0.8, 0.85, 0.8, ['#241a16', '#3a231a', '#1f6f78'][(i * 2 + b) % 3], { r: 0.2 }); }
    g.lampu.push({ x: 0.3, y: 6.5, z: 3.4, jauh: 13, warna: [1.9, 1.7, 1.35] }, { x: -6, y: 5.6, z: 2, jauh: 9, warna: naik ? [0.35, 0.9, 0.55] : [1.1, 0.25, 0.22] }, { x: 7, y: 5.6, z: 2, jauh: 9, warna: naik ? [0.35, 0.9, 0.55] : [1.1, 0.25, 0.22] });
    return {
      titik: { gong: { x: -2.2, y: 0.5, z: 0.4, h: 0.72 }, kiri: { x: -5.6, y: 0.5, z: 0.7, h: 0.5 }, kanan: { x: 4.2, y: 0.5, z: 0.6, h: -0.5 }, podium: { x: 9.2, y: 0.5, z: 0.6, h: -0.55 } },
      lebar: { mata: [0.4, 5.2, 14.6], sasaran: [0.6, 3.6, -2], fov: 0.74 },
      suasana: { arah: [0.2, 1, 0.9], matahari: [0.55, 0.55, 0.6], langit: [0.3, 0.33, 0.46], tanah: [0.16, 0.17, 0.24], latar: '#0f1728' },
      bunyi: 'ramai', hidup: (g2, t, p) => { const a = p.sejakGong < 4 ? Math.sin(p.sejakGong * 26) * 0.11 * Math.exp(-p.sejakGong * 1.2) : 0; g2.tempelM(putarX(geser(ASAL, 0.3, 3, -1.36), a), 3, 3, gong, 0.22); },
    };
  },

  // Lokasi proyek: kerangka jembatan, tower crane, dan tumpukan material.
  proyek(g, o){
    const mendung = !!o.hujan;
    g.kotak(0, -0.3, 0, 90, 0.3, 70, '#b08a5e', { r: 0.01 }); g.kotak(0, 0, 1.6, 22, 0.06, 5.4, '#c39c6e', { r: 0.03 });
    for(let i = 0; i < 9; i++) g.kotak(-24 + i * 6.2, -1, -26 - acak(i) * 6, 7, 5 + acak(i + 4) * 7, 5, mendung ? '#7e8f9f' : '#9dbfa4', { r: 0.8 });
    // Jembatan yang belum tersambung
    for(const x of [-9, -3.4, 7.6]) { g.kotak(x, 0, -9, 1.5, 6, 2.2, '#c9ced4', { r: 0.08 }); g.kotak(x, 5.8, -9, 2.6, 0.7, 3.2, '#b8bfc7', { r: 0.06 }); }
    g.kotak(-7.6, 6.5, -9, 13.4, 0.7, 3.4, '#aeb6bf', { r: 0.05 }); g.kotak(9.6, 6.5, -9, 6.6, 0.7, 3.4, '#aeb6bf', { r: 0.05 });
    if(o.selesai){ g.kotak(2.7, 6.5, -9, 7.4, 0.7, 3.4, '#aeb6bf', { r: 0.05 }); for(let i = 0; i < 14; i++) g.kotak(-13 + i * 2, 7.2, -7.4, 0.14, 0.9, 0.14, '#f4f6f8', { r: 0.03 }); g.kotak(0, 8, -7.4, 27, 0.12, 0.12, '#f4f6f8', { r: 0.03 }); }
    if(!o.selesai) for(let i = 0; i < 4; i++){ g.kotak(-0.7 + i * 0.02, 6.6 + i * 0.13, -10.2 + i * 0.8, 1.7, 0.07, 0.07, '#8a4b2c', { r: 0.01 }); g.kotak(6.1, 6.6 + i * 0.13, -10.2 + i * 0.8, 1.5, 0.07, 0.07, '#8a4b2c', { r: 0.01 }); }
    // Tower crane
    g.kotak(3, 0, -13, 0.9, 15, 0.9, '#f0b93d', { r: 0.04 }); for(let i = 0; i < 9; i++) g.kotak(3, 0.8 + i * 1.6, -12.5, 0.95, 0.12, 0.12, '#a8741a', { r: 0.02, rz: i % 2 ? 0.7 : -0.7 });
    g.kotak(-0.6, 14.6, -13, 17, 0.6, 0.6, '#f0b93d', { r: 0.04 }); g.kotak(6.8, 13.6, -13, 1.8, 1.4, 1.2, '#59667a', { r: 0.06 }); g.kotak(3, 13.2, -12.4, 1.2, 1.3, 1.2, '#2f3b52', { r: 0.1 }); g.kotak(-5.6, 9.4, -13, 0.06, 5.2, 0.06, '#2f3b52', { r: 0 }); g.kotak(-5.6, 8.6, -13, 1.6, 0.8, 1.2, '#8a4b2c', { r: 0.04 });
    // Material proyek
    for(let i = 0; i < 5; i++) for(let q = 0; q < 3 - Math.floor(i / 2); q++) g.kotak(7.4 + i * 0.5 - q * 0.02, 0.05 + q * 0.32, -2.6, 0.3, 0.3, 4.4, '#8a4b2c', { r: 0.12 });
    for(let i = 0; i < 6; i++) g.kotak(-8.6 + (i % 3) * 1.3, Math.floor(i / 3) * 0.62, -3 + (i % 2) * 0.2, 1.2, 0.6, 1.7, '#d9dde2', { r: 0.14 });
    // Namanya dipasang sebagai spanduk di badan jembatan supaya tidak tertutup kepala tokoh
    papanNama(g, -6, 7, -7.22, 6.6, 1.5, o.papan, { latar: '#20598a', pijar: 0.1 });
    for(const x of [-4.4, 4.6]) { g.kotak(x, 0, 4.6, 0.7, 0.12, 0.7, '#1d1f26', { r: 0.03 }); g.kotak(x, 0.1, 4.6, 0.44, 0.95, 0.44, '#e0712c', { r: 0.14 }); g.kotak(x, 0.5, 4.6, 0.48, 0.18, 0.48, '#ffffff', { r: 0.1 }); }
    return {
      titik: { kiri: { x: -3, z: 0.8, h: 0.62 }, tengah: { x: 0.2, z: 0.2, h: 0.08 }, kanan: { x: 3.4, z: 0.9, h: -0.62 }, jauh: { x: 5.8, z: -0.4, h: -0.5 } },
      lebar: { mata: [0.2, 4.4, 12.8], sasaran: [0.2, 3.7, -3], fov: 0.76 },
      suasana: mendung ? { arah: [0.3, 1, 0.6], matahari: [0.45, 0.47, 0.52], langit: [0.5, 0.54, 0.6], tanah: [0.3, 0.27, 0.24], latar: '#8a98a6', kabut: [26, 70] } : { ...SIANG, latar: '#cfe6f2', kabut: [34, 90] },
      bunyi: o.hujan ? 'hujan' : 'proyek', hidup: o.hujan ? (g2, t) => hujan(g2, t, { x: [-13, 13], z: [-6, 9], banyak: 200 }) : o.pesta ? pesta : null,
    };
  },

  // Tambang terbuka dengan undakan tanah dan truk besar.
  tambang(g, o){
    const senja = o.waktu === 'senja';
    g.kotak(0, -0.3, 0, 100, 0.3, 80, '#8a6a4a', { r: 0.01 });
    const lapis = ['#7a5c40', '#8c6b4b', '#9c7a56', '#ad8a63', '#6d8a5a'];
    for(let i = 0; i < 5; i++) g.kotak(0, i * 2.3 - 0.2, -14 - i * 3.6, 90, 2.5, 8, lapis[i], { r: 0.12 });
    for(let i = 0; i < 16; i++) g.kotak(-30 + i * 4, 11.4, -31 - acak(i) * 3, 1.8 + acak(i) * 1.4, 2.4 + acak(i + 5) * 2, 1.8, '#4c7a4a', { r: 0.6 });
    for(const [x, z, b] of [[-8.6, -4.6, 1], [9.4, -6.2, 1.25]]) for(let i = 0; i < 7; i++) g.kotak(x + (acak(i + x) - 0.5) * 3.4 * b, 0, z + (acak(i + 9 + x) - 0.5) * 2.6 * b, 2.2 * b, 1.2 + acak(i + 3) * 1.4 * b, 2.2 * b, '#22242b', { r: 0.4 });
    // Truk tambang
    const m = putarY(geser(ASAL, 3.6, 0, -7), -0.5), k = (x, y, z, w, h, d, w2, r = 0.1, pijar = 0) => g.kotakM(geser(m, x, y, z), w, h, d, w2, { r, pijar });
    for(const a of [-1.7, 1.7]) for(const b of [-1.9, 2]) k(a, 1.1, b, 0.9, 2.2, 2.2, '#1d1f26', 0.6);
    k(0, 1.9, 0, 3, 0.8, 6.2, '#d9962c'); k(0, 3.5, -0.9, 4.2, 2, 4.6, '#f0b93d', 0.16); k(0, 4.6, -0.9, 3.6, 0.7, 4, '#22242b', 0.2); k(-0.8, 3.3, 2.5, 1.7, 1.6, 1.4, '#f0b93d', 0.12); k(-0.8, 3.5, 3.24, 1.4, 0.8, 0.06, '#2f3b52', 0.03);
    for(const a of [-1.1, 1.1]) k(a, 2, 3.14, 0.5, 0.36, 0.08, '#fff3cf', 0.05, senja ? 1.4 : 0.3);
    // Papan nama berdiri di undakan belakang supaya tidak tertutup kepala tokoh
    g.kotak(3.8, 4, -9.4, 0.22, 4.2, 0.22, '#59667a', { r: 0.03 }); g.kotak(10, 4, -9.4, 0.22, 4.2, 0.22, '#59667a', { r: 0.03 });
    papanNama(g, 6.9, 7.6, -9.2, 7.6, 1.6, o.papan, { latar: '#16294a', pijar: 0.12 });
    return {
      titik: { kiri: { x: -3.2, z: 1.4, h: 0.6 }, tengah: { x: 0, z: 0.6, h: 0.05 }, kanan: { x: 3.2, z: 1.6, h: -0.62 }, jauh: { x: 6, z: 0.4, h: -0.55 } },
      lebar: { mata: [-0.4, 4.6, 13], sasaran: [-0.3, 3.5, -3], fov: 0.76 },
      suasana: senja ? { arah: [-0.8, 0.7, 0.6], matahari: [1.25, 0.72, 0.4], langit: [0.5, 0.42, 0.46], tanah: [0.3, 0.22, 0.18], latar: '#e8a873', kabut: [26, 80] } : { ...SIANG, tanah: [0.46, 0.38, 0.3], latar: '#d9e6ea', kabut: [34, 95] },
      bunyi: 'proyek', hidup: o.pesta ? pesta : null,
    };
  },

  // Kantor perusahaan rintisan: warna cerah, beanbag, dan papan tulis penuh.
  startup(g, o){
    const malam = o.waktu === 'malam', sepi = !!o.sepi;
    g.kotak(0, -0.3, 0, 44, 0.3, 28, malam ? '#6d6158' : '#dcc9ae', { r: 0.01 }); g.kotak(0, 0, -6.4, 44, 18, 0.4, malam ? '#3c3563' : '#f3eefb', { r: 0.01 }); g.kotak(-9.6, 0, -6.1, 6.2, 18, 0.2, '#51379a', { r: 0.01 }); g.kotak(10.6, 0, -6.1, 5.4, 18, 0.2, '#f0b93d', { r: 0.01 });
    papanNama(g, -0.2, 6.9, -6.1, 8.2, 1.3, o.papan, { latar: malam ? '#2a2450' : '#51379a', pijar: malam ? 0.9 : 0.35 });
    g.kotak(-0.2, 2.3, -6.1, 8.6, 3.6, 0.16, '#1c2434', { r: 0.05 }); layarGrafik(g, -0.2, 4.1, -5.99, 8.2, 3.3, o.layar !== 'turun', o.judul || 'PENGGUNA', o.angka);
    for(const [x, z, w] of [[-7.6, -1.6, '#e0712c'], [-9.6, 0.6, '#1f6f78']]) { g.kotak(x, 0, z, 2, 1.1, 2, w, { r: 0.5 }); g.kotak(x, 0.7, z - 0.6, 1.7, 1.3, 1, w, { r: 0.45 }); }
    g.kotak(7.6, 1.9, -2.2, 5.4, 0.18, 2.2, '#ffffff', { r: 0.06 }); for(const x of [5.3, 9.9]) g.kotak(x, 0, -2.2, 0.16, 1.9, 1.8, '#c9d2da', { r: 0.03 });
    if(!sepi){ laptop(g, 6.6, 2.08, -2.1, Math.PI, true); laptop(g, 8.7, 2.08, -2.1, Math.PI, true); }
    kursi(g, 6.6, -4, 0, '#51379a'); kursi(g, 8.7, -4, 0, '#e0712c');
    if(sepi) for(let i = 0; i < 4; i++) g.kotak(-3.6 + (i % 2) * 1.5, Math.floor(i / 2) * 1.15, -3.6, 1.4, 1.1, 1.3, '#c79a66', { r: 0.03 });
    g.kotak(0, 0, 2.2, 10, 0.05, 5, malam ? '#40386b' : '#cdbff0', { r: 0.02 }); tanaman(g, -12.4, -4.6); tanaman(g, 12.6, -4.2);
    for(const x of [-4, 3.6]) { g.kotak(x, 7.6, 0.4, 0.05, 6, 0.05, '#2a2f38', { r: 0 }); g.kotak(x, 7, 0.4, 0.9, 0.6, 0.9, '#f0b93d', { r: 0.26, pijar: sepi ? 0 : 0.8 }); }
    g.lampu.push({ x: 0, y: 6.4, z: 2, jauh: 13, warna: sepi ? [0.35, 0.33, 0.4] : malam ? [1.2, 1, 0.8] : [0.45, 0.4, 0.34] });
    return {
      titik: { kiri: { x: -3.2, z: 0.6, h: 0.66 }, tengah: { x: 0, z: -1.2, h: 0.05 }, kanan: { x: 3.2, z: 0.8, h: -0.66 }, jauh: { x: 5.8, z: 0.8, h: -0.6 } },
      lebar: { mata: [0, 4.5, 12.6], sasaran: [0, 3, -2], fov: 0.74 },
      suasana: malam ? { ...MALAM, matahari: [0.5, 0.46, 0.62], latar: '#241f42' } : { ...SIANG, matahari: [0.9, 0.86, 0.8], latar: '#f3eefb' },
      bunyi: o.hujan ? 'hujan' : 'kantor', hidup: o.pesta ? pesta : null,
    };
  },

  luar(g, o){
    g.kotak(0, -0.3, 0, 70, 0.3, 50, '#2a3140', { r: 0.01 }); g.kotak(0, 0, -3.6, 30, 0.22, 7, '#59667a', { r: 0.03 });
    g.kotak(0, 0, -8, 24, 14, 1, '#39465e', { r: 0.03 });
    for(let i = 0; i < 6; i++) for(let b = 0; b < 3; b++) g.kotak(-9.6 + i * 3.84, 5.6 + b * 2.7, -7.45, 2.5, 1.7, 0.1, acak(i * 3 + b) > 0.62 ? '#ffd98a' : '#25304a', { r: 0.02, pijar: acak(i * 3 + b) > 0.62 ? 0.75 : 0 });
    for(let k = 0; k < 3; k++) g.kotak(0, 0.22 + k * 0.2, -6.2 - k * 0.5, 7 - k * 0.4, 0.2, 1.6 - k * 0.3, '#7b8798', { r: 0.03 });
    g.kotak(0, 0.7, -7.4, 5.2, 3.9, 0.12, '#ffe2a6', { r: 0.02, pijar: 0.8 }); for(const x of [-2.6, 0, 2.6]) g.kotak(x, 0.7, -7.3, 0.18, 3.9, 0.18, '#1c2434', { r: 0.03 });
    papanNama(g, 0, 5, -7.3, 6.6, 0.8, o.papan, { latar: '#1c2434', tinta: '#dff1fa', pijar: 0.7 });
    g.kotak(8.4, 0, -1.5, 0.22, 7, 0.22, '#1c2434', { r: 0.05 }); g.kotak(7.7, 6.9, -1.5, 1.7, 0.22, 0.5, '#ffe2a6', { r: 0.06, pijar: 1.3 });
    for(const x of [-17, 17]) g.kotak(x, 0, -11, 9, 11, 4, '#26324d', { r: 0.03 });
    g.lampu.push({ x: 7.4, y: 6.4, z: -0.6, jauh: 12, warna: [1.7, 1.25, 0.7] }, { x: 0, y: 3.4, z: -4.6, jauh: 9, warna: [1.3, 0.95, 0.5] });
    const lampuPolisi = [{ x: -8.6, y: 3.6, z: 1.6, jauh: 13, warna: [0, 0, 0] }, { x: -6.6, y: 3.6, z: 2.4, jauh: 13, warna: [0, 0, 0] }];
    const mobil = putarY(geser(ASAL, -7.6, 0, 1.8), 0.95), k = (x, y, z, w, h, d, c, r = 0.1, pijar = 0) => g.kotakM(geser(mobil, x, y, z), w, h, d, c, { r, pijar });
    if(o.polisi){
      g.lampu.push(...lampuPolisi);
      k(0, 0.95, 0, 2.6, 0.95, 5.6, '#eef1f4', 0.22); k(0, 0.95, 0, 2.64, 0.36, 4.2, '#20598a', 0.05); k(0, 1.85, -0.3, 2.3, 0.95, 2.9, '#1c2434', 0.24); k(0, 2.36, -0.3, 2.2, 0.12, 2.5, '#eef1f4', 0.05);
      for(const a of [-1.2, 1.2]) for(const b of [-1.7, 1.7]) k(a, 0.5, b, 0.42, 1, 1, '#14161c', 0.3);
      for(const a of [-0.8, 0.8]) k(a, 1.05, 2.8, 0.5, 0.3, 0.1, '#fff3cf', 0.05, 1.4);
    }
    return {
      titik: { tengah: { x: 0.2, y: 0.22, z: -1.6, h: 0.1 }, polisi1: { x: 2.6, y: 0.22, z: -1.2, h: -0.75 }, kiri: { x: -3, y: 0.22, z: -2.4, h: 0.5 }, kanan: { x: 5.6, y: 0.22, z: -0.6, h: -0.6 } },
      lebar: { mata: [0.6, 4.2, 13], sasaran: [0, 3, -3], fov: 0.74 },
      suasana: { ...MALAM, latar: '#10182b', kabut: [22, 60] },
      bunyi: o.hujan ? 'hujan' : 'malam',
      hidup: (g2, t) => {
        if(o.hujan) hujan(g2, t, { x: [-13, 13], z: [-6, 9], banyak: 220 });
        if(!o.polisi) return;
        const merah = Math.floor(t * 3.4) % 2 === 0;
        lampuPolisi[0].warna = merah ? [2.6, 0.18, 0.18] : [0, 0, 0]; lampuPolisi[1].warna = merah ? [0, 0, 0] : [0.2, 0.45, 2.8];
        g2.kotakM(geser(mobil, -0.5, 2.55, -0.3), 0.9, 0.26, 0.5, '#d9534f', { r: 0.08, pijar: merah ? 2.6 : 0.1 }); g2.kotakM(geser(mobil, 0.5, 2.55, -0.3), 0.9, 0.26, 0.5, '#3f7fd0', { r: 0.08, pijar: merah ? 0.1 : 2.6 });
      },
    };
  },

  sidang(g){
    const kayu = '#7a4f36', tua = '#5e3a27';
    g.kotak(0, -0.3, 0, 44, 0.3, 32, '#a58262', { r: 0.01 }); g.kotak(0, 0, -8, 44, 18, 0.4, '#d9c8ae', { r: 0.01 });
    for(let i = -5; i <= 5; i++) g.kotak(i * 2.9, 0, -7.7, 2.6, 5.6, 0.16, i % 2 ? kayu : '#86583d', { r: 0.03 });
    for(const x of [-4.6, 4.6]) g.kotak(x, 0, -7.4, 0.8, 9.6, 0.8, '#efe4d2', { r: 0.1 });
    g.tempel(0, 7.6, -7.76, 2.6, 2.6, g.gambar2D('timbangan', 256, 256, c => {
      c.strokeStyle = '#a8741a'; c.fillStyle = '#c9942c'; c.lineWidth = 11; c.lineCap = 'round';
      c.beginPath(); c.moveTo(128, 40); c.lineTo(128, 206); c.moveTo(48, 72); c.lineTo(208, 72); c.stroke();
      c.lineWidth = 4; for(const x of [48, 208]){ c.beginPath(); c.moveTo(x, 72); c.lineTo(x - 32, 142); c.moveTo(x, 72); c.lineTo(x + 32, 142); c.stroke(); c.beginPath(); c.arc(x, 142, 34, 0, Math.PI); c.fill(); }
      c.beginPath(); c.roundRect(82, 204, 92, 18, 8); c.fill();
    }), { pijar: 0.1 });
    // Meja hakim di panggung
    g.kotak(0, 0, -5, 10, 1.3, 4.4, tua, { r: 0.05 }); g.kotak(0, 1.3, -3.5, 8.6, 2, 0.7, kayu, { r: 0.06 }); g.kotak(0, 3.3, -3.6, 9, 0.18, 1.3, '#8f6144', { r: 0.05 });
    g.kotak(1.5, 3.48, -3.4, 0.5, 0.1, 0.5, tua, { r: 0.04 }); g.kotak(1.9, 3.5, -3.3, 0.24, 0.24, 0.46, '#8f1f24', { r: 0.06 });
    kursi(g, 0, -5.4, 0, '#8f1f24');
    // Tempat saksi dan meja para pihak
    g.kotak(4.7, 0, -0.9, 2.8, 0.4, 2.6, tua, { r: 0.05 }); g.kotak(4.35, 0.4, 0.2, 2.2, 1.3, 0.16, kayu, { r: 0.04, ry: -0.3 });
    for(const s of [-1, 1]) { const x = s < 0 ? -6 : 9.2; g.kotak(x, 1.75, 2.1, 3.6, 0.18, 1.5, '#8f6144', { r: 0.05 }); g.kotak(x, 0, 2.5, 3.3, 1.75, 0.16, kayu, { r: 0.04 }); kertas(g, x + 0.7, 1.93, 2.1, 7, s + 40); }
    for(let i = 0; i < 9; i++){ g.kotak(-10 + i * 2.5, 0, 8.4, 2.2, 1.5, 0.3, tua, { r: 0.05 }); if(i % 2 === 0) { g.kotak(-10 + i * 2.5, 0.6, 9, 1.2, 1.4, 0.7, '#3a3f4b', { r: 0.12 }); g.kotak(-10 + i * 2.5, 2, 9, 0.8, 0.8, 0.8, '#241a16', { r: 0.2 }); } }
    g.lampu.push({ x: 0, y: 7.4, z: -1, jauh: 14, warna: [1.1, 0.9, 0.62] });
    return {
      titik: { hakim: { x: 0, y: 1.3, z: -5, h: 0 }, saksi: { x: 4.8, y: 0.4, z: -1.1, h: -0.45 }, penggugat: { x: -6, z: 0.8, h: 0.55 }, tergugat: { x: 9.2, z: 0.8, h: -0.5 } },
      lebar: { mata: [0.6, 5.6, 14.6], sasaran: [0.8, 3.2, -2.4], fov: 0.78 },
      suasana: { arah: [-0.4, 1, 0.7], matahari: [0.8, 0.72, 0.6], langit: [0.5, 0.46, 0.42], tanah: [0.3, 0.24, 0.2], latar: '#8d7a66' },
      bunyi: 'ruang', hidup: null,
    };
  },
};
