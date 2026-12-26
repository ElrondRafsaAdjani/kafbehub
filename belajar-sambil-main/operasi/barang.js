/*
  Bentuk 3D barang yang dibawa karakter. Titik asalnya di tengah alas, dan
  ukurannya kira-kira setengah petak.

  Beberapa barang memakai bentuk yang sama dengan warna berbeda, supaya pemain
  bisa mengenali bahwa itu barang yang sama pada tahap yang berbeda.
*/
const KAYU = '#c98d4f', KARDUS = '#d3a063', BAJA = '#b9c4cf', GELAP = '#3a4356', KERTAS = '#f7f3e8';

const piring = (k) => { k.tabung(0, 0, 0, 0.5, 0.05, '#f4f1ea', { tirus: 1.12, kilap: 0.4 }); };
const kain = (k, warna, lapis = 3) => { for(let i = 0; i < lapis; i++) k.kotak(0, i * 0.075, 0, 0.44 - i * 0.02, 0.08, 0.34, warna, { r: 0.035, ry: i % 2 ? 0.06 : -0.04 }); };
const papan = (k, warna, o = {}) => {
  for(let i = 0; i < 3; i++) k.kotak(0, i * 0.075, (i - 1) * 0.03, 0.72, 0.06, 0.24, i === 1 ? o.warna2 || warna : warna, { r: 0.015, kilap: o.kilap });
  if(o.lubang) for(const x of [-0.24, 0, 0.24]) k.tabung(x, 0.205, 0.03, 0.07, 0.012, '#5b3a1c');
};
const kotakPaket = (k, warna, o = {}) => {
  k.kotak(0, 0, 0, 0.5, 0.38, 0.42, warna, { r: 0.025, kilap: o.kilap });
  k.kotak(0, 0.372, 0, 0.09, 0.016, 0.424, '#ecd9a6', { r: 0.005 });
  if(o.label) k.kotak(0.12, 0.38, 0.08, 0.18, 0.014, 0.13, '#ffffff', { r: 0.004 });
};
const buku = (k, cek) => {
  k.kotak(0, 0, 0, 0.42, 0.1, 0.32, '#d9534a', { r: 0.02 }); k.kotak(0.02, 0.1, 0, 0.4, 0.09, 0.3, '#3d8fc4', { r: 0.02, ry: 0.12 }); k.kotak(-0.01, 0.19, 0, 0.38, 0.08, 0.28, '#f0b93d', { r: 0.02, ry: -0.08 });
  if(cek) k.tabung(0, 0.27, 0, 0.18, 0.03, '#3fae6a');
};
const keranjang = (k, isi) => {
  k.kotak(0, 0, 0, 0.5, 0.24, 0.38, '#e8eef2', { r: 0.04, tirus: 1.08 });
  for(const [x, z, w] of [[-0.12, 0.02, 0], [0.1, -0.05, 1], [0.03, 0.09, 2]]) k.bola(x, 0.26, z, 0.26, 0.18, 0.22, isi[w % isi.length]);
};
const pcb = (k, isi) => {
  k.kotak(0, 0, 0, 0.42, 0.045, 0.32, '#2f9a5f', { r: 0.012, kilap: 0.3 });
  k.kotak(-0.17, 0.045, 0.1, 0.05, 0.02, 0.08, '#e7c24d', { r: 0.004 });
  if(isi > 0){ k.kotak(0, 0.04, 0, 0.14, 0.05, 0.14, GELAP, { r: 0.012 }); k.kotak(0.14, 0.04, -0.08, 0.08, 0.04, 0.06, GELAP, { r: 0.01 }); }
  if(isi > 1){ for(const x of [-0.14, -0.05, 0.05]) k.tabung(x, 0.045, -0.11, 0.05, 0.07, BAJA); k.kotak(0.12, 0.045, 0.08, 0.1, 0.03, 0.1, '#e7c24d', { r: 0.01 }); }
};
const ponsel = (k, nyala, cek) => {
  k.kotak(0, 0, 0, 0.27, 0.06, 0.48, '#2b3550', { r: 0.028, kilap: 0.6 });
  k.kotak(0, 0.055, 0, 0.225, 0.012, 0.42, nyala ? '#57c2ef' : '#141b2c', { r: 0.005, pijar: nyala ? 0.55 : 0, kilap: 0.8 });
  if(nyala) for(const [x, z, w] of [[-0.05, -0.1, '#f0b93d'], [0.05, -0.1, '#ff7a6b'], [-0.05, 0.02, '#ffffff'], [0.05, 0.02, '#6fd08c']]) k.kotak(x, 0.064, z, 0.06, 0.01, 0.06, w, { r: 0.004, pijar: 0.4 });
  if(cek) k.tabung(0.09, 0.05, 0.17, 0.12, 0.04, '#3fae6a');
};
const kaos = (k, warna, gambar) => {
  k.kotak(0, 0, 0, 0.34, 0.09, 0.42, warna, { r: 0.035 });
  for(const s of [-1, 1]) k.kotak(s * 0.22, 0.005, -0.12, 0.16, 0.075, 0.15, warna, { r: 0.03, ry: s * 0.5 });
  k.kotak(0, 0.085, -0.2, 0.12, 0.014, 0.05, '#22314d', { r: 0.005 });
  if(gambar){ k.tabung(0, 0.085, 0, 0.19, 0.016, '#f0b93d'); k.bola(-0.035, 0.105, -0.01, 0.05, 0.02, 0.05, '#16294a'); k.bola(0.035, 0.105, -0.01, 0.05, 0.02, 0.05, '#16294a'); }
};
const mesinMobil = (k, cek) => {
  k.kotak(0, 0, 0, 0.44, 0.26, 0.34, '#7d8a99', { r: 0.04, kilap: 0.5 });
  for(const x of [-0.13, 0, 0.13]) k.tabung(x, 0.25, 0, 0.1, 0.1, '#d9534a', { r: 0.02 });
  k.tabung(0.25, 0.08, 0, 0.18, 0.06, GELAP, { rz: Math.PI / 2 });
  if(cek) k.tabung(0, 0.33, 0.12, 0.15, 0.03, '#3fae6a');
};
const mobilKecil = (k, warna, o = {}) => {
  k.kotak(0, 0.07, 0, 0.66, 0.15, 0.32, warna, { r: 0.06, kilap: o.kilap || 0 });
  k.kotak(-0.02, 0.2, 0, 0.36, 0.15, 0.27, o.rangka ? warna : '#a9d6ea', { r: 0.05, tirus: 0.8, kilap: o.kilap || 0 });
  if(!o.rangka) k.kotak(-0.02, 0.33, 0, 0.28, 0.03, 0.23, warna, { r: 0.014, kilap: o.kilap || 0 });
  if(o.kilap) k.kotak(0.15, 0.225, 0.02, 0.12, 0.01, 0.16, '#ffffff', { r: 0.004, pijar: 0.4 });
};
const satelit = (k, cek) => {
  k.kotak(0, 0.06, 0, 0.24, 0.3, 0.24, '#f0c04a', { r: 0.03, kilap: 0.7 });
  for(const s of [-1, 1]){ k.kotak(s * 0.27, 0.12, 0, 0.26, 0.17, 0.03, '#2f6fb3', { r: 0.008, kilap: 0.5 }); k.kotak(s * 0.27, 0.195, 0.017, 0.26, 0.012, 0.008, '#ffffff', { r: 0.002 }); }
  k.tabung(0, 0.36, 0, 0.2, 0.06, '#f4f1ea', { tirus: 1.5 }); k.tabung(0, 0.4, 0, 0.03, 0.12, BAJA);
  if(cek) k.tabung(0, 0.17, 0.12, 0.13, 0.03, '#3fae6a', { rx: Math.PI / 2 });
};

export const BARANG = {
  sayur: (k) => { piring(k); for(const [x, z, w] of [[-0.1, 0.03, '#7cc34a'], [0.08, 0.08, '#8ed05a'], [0.03, -0.1, '#6ab13d']]) k.bola(x, 0.1, z, 0.22, 0.12, 0.2, w); for(const [x, z] of [[-0.03, 0.1], [0.12, -0.03]]) k.tabung(x, 0.13, z, 0.13, 0.035, '#e8503f', { rz: 0.2 }); },
  daging: (k) => { piring(k); k.tabung(0, 0.05, 0, 0.34, 0.11, '#7a4325', { r: 0.04 }); for(const x of [-0.08, 0, 0.08]) k.kotak(x, 0.155, 0, 0.025, 0.012, 0.26, '#4a2714', { r: 0.004 }); },
  roti: (k) => { piring(k); k.bola(-0.03, 0.14, 0, 0.34, 0.24, 0.34, '#e6a84e'); k.tabung(0.06, 0.05, 0.02, 0.32, 0.07, '#f0c883', { r: 0.03 }); },
  burger: (k) => {
    piring(k); k.tabung(0, 0.05, 0, 0.36, 0.08, '#e6a84e', { r: 0.03 }); k.tabung(0, 0.13, 0, 0.4, 0.035, '#7cc34a'); k.tabung(0, 0.165, 0, 0.36, 0.07, '#7a4325', { r: 0.03 });
    k.kotak(0, 0.235, 0, 0.33, 0.025, 0.33, '#f6c945', { r: 0.008, ry: 0.5 }); k.bola(0, 0.27, 0, 0.38, 0.26, 0.38, '#e6a84e');
    for(const [x, z] of [[0, 0], [0.09, 0.06], [-0.08, 0.07], [0.02, -0.1]]) k.bola(x, 0.385 - Math.hypot(x, z) * 0.35, z, 0.035, 0.025, 0.05, '#fdf3de');
  },
  adonan: (k) => { k.tabung(0, 0, 0, 0.36, 0.2, '#dfe6ec', { tirus: 1.25, kilap: 0.5 }); k.bola(0, 0.2, 0, 0.38, 0.2, 0.38, '#f3dfb3'); },
  selai: (k) => { k.tabung(0, 0, 0, 0.3, 0.3, '#c92f4e', { r: 0.05, kilap: 0.8 }); k.tabung(0, 0.29, 0, 0.32, 0.07, '#f7f3e8', { r: 0.02 }); },
  loyang: (k) => { k.kotak(0, 0, 0, 0.56, 0.06, 0.38, '#7f8b99', { r: 0.025, kilap: 0.5 }); for(const x of [-0.16, 0, 0.16]) k.bola(x, 0.1, 0, 0.15, 0.13, 0.28, '#f3dfb3'); },
  rotiTawar: (k) => { k.kotak(0, 0, 0, 0.56, 0.06, 0.38, '#7f8b99', { r: 0.025, kilap: 0.5 }); for(const x of [-0.16, 0, 0.16]) k.bola(x, 0.12, 0, 0.17, 0.2, 0.3, '#d08a3c'); },
  krim: (k) => { k.tabung(0, 0, 0, 0.36, 0.18, '#8fc7e0', { tirus: 1.25 }); k.bola(0, 0.2, 0, 0.36, 0.16, 0.36, '#fffaf0'); k.bola(0, 0.29, 0, 0.2, 0.14, 0.2, '#fffaf0'); k.bola(0, 0.37, 0, 0.09, 0.1, 0.09, '#fffaf0'); },
  kue: (k) => { piring(k); k.tabung(0, 0.05, 0, 0.36, 0.17, '#d08a3c', { r: 0.03 }); k.tabung(0, 0.2, 0, 0.39, 0.08, '#fffaf0', { r: 0.04 }); for(let i = 0; i < 5; i++) k.bola(Math.cos(i * 1.257) * 0.12, 0.3, Math.sin(i * 1.257) * 0.12, 0.09, 0.09, 0.09, '#d9304f', { kilap: 0.6 }); },
  keranjang: (k) => keranjang(k, ['#7f8fb8', '#b98a63', '#8a9a76']),
  cucian: (k) => keranjang(k, ['#ffffff', '#f1f6fa', '#ffffff']),
  cucianBiru: (k) => keranjang(k, ['#5aa7dc', '#ffffff', '#7fbde8']),
  kering: (k) => keranjang(k, ['#5aa7dc', '#ffffff', '#f0b93d']),
  lipatan: (k) => { kain(k, '#5aa7dc', 2); k.kotak(0, 0.15, 0, 0.4, 0.08, 0.32, '#ffffff', { r: 0.035 }); k.kotak(0, 0.225, 0.12, 0.13, 0.014, 0.06, '#f0b93d', { r: 0.004 }); },
  desain: (k) => { k.kotak(0, 0, 0, 0.4, 0.05, 0.3, '#2b3550', { r: 0.02 }); k.kotak(0, 0.048, 0, 0.34, 0.012, 0.24, '#57c2ef', { r: 0.004, pijar: 0.4 }); k.tabung(0, 0.055, 0, 0.13, 0.012, '#f0b93d', { pijar: 0.3 }); },
  potongan: (k) => kain(k, '#e4577a', 3),
  film: (k) => { k.kotak(0, 0, 0, 0.44, 0.03, 0.36, '#26304a', { r: 0.008, kilap: 0.7 }); k.tabung(0, 0.028, 0, 0.22, 0.012, '#f7f3e8'); },
  kaos: (k) => kaos(k, '#e4577a'),
  kaosSablon: (k) => kaos(k, '#e4577a', true),
  kaosJadi: (k) => { kain(k, '#e4577a', 2); k.tabung(0, 0.15, 0, 0.17, 0.016, '#f0b93d'); },
  screen: (k) => { k.kotak(0, 0, 0, 0.5, 0.06, 0.42, KAYU, { r: 0.015 }); k.kotak(0, 0.045, 0, 0.38, 0.02, 0.3, '#cfe7a8', { r: 0.004 }); k.tabung(0, 0.06, 0, 0.18, 0.012, '#26304a'); },
  tinta: (k) => { k.tabung(0, 0, 0, 0.32, 0.28, BAJA, { r: 0.02, kilap: 0.6 }); k.tabung(0, 0.26, 0, 0.28, 0.035, '#f0b93d', { kilap: 0.8 }); k.tabung(0.05, 0.2, 0.02, 0.05, 0.3, KAYU, { rz: -0.25 }); },
  kertas: (k) => { for(let i = 0; i < 3; i++) k.kotak(i * 0.01, i * 0.02, 0, 0.32, 0.022, 0.42, KERTAS, { r: 0.004, ry: i * 0.05 }); for(const z of [-0.12, -0.04, 0.04, 0.12]) k.kotak(0.01, 0.062, z, 0.22, 0.008, 0.022, '#7f93ab', { r: 0.002, ry: 0.1 }); },
  label: (k) => { k.tabung(0, 0.17, 0, 0.34, 0.2, KERTAS, { rx: Math.PI / 2 }); k.tabung(0, 0.17, 0, 0.12, 0.21, '#d3a063', { rx: Math.PI / 2 }); k.kotak(0.12, 0, 0.02, 0.24, 0.015, 0.2, '#ffffff', { r: 0.004 }); },
  buku: (k) => buku(k), bukuCek: (k) => buku(k, true),
  krat: (k) => { k.kotak(0, 0, 0, 0.5, 0.38, 0.42, KAYU, { r: 0.02 }); for(const y of [0.03, 0.16, 0.29]) k.kotak(0, y, 0, 0.53, 0.06, 0.45, '#a86f38', { r: 0.012 }); },
  kardus: (k) => { for(let i = 0; i < 4; i++) k.kotak(0, i * 0.045, 0, 0.52, 0.042, 0.42, i % 2 ? '#c58f52' : KARDUS, { r: 0.008, ry: (i % 2 - 0.5) * 0.06 }); },
  paket: (k) => kotakPaket(k, KARDUS), paketWrap: (k) => kotakPaket(k, '#b9d9e8', { kilap: 1 }), paketLabel: (k) => kotakPaket(k, '#b9d9e8', { kilap: 1, label: true }),
  papan: (k) => papan(k, KAYU, { warna2: '#b67a3e' }), papanBor: (k) => papan(k, KAYU, { warna2: '#b67a3e', lubang: true }), papanHalus: (k) => papan(k, '#e2b27a', { lubang: true }),
  papanCat: (k) => papan(k, '#2f9a8f', { kilap: 0.9 }), papanKering: (k) => papan(k, '#2f9a8f', { kilap: 0.3, lubang: true }),
  busa: (k) => { k.kotak(0, 0, 0, 0.44, 0.17, 0.4, '#fbe08a', { r: 0.04 }); k.kotak(0.02, 0.17, 0, 0.42, 0.05, 0.36, '#d95f43', { r: 0.02, ry: 0.1 }); },
  jok: (k) => { k.kotak(0, 0, 0, 0.46, 0.17, 0.42, '#d95f43', { r: 0.07 }); k.bola(0, 0.17, 0, 0.06, 0.04, 0.06, '#f7f3e8'); },
  kursi: (k) => {
    for(const x of [-0.16, 0.16]) for(const z of [-0.15, 0.15]) k.kotak(x, 0, z, 0.05, 0.24, 0.05, '#2f9a8f', { r: 0.012 });
    k.kotak(0, 0.23, 0, 0.42, 0.1, 0.4, '#d95f43', { r: 0.04 }); k.kotak(0, 0.3, -0.18, 0.4, 0.3, 0.06, '#2f9a8f', { r: 0.02 }); k.kotak(0, 0.36, -0.14, 0.32, 0.2, 0.05, '#d95f43', { r: 0.02 });
  },
  ban: (k) => { k.tabung(0, 0.02, 0, 0.46, 0.2, '#262c3a', { r: 0.07 }); k.tabung(0, 0.2, 0, 0.25, 0.035, '#e4e9ee', { kilap: 0.8 }); k.tabung(0, 0.23, 0, 0.08, 0.02, '#d9534a'); k.cincin(0, 0.215, 0, 0.36, 0.022, '#f0b93d'); },
  jeriken: (k) => { k.kotak(0, 0, 0, 0.36, 0.36, 0.24, '#d9453c', { r: 0.05, kilap: 0.4 }); k.kotak(-0.03, 0.36, 0, 0.2, 0.06, 0.06, '#a5322d', { r: 0.02 }); k.tabung(0.13, 0.35, 0, 0.08, 0.1, '#f0b93d'); k.kotak(0, 0.12, 0.122, 0.2, 0.12, 0.01, '#ffffff', { r: 0.004 }); },
  gun: (k) => { k.kotak(0, 0.18, 0, 0.36, 0.17, 0.16, '#f0b93d', { r: 0.04 }); k.kotak(-0.09, 0, 0, 0.11, 0.22, 0.12, GELAP, { r: 0.03, rz: 0.15 }); k.tabung(0.24, 0.265, 0, 0.09, 0.16, BAJA, { rz: Math.PI / 2, kilap: 0.8 }); },
  sayap: (k) => { k.kotak(0, 0.06, 0, 0.72, 0.05, 0.22, '#d9453c', { r: 0.02, kilap: 0.6 }); k.kotak(0, 0.13, -0.06, 0.62, 0.035, 0.12, '#ffffff', { r: 0.012 }); for(const s of [-1, 1]) k.kotak(s * 0.35, 0.02, -0.01, 0.035, 0.2, 0.28, GELAP, { r: 0.012 }); },
  data: (k) => { k.kotak(0, 0, 0, 0.36, 0.05, 0.28, '#2b3550', { r: 0.02 }); k.kotak(0, 0.048, 0, 0.3, 0.012, 0.22, '#142036', { r: 0.004 }); for(const [x, h] of [[-0.09, 0.07], [-0.03, 0.12], [0.03, 0.09], [0.09, 0.16]]) k.kotak(x, 0.056, 0.08 - h / 2, 0.04, 0.012, h, '#6fd08c', { r: 0.002, pijar: 0.6 }); },
  pcb: (k) => pcb(k, 0), pcbChip: (k) => pcb(k, 1), pcbJadi: (k) => pcb(k, 2),
  kaca: (k) => { for(let i = 0; i < 3; i++) k.kotak(i * 0.02 - 0.02, i * 0.035, 0, 0.27, 0.03, 0.46, '#bfe6f5', { r: 0.012, kilap: 1, ry: i * 0.05 }); },
  layar: (k) => { k.kotak(0, 0, 0, 0.29, 0.045, 0.48, '#141b2c', { r: 0.015, kilap: 1 }); k.kotak(0, 0.042, 0, 0.24, 0.01, 0.42, '#3d8fc4', { r: 0.004, pijar: 0.35 }); },
  casing: (k) => { k.kotak(0, 0, 0, 0.31, 0.07, 0.5, '#f0b93d', { r: 0.03, kilap: 0.4 }); k.kotak(-0.07, 0.068, -0.15, 0.1, 0.014, 0.12, '#2b3550', { r: 0.01 }); },
  baterai: (k) => { k.kotak(0, 0, 0, 0.25, 0.09, 0.42, '#3fae6a', { r: 0.02 }); k.kotak(0, 0, 0.22, 0.12, 0.07, 0.04, '#e7c24d', { r: 0.01 }); k.kotak(0, 0.086, 0, 0.06, 0.012, 0.18, '#ffffff', { r: 0.004 }); k.kotak(0, 0.086, 0, 0.18, 0.012, 0.06, '#ffffff', { r: 0.004 }); },
  ponsel: (k) => ponsel(k, false), ponselNyala: (k) => ponsel(k, true), ponselLolos: (k) => ponsel(k, true, true),
  panel: (k) => { for(let i = 0; i < 3; i++) k.kotak(0, i * 0.06, i * 0.02, 0.62, 0.05, 0.36, i % 2 ? '#93a0ae' : BAJA, { r: 0.02, kilap: 0.7, ry: i * 0.06 }); },
  mesin: (k) => mesinMobil(k), mesinUji: (k) => mesinMobil(k, true),
  jokMobil: (k) => { k.kotak(0, 0, 0.02, 0.38, 0.14, 0.38, '#7a4a33', { r: 0.05 }); k.kotak(0, 0.1, -0.15, 0.36, 0.34, 0.12, '#7a4a33', { r: 0.05, rx: -0.15 }); k.kotak(0, 0.43, -0.2, 0.18, 0.1, 0.09, '#5b3422', { r: 0.03 }); },
  rangka: (k) => mobilKecil(k, '#9aa7b5', { rangka: true }), bodi: (k) => mobilKecil(k, '#e4573f'), bodiKilap: (k) => mobilKecil(k, '#e4573f', { kilap: 1 }),
  kunciMobil: (k) => { k.tabung(-0.1, 0.03, 0, 0.24, 0.07, GELAP, { r: 0.03 }); k.kotak(0.12, 0.04, 0, 0.26, 0.04, 0.06, BAJA, { r: 0.01, kilap: 0.8 }); k.kotak(0.2, 0.04, 0.05, 0.05, 0.04, 0.07, BAJA, { r: 0.008 }); k.tabung(-0.1, 0.09, 0, 0.1, 0.02, '#f0b93d'); },
  segmen: (k) => { k.tabung(0, 0, 0, 0.42, 0.5, '#f4f1ea', { r: 0.02, kilap: 0.4 }); k.tabung(0, 0.06, 0, 0.435, 0.07, '#d9453c', { r: 0.01 }); k.tabung(0, 0.38, 0, 0.435, 0.05, GELAP, { r: 0.01 }); },
  nosel: (k) => { k.tabung(0, 0, 0, 0.46, 0.34, '#8f6a4d', { tirus: 0.5, kilap: 0.7 }); k.tabung(0, 0.33, 0, 0.24, 0.09, BAJA, { kilap: 0.7 }); },
  satelit: (k) => satelit(k), satelitUji: (k) => satelit(k, true),
  tabung: (k) => { k.tabung(0, 0, 0, 0.32, 0.46, '#8fd0ea', { r: 0.1, kilap: 0.8 }); k.tabung(0, 0.16, 0, 0.335, 0.08, '#ffffff', { r: 0.01 }); k.tabung(0, 0.45, 0, 0.1, 0.09, BAJA); },
  pendorong: (k) => { k.tabung(0, 0, 0, 0.44, 0.26, '#8f6a4d', { tirus: 0.55, kilap: 0.7 }); k.tabung(0, 0.25, 0, 0.36, 0.16, BAJA, { r: 0.03, kilap: 0.8 }); for(let i = 0; i < 4; i++) k.tabung(Math.cos(i * 1.57) * 0.18, 0.18, Math.sin(i * 1.57) * 0.18, 0.05, 0.2, '#d9453c'); },
};

export const adaBarang = (nama) => !!BARANG[nama];
export function gambarBarang(k, nama, x, y, z, o){ k.di(x, y, z, o, () => BARANG[nama](k)); }
