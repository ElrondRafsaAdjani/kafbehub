/*
  Dunia 3D: ruangan tiap stage, kamera, efek, dan karakter.

  Berkas ini hanya menggambar. Selama fase layout sumbernya adalah posisi alat
  yang sedang disusun, dan selama permainan sumbernya adalah Simulasi.
*/
import { Kanvas3D, Kuas } from './gl.js';
import { ALAT, tempatBarang, PERKAKAS } from './alat.js';
import { gambarBarang } from './barang.js';
import { gambarTokoh } from './tokoh.js';
import { tapak, JARAK_AMAN, ARAH, sisiDepan, petakSisi } from './tata.js';

/* ============================================================
   1. Ruangan
   ============================================================ */

const SIANG = { arah: [0.42, 1, 0.5], surya: [0.98, 0.9, 0.76], langit: [0.62, 0.68, 0.8], tanah: [0.44, 0.4, 0.42] };
const HANGAT = { arah: [0.5, 1, 0.42], surya: [1.04, 0.86, 0.66], langit: [0.64, 0.64, 0.74], tanah: [0.5, 0.4, 0.38] };
const PABRIK = { arah: [0.36, 1, 0.45], surya: [0.92, 0.9, 0.84], langit: [0.62, 0.7, 0.8], tanah: [0.42, 0.42, 0.46] };
const SENJA = { arah: [0.5, 0.95, 0.5], surya: [0.98, 0.76, 0.62], langit: [0.5, 0.54, 0.84], tanah: [0.36, 0.34, 0.52] };

const pohon = (k, x, z, s = 1) => k.di(x, 0, z, { s }, () => { k.tabung(0, 0, 0, 0.24, 0.6, '#8f5b2c', { r: 0.03 }); k.bola(0, 1.05, 0, 1.1, 1.0, 1.1, '#5fae5c'); k.bola(0.28, 0.85, 0.2, 0.7, 0.6, 0.7, '#74c06b'); k.bola(-0.3, 1.25, 0.05, 0.6, 0.6, 0.6, '#74c06b'); });
const semak = (k, x, z, s = 1) => k.di(x, 0, z, { s }, () => { k.bola(0, 0.2, 0, 0.8, 0.6, 0.7, '#5fae5c'); k.bola(0.32, 0.16, 0.1, 0.5, 0.42, 0.5, '#74c06b'); });
const peti = (k, x, z, w = '#c98d4f', s = 1) => k.di(x, 0, z, { s, ry: (x * 7 + z * 3) % 1 * 0.5 }, () => { k.kotak(0, 0, 0, 0.8, 0.7, 0.8, w, { r: 0.03 }); for(const y of [0.05, 0.52]) k.kotak(0, y, 0, 0.85, 0.12, 0.85, '#a86f38', { r: 0.02 }); });
const kerucut = (k, x, z) => { k.kotak(x, 0, z, 0.4, 0.05, 0.4, '#ee7f36', { r: 0.02 }); k.tabung(x, 0.04, z, 0.3, 0.5, '#ee7f36', { tirus: 0.2 }); k.tabung(x, 0.2, z, 0.235, 0.1, '#ffffff', { tirus: 0.78 }); };
const drum = (k, x, z, w) => { k.tabung(x, 0, z, 0.6, 0.8, w, { r: 0.05, kilap: 0.4 }); for(const y of [0.24, 0.52]) k.cincin(x, y, z, 0.61, 0.05, w); };
const ban = (k, x, z, n = 3) => { for(let i = 0; i < n; i++){ k.tabung(x + i % 2 * 0.03, i * 0.22, z, 0.68, 0.22, i % 2 ? '#dd4b3e' : '#262c3a', { r: 0.08 }); } k.tabung(x, n * 0.22 - 0.02, z, 0.34, 0.03, '#1a2030'); };

const jendela = (k, x, y, z, w, h) => { k.kotak(x, y, z, w, h, 0.08, '#ffffff', { r: 0.03 }); k.kotak(x, y + 0.07, z + 0.03, w - 0.14, h - 0.14, 0.04, '#a9dcf0', { r: 0.02, pijar: 0.22, kilap: 1 }); k.kotak(x, y + 0.05, z + 0.05, 0.05, h - 0.1, 0.03, '#ffffff', { r: 0.01 }); k.kotak(x, y + h / 2 - 0.03, z + 0.05, w - 0.1, 0.05, 0.03, '#ffffff', { r: 0.01 }); };
const jam = (k, x, y, z) => { k.tabung(x, y, z, 0.5, 0.07, '#22314d', { rx: Math.PI / 2 }); k.tabung(x, y, z + 0.03, 0.42, 0.06, '#ffffff', { rx: Math.PI / 2 }); k.kotak(x, y, z + 0.09, 0.035, 0.16, 0.02, '#22314d', { r: 0.008 }); k.kotak(x + 0.05, y - 0.01, z + 0.09, 0.12, 0.035, 0.02, '#dd4b3e', { r: 0.008 }); };

/*
  Tiap ruangan digambar pada koordinat yang searah kamera: x ke kanan layar,
  z menuju pemain. L adalah setengah lebar dan D setengah kedalaman lantai.
*/
const RUANG = {
  dapur: { cahaya: SIANG, latar: '#8fc98a', lantai: ['#f4e3c4', '#e9cf9f'], tepi: '#b5673f', dinding: '#fbf1dc', strip: '#ee7f36',
    P: { badan: '#e9804a', atas: '#fdf3de', panel: '#f4a06d', kaki: '#6d3b24' },
    hias(k, L, D){
      jendela(k, -L * 0.45, 0.62, -D - 0.02, 1.7, 0.9); k.kotak(L * 0.3, 1.2, -D + 0.04, 1.9, 0.08, 0.26, '#a86f38', { r: 0.02 });
      for(const [i, w] of ['#dd4b3e', '#f2bb3d', '#43b36e', '#3f8fcb'].entries()) k.tabung(L * 0.3 - 0.66 + i * 0.44, 1.28, -D + 0.04, 0.2, 0.26, w, { r: 0.04 });
      for(let i = 0; i < 4; i++) k.di(L * 0.3 - 0.6 + i * 0.4, 0.92, -D + 0.02, { rx: Math.PI / 2 }, () => k.tabung(0, 0, 0, 0.26 + i % 2 * 0.06, 0.05, '#4a5670', { r: 0.02 })); jam(k, 0.05, 1.35, -D);
      for(const [x, z, s] of [[-L - 1.7, -D + 0.6, 1.2], [L + 1.9, -D + 1.2, 1.3], [-L - 2.2, D - 0.4, 1], [L + 2.1, D - 0.8, 1.1], [-L - 4.2, 0.4, 1.4], [L + 4.4, 0, 1.4]]) pohon(k, x, z, s); for(const x of [-L * 0.7, 0, L * 0.7]) semak(k, x, D + 1.35, 1);
    } },
  roti: { cahaya: HANGAT, latar: '#f0b7a0', lantai: ['#fff1e2', '#f6d9c3'], tepi: '#a5603b', dinding: '#fde3dc', strip: '#e4577a',
    P: { badan: '#c97b52', atas: '#fdeccf', panel: '#e09a70', kaki: '#6d3b24' },
    hias(k, L, D){
      for(let i = 0; i < 2; i++) jendela(k, -L * 0.55 + i * 2.1, 0.66, -D - 0.02, 1.5, 0.85); const n = Math.floor(L * 2 / 0.4);
      for(let i = 0; i < n; i++) k.kotak(-L + 0.2 + i * (L * 2 - 0.4) / (n - 1), 1.62, -D + 0.2, 0.41, 0.1, 0.62, i % 2 ? '#ffffff' : '#e4577a', { r: 0.03, rx: 0.32 });
      k.kotak(L * 0.52, 0.95, -D + 0.05, 1.8, 0.07, 0.3, '#a86f38', { r: 0.02 }); for(let i = 0; i < 4; i++) k.bola(L * 0.52 - 0.6 + i * 0.4, 1.12, -D + 0.05, 0.36, 0.22, 0.24, i % 2 ? '#d08a3c' : '#e6a84e');
      for(const [x, z, w] of [[-L - 1.4, D - 0.3, '#e4577a'], [L + 1.5, D - 0.3, '#e4577a'], [-L - 1.5, -D + 0.8, '#f2bb3d'], [L + 1.6, -D + 0.8, '#f2bb3d']]){ k.tabung(x, 0, z, 0.7, 0.45, '#b5673f', { tirus: 1.2 }); semak(k, x, z, 0.001); k.bola(x, 0.72, z, 0.9, 0.66, 0.9, '#5fae5c'); for(let i = 0; i < 5; i++) k.bola(x + Math.cos(i * 1.26) * 0.3, 0.9, z + Math.sin(i * 1.26) * 0.3, 0.17, 0.17, 0.17, w); }
    } },
  laundry: { cahaya: SIANG, latar: '#86c5e0', lantai: ['#e6f3f9', '#cbe4ef'], tepi: '#3f7f9f', dinding: '#eefaff', strip: '#4fa3c7',
    P: { badan: '#5fb4d6', atas: '#f6fbfd', panel: '#8fd0ea', kaki: '#2f5f7a' },
    hias(k, L, D){
      k.di(0, 1.5, -D + 0.16, { rz: Math.PI / 2 }, () => k.tabung(0, -L, 0, 0.12, L * 2, '#93a1b0', { r: 0.02 })); for(let i = 0; i < 5; i++) k.tabung(-L + 0.5 + i, 0.7, -D + 0.14, 0.09, 0.86, '#93a1b0', { r: 0.02 }); for(let i = 0; i < 5; i++) k.bola(-L + 0.5 + i, 0.95, -D + 0.24, 0.17, 0.17, 0.08, '#dd4b3e');
      jendela(k, L * 0.55, 0.6, -D - 0.02, 1.9, 0.85); for(let i = 0; i < 9; i++) k.bola(-L - 1.2 - (i * 7 % 5) * 0.6, 0.35 + (i * 3 % 4) * 0.5, -D + i * 0.7, 0.3 + (i % 3) * 0.2, 0.3 + (i % 3) * 0.2, 0.3 + (i % 3) * 0.2, '#ffffff', { alfa: 0.55, kilap: 1 });
      k.tabung(L + 1.3, 0, -D + 0.6, 0.1, 1.7, '#ffffff'); k.tabung(L + 1.3, 0, D - 0.6, 0.1, 1.7, '#ffffff'); k.kotak(L + 1.3, 1.55, 0, 0.03, 0.03, D * 2 - 1.2, '#ffffff', { r: 0.01 }); for(const [i, w] of ['#5aa7dc', '#f0b93d', '#ffffff', '#e4577a'].entries()) k.kotak(L + 1.3, 0.85, -D + 1.3 + i * 1.05, 0.06, 0.7, 0.66, w, { r: 0.03 });
    } },
  sablon: { cahaya: HANGAT, latar: '#7d6bb0', lantai: ['#f2e6d2', '#e2d0b4'], tepi: '#4c3f7c', dinding: '#efe4fb', strip: '#8a6fc0',
    P: { badan: '#8a6fc0', atas: '#fdf6e6', panel: '#a58ed4', kaki: '#3d3163' },
    hias(k, L, D){
      for(const [i, w] of ['#e4577a', '#f0b93d', '#43b36e', '#3f8fcb', '#ee7f36'].entries()){ const x = -L * 0.7 + i * L * 0.35; k.kotak(x, 0.72, -D + 0.05, 0.62, 0.72, 0.06, w, { r: 0.03 }); for(const s of [-1, 1]) k.kotak(x + s * 0.36, 1.08, -D + 0.05, 0.26, 0.28, 0.06, w, { r: 0.03, rz: s * 0.5 }); k.tabung(x, 1.02, -D + 0.09, 0.3, 0.03, '#ffffff', { rx: Math.PI / 2 }); }
      for(const [x, z, w] of [[-L - 1.2, -D + 0.5, '#e4577a'], [-L - 1.2, 0.2, '#f0b93d'], [L + 1.3, -D + 0.5, '#3f8fcb'], [L + 1.3, 0.4, '#43b36e'], [-L - 1.4, D - 0.4, '#ee7f36']]) drum(k, x, z, w); peti(k, L + 1.4, D - 0.5);
    } },
  gudang: { cahaya: PABRIK, latar: '#7f8ea3', lantai: ['#d3dae2', '#c2cbd6'], tepi: '#4a5670', dinding: '#aebccb', strip: '#ee7f36', garis: '#f2bb3d',
    P: { badan: '#4f7fae', atas: '#e8edf2', panel: '#6f9bc6', kaki: '#2f3950' },
    hias(k, L, D){
      for(let i = 0; i < Math.floor(L * 2 / 0.3); i++) k.kotak(-L + 0.15 + i * 0.3, 0.1, -D + 0.03, 0.05, 1.45, 0.04, '#97a7b8', { r: 0.01 });
      for(const x of [-L * 0.45, L * 0.35]){ k.kotak(x, 0, -D + 0.05, 1.9, 1.35, 0.08, '#4a5670', { r: 0.03 }); for(let i = 0; i < 5; i++) k.kotak(x, 0.08 + i * 0.24, -D + 0.1, 1.72, 0.2, 0.05, '#e3e9ef', { r: 0.02 }); k.kotak(x, 1.4, -D + 0.08, 0.6, 0.24, 0.05, '#f2bb3d', { r: 0.03 }); }
      for(const [x, z, s] of [[-L - 1.2, -D + 0.6, 1], [-L - 1.3, -D + 1.7, 1.1], [-L - 2.2, -D + 1.0, 1.2], [L + 1.4, -D + 0.7, 1.1], [L + 2.4, -D + 1.6, 1.3], [-L - 1.4, D - 0.3, 1]]) peti(k, x, z, s > 1.05 ? '#d3a063' : '#c98d4f', s); kerucut(k, L + 1.2, D - 2.2); kerucut(k, -L - 1.1, 0.5);
    } },
  mebel: { cahaya: HANGAT, latar: '#8aa66f', lantai: ['#dcb686', '#cfa573'], papan: true, tepi: '#7a4a2a', dinding: '#e8cfa8', strip: '#2f9a8f',
    P: { badan: '#3c7d74', atas: '#f3e2c4', panel: '#4f978d', kaki: '#24504a' },
    hias(k, L, D){
      k.kotak(-L * 0.35, 0.7, -D + 0.04, 2.6, 0.8, 0.07, '#a86f38', { r: 0.03 }); for(const [i, w] of ['#dd4b3e', '#93a1b0', '#f2bb3d', '#93a1b0', '#3f8fcb', '#93a1b0'].entries()){ const x = -L * 0.35 - 1.05 + i * 0.42; k.kotak(x, 0.82, -D + 0.1, 0.06, 0.34, 0.05, '#7a4a2a', { r: 0.02 }); k.kotak(x, 1.14, -D + 0.1, 0.2, 0.18, 0.07, w, { r: 0.03 }); }
      jendela(k, L * 0.55, 0.62, -D - 0.02, 1.8, 0.85); for(const [x, z] of [[-L - 1.5, -D + 1], [L + 1.7, -D + 1]]) for(let i = 0; i < 6; i++) k.di(x + (i % 3 - 1) * 0.34 + Math.floor(i / 3) * 0.17, 0.17 + Math.floor(i / 3) * 0.3, z, { rx: Math.PI / 2 }, () => { k.tabung(0, -0.9, 0, 0.34, 1.8, '#a86f38', { r: 0.03 }); k.tabung(0, 0.89, 0, 0.26, 0.03, '#e2b27a'); });
      pohon(k, -L - 3, D - 1.2, 1.3); pohon(k, L + 3.2, D - 1.5, 1.4); pohon(k, -L - 4, -D, 1.5); pohon(k, L + 4, -D, 1.5);
    } },
  pitstop: { cahaya: SIANG, latar: '#6aa65a', lantai: ['#6d7789', '#667083'], tepi: '#e7edf2', dinding: null, strip: '#dd4b3e', garis: '#ffffff',
    P: { badan: '#dd4b3e', atas: '#f1f4f7', panel: '#ee7568', kaki: '#5f1f1a' },
    hias(k, L, D){
      k.kotak(0, -0.1, -D - 2.3, 60, 0.12, 2.9, '#525c6e', { r: 0.01 }); for(let i = 0; i < 40; i++) k.kotak(-15 + i * 0.75, 0.0, -D - 0.72, 0.75, 0.08, 0.36, i % 2 ? '#ffffff' : '#dd4b3e', { r: 0.02 }); for(let i = 0; i < 16; i++) k.kotak(-15 + i * 2, 0.02, -D - 2.3, 0.9, 0.012, 0.09, '#ffffff', { r: 0.003 });
      for(const [i, w] of ['#1f3a63', '#f0b93d', '#1f3a63', '#f0b93d', '#1f3a63'].entries()){ const w2 = L * 2 / 5; k.kotak(-L + w2 / 2 + i * w2, 0.05, -D - 0.28, w2 - 0.06, 0.55, 0.16, w, { r: 0.04 }); k.bola(-L + w2 / 2 + i * w2, 0.34, -D - 0.19, 0.22, 0.26, 0.03, i % 2 ? '#1f3a63' : '#f0b93d'); }
      for(const [x, z] of [[-L - 1.1, -D + 0.7], [-L - 1.1, 0.4], [L + 1.2, -D + 0.7], [L + 1.2, 0.8], [L + 1.2, D - 0.6], [-L - 1.1, D - 0.6]]) ban(k, x, z, 3); for(let r = 0; r < 3; r++) for(let i = 0; i < 16; i++){ if(!i) k.kotak(0, r * 0.35, -D - 4.6 - r * 0.6, 24, 0.35, 0.6, '#b9c4cf', { r: 0.02 }); k.bola(-9.4 + i * 1.25, r * 0.35 + 0.6, -D - 4.5 - r * 0.6, 0.36, 0.5, 0.36, ['#dd4b3e', '#f0b93d', '#3f8fcb', '#43b36e', '#ffffff'][(i * 3 + r) % 5]); }
    } },
  ponsel: { cahaya: PABRIK, latar: '#5fb5b5', lantai: ['#f0f7f8', '#dcebee'], tepi: '#3f8f94', dinding: '#e4f4f6', strip: '#3fa7a0',
    P: { badan: '#5cc0b8', atas: '#ffffff', panel: '#84d6cf', kaki: '#2b6f70' },
    hias(k, L, D){
      for(let i = 0; i < 4; i++) k.kotak(-L + (i + 0.5) * L / 2, 0.45, -D + 0.02, L / 2 - 0.16, 0.95, 0.06, '#a9dcf0', { r: 0.03, pijar: 0.25, kilap: 1 }); for(let i = 0; i < 3; i++) k.kotak(-L * 0.6 + i * L * 0.6, 1.6, -D + 0.3, 1.5, 0.07, 0.16, '#ffffff', { r: 0.03, pijar: 1 });
      for(const [x, z] of [[-L - 1.3, -D + 0.8], [L + 1.4, -D + 0.8]]){ k.kotak(x, 0, z, 1.1, 1.5, 1.1, '#e6eef2', { r: 0.06 }); for(let i = 0; i < 5; i++) k.kotak(x, 0.2 + i * 0.24, z + 0.55, 0.8, 0.1, 0.03, i % 2 ? '#43b36e' : '#3f8fcb', { r: 0.02, pijar: 0.5 }); } for(const [x, z] of [[-L - 1.3, D - 1], [L + 1.4, D - 1], [-L - 1.3, 0.3], [L + 1.4, 0.3]]){ k.tabung(x, 0, z, 0.6, 0.42, '#ffffff', { tirus: 1.15 }); k.bola(x, 0.72, z, 0.8, 0.7, 0.8, '#5fae5c'); }
    } },
  mobil: { cahaya: PABRIK, latar: '#5d6b82', lantai: ['#a9b4c2', '#9ca8b7'], tepi: '#2f3950', dinding: '#8696aa', strip: '#f2bb3d', garis: '#f2bb3d',
    P: { badan: '#c8553c', atas: '#e8edf2', panel: '#de7a62', kaki: '#2f3950' },
    hias(k, L, D){
      for(let i = 0; i < 3; i++){ const x = -L * 0.62 + i * L * 0.62; k.tabung(x, 1.05, -D + 0.02, 0.86, 0.1, '#4a5670', { rx: Math.PI / 2 }); k.tabung(x, 1.05, -D + 0.08, 0.72, 0.05, '#2f3950', { rx: Math.PI / 2 }); for(let j = 0; j < 4; j++) k.di(x, 1.05, -D + 0.13, { rz: j * Math.PI / 2 + 0.4 }, () => k.kotak(0.17, -0.05, 0, 0.28, 0.12, 0.03, '#b9c4cf', { r: 0.02 })); }
      k.di(0, 1.68, -D + 0.24, { rz: Math.PI / 2 }, () => k.tabung(0, -L, 0, 0.2, L * 2, '#ee7f36', { r: 0.03 })); for(const [x, z, w] of [[-L - 1.2, -D + 0.6, '#3f8fcb'], [-L - 1.2, -D + 1.6, '#dd4b3e'], [L + 1.3, -D + 0.6, '#f2bb3d'], [L + 1.3, -D + 1.6, '#43b36e']]) drum(k, x, z, w); ban(k, -L - 1.3, D - 0.6, 4); ban(k, -L - 1.4, D - 1.7, 3); kerucut(k, L + 1.3, D - 0.5); peti(k, L + 1.5, 0.6, '#93a1b0', 1.1); peti(k, -L - 1.6, 0, '#93a1b0', 1.1);
    } },
  roket: { cahaya: SENJA, latar: '#3a3f7a', lantai: ['#8f97b8', '#8189ac'], tepi: '#2b2f5e', dinding: null, strip: '#ee7f36', garis: '#f2bb3d',
    P: { badan: '#5b6aa8', atas: '#e8edf8', panel: '#7c8bc6', kaki: '#2b2f5e' },
    hias(k, L, D){
      k.bola(L * 0.75, 1.6, -D - 5.5, 1.9, 1.9, 1.9, '#fff3cf', { pijar: 0.8 }); for(let i = 0; i < 34; i++) k.bola(-14 + (i * 37 % 29), 0.1, -D - 1.6 - (i * 13 % 11) * 0.55, 0.09, 0.09, 0.09, '#ffffff', { pijar: 1.6 });
      for(let i = 0; i < 6; i++){ const x = -L + 0.6 + i * (L * 2 - 1.2) / 5; k.kotak(x, 0, -D - 0.25, 0.12, 0.6, 0.12, '#ee7f36', { r: 0.02 }); } for(const y of [0.28, 0.52]) k.kotak(0, y, -D - 0.25, L * 2 - 1.1, 0.07, 0.07, '#f4f1ea', { r: 0.02 });
      for(const s of [-1, 1]){ k.kotak(s * (L + 1.3), 0, -D + 0.6, 0.2, 2.1, 0.2, '#93a1b0', { r: 0.03 }); k.kotak(s * (L + 1.2), 2.0, -D + 0.75, 0.8, 0.36, 0.2, '#fff3cf', { r: 0.05, pijar: 1.3, ry: -s * 0.6 }); } for(const [x, z] of [[-L - 1.6, D - 1.4], [L + 1.7, D - 1.2]]){ k.tabung(x, 0, z, 0.24, 0.5, '#93a1b0'); k.di(x, 0.75, z, { rx: -0.7, ry: 0.5 }, () => { k.bola(0, 0, 0, 1.2, 0.34, 1.2, '#f4f1ea'); k.tabung(0, 0.1, 0, 0.06, 0.45, '#dd4b3e'); }); } drum(k, -L - 1.3, 0.2, '#ee7f36'); drum(k, L + 1.4, 0.3, '#3f8fcb');
    } },
};

/* Efek yang keluar dari alat yang sedang bekerja. */
const EFEK = { kompor: 'asap', panci: 'uap', oven: 'uap', setrika: 'uap', heatPress: 'uap', kering: 'uap', pemanggang: 'uap', gergaji: 'serbuk', amplas: 'serbuk', las: 'percik', solder: 'percik', cat: 'catHijau', bilikCatBesar: 'catMerah', tangki: 'uap', bak: 'busa', cuci: 'busa', ujiMesin: 'asap', talenan: 'sayur', mobilDepan: 'percik', bor: 'serbuk' };

/* Tinggi badan alat yang cukup besar untuk menutupi karakter di belakangnya. */
const TINGGI_BADAN = { press: 1.75, rakRobot: 1.8, rak: 1.35, wrap: 1.4, tangki: 1.4, cat: 1.5, bilikCatBesar: 1.55, casing: 1.4, printer3d: 1.3, pompa: 1.35, komputer: 1.35, bor: 1.5, landasan: 2.3, oven: 1.3, tinta: 1.45, lampuKering: 1.25, pemanasBan: 1.2, jok: 1.25, ujiMesin: 1.2, mejaPoles: 1.2, kering: 1.2, laser: 1.2, solder: 1.2, loket: 1.7, heatPress: 1.3 };

/* ============================================================
   2. Dunia
   ============================================================ */

export class Dunia {
  constructor(kanvas){
    this.g = new Kanvas3D(kanvas);
    this.t = 0; this.partikel = []; this.sisi = { kiri: 0, kanan: 0, atas: 0, bawah: 0 };
    this.kam = null; this.kamKini = null; this.susun = null; this.sim = null; this.pegas = new Map(); this.pudar = new Map(); this.kilat = new Map(); this.arahKini = new Map();
    this.tokoh = { langkah: 0, gepeng: 0, vGepeng: 0, senang: 0 };
    this.lama = 16; this.hitungLama = 0; this.akhir = 0; this.goyang = 0;
  }

  muat(stage){
    this.stage = stage; this.ruang = RUANG[stage.tempat];
    this.partikel = []; this.pegas.clear(); this.pudar.clear(); this.kilat.clear(); this.arahKini.clear(); this.akhir = 0; this.sim = null; this.susun = null; this.kamKini = null;
    Object.assign(this.tokoh, { langkah: 0, gepeng: 0, vGepeng: 0, senang: 0 });
    this.tegak = null;
  }

  // Layar tegak memutar kamera seperempat lingkaran, jadi lantai yang lebar
  // tetap memenuhi layar smartphone.
  periksaArah(){
    const w = this.g.kanvas.clientWidth - this.sisi.kiri - this.sisi.kanan, h = this.g.kanvas.clientHeight - this.sisi.atas - this.sisi.bawah;
    const tegak = h > w * 1.02;
    if(tegak === this.tegak) return;
    this.tegak = tegak; this.putar = tegak ? -Math.PI / 2 : 0;
    this.kamKini = null;
    this.bangun();
  }

  bangun(){
    const k = this.g.tetap, { kisi: [lebar, dalam], rintang, zona, mulai } = this.stage, R = this.ruang;
    k.kosongkan();
    const cx = lebar / 2, cz = dalam / 2, L = (this.tegak ? dalam : lebar) / 2, D = (this.tegak ? lebar : dalam) / 2;
    k.kotak(cx, -0.42, cz, 90, 0.2, 90, R.latar, { r: 0.01 });
    k.kotak(cx, -0.3, cz, lebar + 0.7, 0.27, dalam + 0.7, R.tepi, { r: 0.08 });
    for(let x = 0; x < lebar; x++) for(let z = 0; z < dalam; z++){
      const w = R.lantai[(x + z) % 2];
      if(R.papan){ for(let i = 0; i < 3; i++) k.kotak(x + 0.5, -0.1, z + 1 / 6 + i / 3, 0.985, 0.1, 0.318, R.lantai[(x + i + z) % 2], { r: 0.015 }); }
      else k.kotak(x + 0.5, -0.1, z + 0.5, 0.97, 0.1, 0.97, w, { r: 0.03 });
    }
    for(const [nama, petak] of Object.entries(zona)) for(const [x, z] of petak) this.gambarZona(k, nama, x, z, 0);
    for(const [x, z] of rintang){ k.kotak(x + 0.5, 0, z + 0.5, 0.86, 0.14, 0.86, R.tepi, { r: 0.04 }); k.kotak(x + 0.5, 0.1, z + 0.5, 0.6, 0.95, 0.6, R.dinding || '#c6cfda', { r: 0.06 }); k.kotak(x + 0.5, 0.42, z + 0.5, 0.63, 0.16, 0.63, R.strip, { r: 0.03 }); k.kotak(x + 0.5, 1.0, z + 0.5, 0.72, 0.12, 0.72, R.tepi, { r: 0.04 }); }
    k.tabung(mulai[0] + 0.5, -0.005, mulai[1] + 0.5, 0.86, 0.02, '#1f3a63', { r: 0.008 }); k.tabung(mulai[0] + 0.5, 0.008, mulai[1] + 0.5, 0.7, 0.012, '#f0b93d', { r: 0.004 });

    k.di(cx, 0, cz, { ry: this.putar }, () => {
      if(R.dinding){
        k.kotak(0, -0.2, -D - 0.14, L * 2 + 0.7, 2.05, 0.24, R.dinding, { r: 0.05 }); k.kotak(0, 0.0, -D - 0.0, L * 2 + 0.3, 0.36, 0.07, R.strip, { r: 0.02 }); k.kotak(0, 1.8, -D - 0.14, L * 2 + 0.86, 0.13, 0.36, R.tepi, { r: 0.04 });
        for(const s of [-1, 1]){ k.kotak(s * (L + 0.24), -0.2, 0, 0.2, 0.62, D * 2 + 0.5, R.dinding, { r: 0.05 }); k.kotak(s * (L + 0.24), 0.4, 0, 0.28, 0.09, D * 2 + 0.62, R.tepi, { r: 0.03 }); }
      }
      if(R.garis){ for(const s of [-1, 1]) k.kotak(s * (L - 0.05), 0.001, 0, 0.07, 0.012, D * 2 - 0.1, R.garis, { r: 0.003 }); k.kotak(0, 0.001, D - 0.05, L * 2 - 0.1, 0.012, 0.07, R.garis, { r: 0.003 }); }
      R.hias(k, L, D);
    });
    this.g.simpanTetap();
  }

  gambarZona(k, nama, x, z, pijar){
    const air = nama === 'air', w = air ? '#4aa8e0' : '#f2bb3d';
    k.kotak(x + 0.5, 0.0, z + 0.5, 0.9, 0.014, 0.9, w, { r: 0.004, pijar });
    k.kotak(x + 0.5, 0.004, z + 0.5, 0.76, 0.014, 0.76, air ? '#8fd0f2' : '#fbdc86', { r: 0.004, pijar });
    k.di(x + 0.5, 0.02, z + 0.5, { ry: this.putar }, () => {
      if(air){ k.bola(0, 0, 0.08, 0.3, 0.03, 0.3, '#1f6fa8', { pijar }); k.di(0, 0.002, 0.02, { rx: -Math.PI / 2 }, () => k.kotak(0, 0, 0, 0.22, 0.27, 0.012, '#1f6fa8', { r: 0.004, tirus: 0.05, pijar })); }
      else for(const [x, z, r, arah] of [[-0.045, 0.03, -0.42, -1], [0.045, -0.03, -0.42, 1]]) k.di(x, 0.002, z, { ry: r }, () => k.di(0, 0, 0, { rx: arah * Math.PI / 2 }, () => k.kotak(0, 0, 0, 0.17, 0.27, 0.012, '#8a5c06', { r: 0.003, tirus: 0.04, pijar })));
    });
  }

  /* ---------- Kamera ---------- */

  // Mencari jarak terdekat yang masih memuat seluruh lantai di dalam bagian
  // layar yang tidak tertutup panel.
  hitungKam(){
    const { kisi: [lebar, dalam] } = this.stage, W = this.g.kanvas.clientWidth || 1, H = this.g.kanvas.clientHeight || 1, s = this.sisi;
    const aw = Math.max(120, W - s.kiri - s.kanan), ah = Math.max(120, H - s.atas - s.bawah), sx = aw / W, sy = ah / H, gx = (s.kiri - s.kanan) / W, gy = (s.bawah - s.atas) / H;
    const titik = [], tinggi = this.sim ? 2.1 : this.ruang.dinding ? 1.5 : 1.2, jauh = this.tegak ? [[lebar, 0], [lebar, dalam]] : [[0, 0], [lebar, 0]];
    for(const x of [-0.25, lebar + 0.25]) for(const z of [-0.25, dalam + 0.25]) titik.push([x, 0, z]);
    for(const [x, z] of jauh) titik.push([x, tinggi, z]);
    const kam = { pusat: [lebar / 2, 0, dalam / 2], jarak: 20, tunduk: 1.02, putar: this.putar, fov: 0.46, geser: [0, 0] };
    let a = 5, b = 90, batas;
    for(let i = 0; i < 26; i++){
      kam.jarak = (a + b) / 2;
      const p = this.g.hitungKamera(kam, W / H), n = titik.map(t => this.g.keNdc(p, ...t));
      batas = [Math.min(...n.map(v => v[0])), Math.max(...n.map(v => v[0])), Math.min(...n.map(v => v[1])), Math.max(...n.map(v => v[1]))];
      if(batas[1] - batas[0] <= 2 * sx * 0.97 && batas[3] - batas[2] <= 2 * sy * 0.95) b = kam.jarak; else a = kam.jarak;
    }
    kam.geser = [gx - (batas[0] + batas[1]) / 2, gy - (batas[2] + batas[3]) / 2];
    return kam;
  }
  // Dipanggil saat panel berubah ukuran atau layar diputar.
  aturSisi(sisi, langsung){ this.sisi = { ...this.sisi, ...sisi }; if(langsung) this.kamKini = null; }

  /* ---------- Efek ---------- */

  tabur(jenis, x, y, z, n = 1){
    for(let i = 0; i < n && this.partikel.length < 220; i++){
      const a = Math.random() * Math.PI * 2, r = Math.random(), p = { x, y, z, vx: 0, vy: 0, vz: 0, umur: 0, lama: 0.5, besar: 0.2, warna: '#ffffff', pijar: 0, berat: 0, alfa: 1, tumbuh: 0 };
      if(jenis === 'debu') Object.assign(p, { vx: Math.cos(a) * 0.5, vz: Math.sin(a) * 0.5, vy: 0.5 + r * 0.4, lama: 0.36 + r * 0.16, besar: 0.17 + r * 0.12, warna: '#f7f3ea' });
      else if(jenis === 'uap') Object.assign(p, { x: x + Math.cos(a) * 0.14, z: z + Math.sin(a) * 0.14, vx: 0.08, vy: 0.75 + r * 0.3, lama: 0.9, besar: 0.13 + r * 0.12, alfa: 0.62, tumbuh: 1 });
      else if(jenis === 'asap') Object.assign(p, { x: x + Math.cos(a) * 0.12, z: z + Math.sin(a) * 0.12, vx: 0.1, vy: 0.85 + r * 0.3, lama: 1, besar: 0.15 + r * 0.12, warna: '#d6d3cf', alfa: 0.6, tumbuh: 1 });
      else if(jenis === 'serbuk') Object.assign(p, { vx: Math.cos(a) * 1.5, vz: Math.sin(a) * 1.5, vy: 1.4 + r, lama: 0.55, besar: 0.06 + r * 0.05, warna: r > 0.5 ? '#e2b27a' : '#c98d4f', berat: 6 });
      else if(jenis === 'sayur') Object.assign(p, { vx: Math.cos(a) * 1.2, vz: Math.sin(a) * 1.2, vy: 1.6 + r, lama: 0.5, besar: 0.06 + r * 0.04, warna: r > 0.4 ? '#7cc34a' : '#e8503f', berat: 7 });
      else if(jenis === 'percik') Object.assign(p, { vx: Math.cos(a) * 2.4, vz: Math.sin(a) * 2.4, vy: 1.6 + r * 1.6, lama: 0.36, besar: 0.05, warna: '#ffd27a', pijar: 2.4, berat: 8 });
      else if(jenis === 'busa') Object.assign(p, { x: x + Math.cos(a) * 0.3, z: z + Math.sin(a) * 0.3, vy: 0.5 + r * 0.4, lama: 0.9, besar: 0.09 + r * 0.09, alfa: 0.7 });
      else if(jenis === 'catHijau' || jenis === 'catMerah') Object.assign(p, { x: x + Math.cos(a) * 0.3, z: z + 0.35, vx: Math.cos(a) * 0.3, vz: 0.3 + r * 0.3, vy: 0.2, lama: 0.7, besar: 0.13 + r * 0.1, warna: jenis === 'catHijau' ? '#7fd4c8' : '#f3a090', alfa: 0.6, tumbuh: 1 });
      else if(jenis === 'kilau') Object.assign(p, { vx: Math.cos(a) * 1.7, vz: Math.sin(a) * 1.7, vy: 1.9 + r, lama: 0.55, besar: 0.09, warna: '#ffd95e', pijar: 1.2, berat: 5 });
      else if(jenis === 'pita') Object.assign(p, { x: x + (r - 0.5) * 6, z: z + (Math.random() - 0.5) * 4, y: y + r * 2, vx: Math.cos(a), vz: Math.sin(a), vy: 0.6, lama: 2.6 + r, besar: 0.13, warna: ['#dd4b3e', '#f0b93d', '#43b36e', '#3f8fcb', '#e4577a'][i % 5], berat: 1.6, pipih: true });
      else if(jenis === 'roket') Object.assign(p, { vx: Math.cos(a) * 3, vz: Math.sin(a) * 3, vy: 0.4 + r * 0.7, lama: 1.2 + r * 0.7, besar: 0.5 + r * 0.5, warna: '#efeaf0', tumbuh: 0.6 });
      this.partikel.push(p);
    }
  }
  gambarPartikel(k, dt){
    this.partikel = this.partikel.filter(p => (p.umur += dt) < p.lama);
    for(const p of this.partikel){
      p.vy -= p.berat * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if(p.berat && p.y < 0.03){ p.y = 0.03; p.vx *= 0.7; p.vz *= 0.7; p.vy = 0; }
      const f = p.umur / p.lama, b = p.besar * (p.tumbuh ? (0.6 + f * p.tumbuh) * (1 - f * f) : Math.sin(Math.min(1, f * 1.6 + 0.35) * Math.PI));
      if(b <= 0.004) continue;
      if(p.pipih) k.kotak(p.x, p.y, p.z, p.besar, 0.02, p.besar * 0.6, p.warna, { r: 0.004, rx: p.umur * 5 + p.x, rz: p.umur * 4, pijar: 0.25 });
      else k.bola(p.x, p.y, p.z, b, b, b, p.warna, { pijar: p.pijar || 0.12, alfa: p.alfa });
    }
  }
  // Alat yang barangnya baru jadi bergetar dan menyala selama 1,1 detik.
  kilatkan(id){ this.kilat.set(id, 1.1); }
  sentak(id, kuat = 1){ this.pegas.set(id, { v: 0, x: kuat }); }
  sentakTokoh(kuat = 1){ this.tokoh.vGepeng = 9 * kuat; }

  /* ---------- Alat ---------- */

  // Arah depan alat mengikuti lantai, jadi tidak berubah walaupun layar diputar.
  putaranAlat(a, putar){ return a.tetap ? 0 : -putar * Math.PI / 2; }

  /*
    Penanda sisi depan di lantai: papan kecil dengan anak panah ke arah alat.
    Hijau berarti karakter bisa berdiri di sana, merah berarti tertutup.
      kuat   true untuk alat yang sedang dipilih atau diseret
      buntu  true kalau tidak ada satu pun sisi depannya yang bisa didatangi
  */
  penandaDepan(k, a, letak, { kuat = false, buntu = false, warna = null, alfa = 0.6 } = {}){
    const kotak = tapak(a, letak), [lebar, dalam] = this.stage.kisi, denyut = Math.sin(this.t * 7);
    for(const s of sisiDepan(a, letak)){
      const [dx, dz] = ARAH[s];
      for(const [px, pz] of petakSisi(kotak, s)){
        const luar = px < 0 || pz < 0 || px >= lebar || pz >= dalam, w = warna || (buntu ? '#dd4b3e' : '#2f9e62'), maju = (kuat || buntu ? 0.05 * denyut : 0) + (luar ? 0.1 : 0);
        const x = px + 0.5 - dx * (0.24 + maju), z = pz + 0.5 - dz * (0.24 + maju), al = kuat || buntu ? 0.95 : alfa;
        k.di(x, 0.022, z, { ry: Math.atan2(dx, dz) }, () => {
          k.kotak(0, 0, 0, 0.62, 0.02, 0.36, w, { r: 0.008, alfa: al, pijar: kuat || buntu ? 0.3 + denyut * 0.15 : 0.05 });
          if(buntu) for(const r of [0.75, -0.75]) k.kotak(0, 0.018, 0, 0.3, 0.016, 0.07, '#ffffff', { r: 0.004, ry: r, pijar: 0.4 });
          else k.di(0, 0.03, 0.1, { rx: -Math.PI / 2 }, () => k.kotak(0, 0, 0, 0.3, 0.2, 0.014, '#ffffff', { r: 0.003, tirus: 0.04, alfa: Math.min(1, al + 0.2), pijar: 0.35 }));
        });
      }
    }
  }
  // Putaran alat dibuat halus supaya arah depannya mudah diikuti mata.
  putarHalus(a, putar){
    const tuju = this.putaranAlat(a, putar), kini = this.arahKini.get(a.id) ?? tuju, beda = Math.atan2(Math.sin(tuju - kini), Math.cos(tuju - kini)), baru = kini + beda * 0.24;
    this.arahKini.set(a.id, Math.abs(beda) < 0.004 ? tuju : baru);
    return baru;
  }

  gambarAlat(k, a, kotak, putar, keadaan, o = {}){
    const p = this.pegas.get(a.id), g = p ? p.x : 0, x = kotak.x + kotak.w / 2, z = kotak.z + kotak.d / 2, jalan = keadaan.jalan || keadaan.kerja;
    const napas = jalan ? Math.sin(this.t * 13) * 0.012 : 0;
    k.pijar = o.pijar || 0; k.pudar = o.pudar ?? 1; k.warnaPaksa = o.warna || null;
    k.di(x, o.angkat || 0, z, { ry: o.ry ?? this.putaranAlat(a, putar), rz: o.miring || 0, sx: 1 + g * 0.1 - napas, sy: 1 - g * 0.16 + napas * 1.4, sz: 1 + g * 0.1 - napas }, () => ALAT[a.model](k, { t: this.t, P: this.ruang.P, maju: 0, jalan: false, kerja: false, akhir: 0, usai: () => false, ada: () => false, ...keadaan }));
    k.pijar = 0; k.pudar = 1; k.warnaPaksa = null;
  }

  /* ---------- Fase layout ---------- */

  /*
    susun: { layout, seret: { id, letak, sah, x, z } | null, pilih: id | null,
             aliran: daftar perpindahan barang | null,
             masalah: Map alat yang depannya tertutup, beserta alasannya }
  */
  gambarSusun(k){
    const S = this.susun, st = this.stage;
    for(const a of st.alat){
      if(!a.tetap && !S.layout[a.id] || S.seret && S.seret.id === a.id) continue;
      const kotak = tapak(a, S.layout[a.id]), pilih = S.pilih === a.id;
      if(pilih) k.kotak(kotak.x + kotak.w / 2, 0.005, kotak.z + kotak.d / 2, kotak.w + 0.1, 0.02, kotak.d + 0.1, '#f0b93d', { r: 0.006, pijar: 0.5 + Math.sin(this.t * 6) * 0.25 });
      const putar = (a.tetap || S.layout[a.id])[2] || 0, buntu = !!S.masalah?.has(a.id);
      if(buntu) k.kotak(kotak.x + kotak.w / 2, 0.004, kotak.z + kotak.d / 2, kotak.w + 0.18, 0.018, kotak.d + 0.18, '#dd4b3e', { r: 0.006, pijar: 0.45 + Math.sin(this.t * 7) * 0.3 });
      this.penandaDepan(k, a, S.layout[a.id], { kuat: pilih, buntu });
      this.gambarAlat(k, a, kotak, putar, {}, { ry: this.putarHalus(a, putar), pijar: pilih ? 0.08 : 0 });
    }
    if(S.seret){
      const a = st.alat.find(b => b.id === S.seret.id), kotak = tapak(a, S.seret.letak), w = S.seret.sah ? '#43b36e' : '#dd4b3e';
      if(a.butuh) for(const [x, z] of st.zona[a.butuh]) k.kotak(x + 0.5, 0.03, z + 0.5, 0.94, 0.02, 0.94, '#ffffff', { r: 0.006, pijar: 0.6, alfa: 0.35 + Math.sin(this.t * 6) * 0.2 });
      for(const b of st.alat){
        if(!((a.jauhi || []).includes(b.id) || (b.jauhi || []).includes(a.id)) || !(b.tetap || S.layout[b.id])) continue;
        const q = tapak(b, S.layout[b.id]), x0 = Math.max(0, q.x - JARAK_AMAN), z0 = Math.max(0, q.z - JARAK_AMAN), x1 = Math.min(st.kisi[0], q.x + q.w + JARAK_AMAN), z1 = Math.min(st.kisi[1], q.z + q.d + JARAK_AMAN);
        k.kotak((x0 + x1) / 2, 0.02, (z0 + z1) / 2, x1 - x0, 0.02, z1 - z0, '#dd4b3e', { r: 0.006, pijar: 0.4, alfa: 0.4 });
      }
      k.kotak(kotak.x + kotak.w / 2, 0.04, kotak.z + kotak.d / 2, kotak.w * 0.96, 0.03, kotak.d * 0.96, w, { r: 0.01, pijar: 0.5, alfa: 0.7 });
      const halus = S.seret.halus || (S.seret.halus = { x: kotak.x, z: kotak.z });
      halus.x += (kotak.x - halus.x) * 0.35; halus.z += (kotak.z - halus.z) * 0.35;
      this.penandaDepan(k, a, S.seret.letak, { kuat: true, buntu: !!S.seret.masalah });
      this.gambarAlat(k, a, { ...kotak, x: halus.x, z: halus.z }, S.seret.letak[2] || 0, {}, { ry: this.putarHalus(a, S.seret.letak[2] || 0), angkat: 0.2 + Math.sin(this.t * 7) * 0.03, miring: (kotak.x - halus.x) * -0.18, warna: S.seret.sah ? null : '#e58077' });
    }
    if(S.aliran) for(const f of S.aliran){
      const a = tapak(st.alat.find(b => b.id === f.dari), S.layout[f.dari]), b = tapak(st.alat.find(c => c.id === f.ke), S.layout[f.ke]);
      const ax = a.x + a.w / 2, az = a.z + a.d / 2, bx = b.x + b.w / 2, bz = b.z + b.d / 2, j = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(j * 2.2)), jauh = Math.min(1, Math.max(0, (j - 2) / 5)), w = jauh > 0.66 ? '#ff7a6b' : jauh > 0.3 ? '#ffd15c' : '#6fd694', tinggi = 0.2 + j * 0.05;
      // Deretan anak panah dari alat asal ke alat tujuan. Warnanya memerah kalau jauh.
      for(let i = 0; i < n; i++){ const u = (i + this.t * 1.1 % 1) / n, naik = Math.cos(u * Math.PI) * Math.PI * tinggi / Math.max(j, 0.5); k.di(ax + (bx - ax) * u, 1.12 + Math.sin(u * Math.PI) * tinggi, az + (bz - az) * u, { ry: Math.atan2(bx - ax, bz - az) }, () => k.di(0, 0, 0, { rx: Math.PI / 2 - naik }, () => k.tabung(0, -0.13, 0, 0.21, 0.26, w, { tirus: 0.05, pijar: 0.45 }))); }
    }
    gambarTokoh(k, { x: st.mulai[0] + 0.5, z: st.mulai[1] + 0.5, arah: this.putar + 0.25, laju: 0, langkah: 0, topi: st.topi }, this.t);
  }

  /* ---------- Fase permainan ---------- */

  keadaan(sim, a){
    let maju = 0, jalan = false, kerja = false;
    for(const b of sim.akt.values()) if(b.alat === a.id && (b.status === 'jalan' || b.status === 'jeda')){
      maju = b.maju / b.detik; kerja = b.cara === 'tangan' && b.status === 'jalan'; jalan = b.cara === 'mesin';
    }
    return { maju, jalan, kerja, akhir: this.akhir, usai: (id) => sim.akt.get(id)?.status === 'selesai', ada: (id) => sim.barang.some(t => t.asal === id && t.ke === a.id && t.status === 'tiba') };
  }

  // Alat yang menutupi karakter dibuat tembus pandang selama karakter ada di
  // belakangnya, supaya pemain tidak kehilangan jejak.
  tembus(a, p, dt){
    const s = Math.sin(this.putar), c = Math.cos(this.putar), k = a.kotak, dx = k.x + k.w / 2 - p.x, dz = k.z + k.d / 2 - p.z;
    const depan = dx * s + dz * c - (Math.abs(s) > 0.5 ? k.w : k.d) / 2, samping = Math.abs(dx * c - dz * s) - (Math.abs(s) > 0.5 ? k.d : k.w) / 2, tinggi = a.model === 'landasan' && this.sim.akt.get('E').status !== 'selesai' ? 0 : TINGGI_BADAN[a.model] || 0;
    const tuju = tinggi && depan > -0.1 && depan < tinggi * 0.62 && samping < 0.3 ? 0.38 : 1, kini = this.pudar.get(a.id) ?? 1, baru = kini + (tuju - kini) * Math.min(1, dt * 12);
    this.pudar.set(a.id, baru);
    return baru > 0.985 ? 1 : baru;
  }

  gambarMain(k, dt){
    const sim = this.sim, p = sim.pemain, T = this.tokoh, pilihan = sim.tamat ? {} : sim.pilihan(), tuju = p.pegang ? p.pegang.ke : null;
    if(sim.tamat) this.akhir += dt;
    for(const a of sim.alat.values()){
      const S = this.keadaan(sim, a), sorot = pilihan.alat && pilihan.alat.id === a.id && (pilihan.ambil || pilihan.kerja);
      const kilat = Math.max(0, (this.kilat.get(a.id) || 0) - dt), getar = Math.min(1, kilat * 1.6);
      if(kilat) this.kilat.set(a.id, kilat); else this.kilat.delete(a.id);
      this.gambarAlat(k, a, { ...a.kotak, x: a.kotak.x + Math.sin(this.t * 62) * 0.055 * getar, z: a.kotak.z + Math.cos(this.t * 51) * 0.03 * getar }, a.putar, S, { pudar: this.tembus(a, p, dt), miring: Math.sin(this.t * 58) * 0.045 * getar, pijar: (sorot ? 0.16 + Math.sin(this.t * 8) * 0.05 : 0) + getar * (0.28 + Math.sin(this.t * 26) * 0.24) });
      // Penanda depan tetap samar selama bermain, dan menyala kalau alat ini dituju
      // atau sedang didekati dari sisi yang salah.
      const dituju = tuju === a.id || pilihan.putari?.id === a.id;
      if(!sim.tamat) this.penandaDepan(k, a, [a.kotak.x, a.kotak.z, a.putar], { kuat: dituju, warna: dituju ? '#e0a21c' : '#22314d', alfa: 0.24 });
      const x = a.kotak.x + a.kotak.w / 2, z = a.kotak.z + a.kotak.d / 2, L = tempatBarang(a.model), putar = this.putaranAlat(a, a.putar), taruh = (i, n) => { const g = (i - (n - 1) / 2) * 0.42; return [x + Math.cos(putar) * g + Math.sin(putar) * L.z, z - Math.sin(putar) * g + Math.cos(putar) * L.z]; };
      // Barang yang sudah sampai tetapi belum dipakai, lalu barang jadi yang menunggu diambil.
      const tunggu = sim.barang.filter(t => t.ke === a.id && t.status === 'tiba' && t.untuk.some(id => ['kunci', 'antar', 'antre', 'siap'].includes(sim.akt.get(id).status))), jadi = sim.barang.filter(t => t.dari === a.id && t.status === 'siap');
      const semua = [...tunggu, ...jadi];
      semua.forEach((t, i) => { const [bx, bz] = taruh(i, semua.length), siap = jadi.includes(t); gambarBarang(k, t.barang.model, bx, L.y + (siap ? 0.05 + Math.abs(Math.sin(this.t * 4 + i)) * 0.09 : 0), bz, { ry: this.putar + (siap ? Math.sin(this.t * 2) * 0.25 : 0), s: semua.length > 2 ? 0.66 : 0.82 }); });
      if(tuju === a.id){ const y = L.y + 0.85 + Math.sin(this.t * 7) * 0.12; k.di(x, y, z, { rx: Math.PI, ry: this.t * 2.5 }, () => { k.tabung(0, 0, 0, 0.4, 0.34, '#f0b93d', { tirus: 0.06, pijar: 0.55 }); k.tabung(0, -0.26, 0, 0.17, 0.28, '#f0b93d', { pijar: 0.55 }); }); k.cincin(x, 0.03, z, Math.max(a.kotak.w, a.kotak.d) + 0.45 + Math.sin(this.t * 7) * 0.08, 0.05, '#f0b93d', { pijar: 0.8 }); }
      if((S.jalan || S.kerja) && EFEK[a.model] && Math.random() < dt * (EFEK[a.model] === 'percik' ? 26 : EFEK[a.model] === 'uap' || EFEK[a.model] === 'asap' ? 9 : 15)) this.tabur(EFEK[a.model], x + (Math.random() - 0.5) * (a.w - 0.5), a.model === 'mobilDepan' ? 0.35 : L.y + 0.08, z + (a.model === 'mobilDepan' ? (p.z > z ? 0.8 : -0.8) : 0));
    }

    // Fase langkah mengikuti jarak, jadi kaki tidak pernah terlihat meluncur.
    T.langkah += p.laju * dt * 3.1;
    if(p.laju < 0.4) T.langkah += (Math.round(T.langkah / Math.PI) * Math.PI - T.langkah) * Math.min(1, dt * 14);
    T.debu = (T.debu || 0) + p.laju * dt;
    if(T.debu > 0.62 && p.laju > 1.5){ T.debu = 0; this.tabur('debu', p.x - Math.sin(p.arah) * 0.24, 0.07, p.z - Math.cos(p.arah) * 0.24); }
    if(sim.tamat) T.senang += dt;
    const kerja = p.kerja ? sim.alat.get(sim.akt.get(p.kerja).alat).model : null;
    gambarTokoh(k, { x: p.x, z: p.z, arah: sim.tamat ? p.arah + (this.putar - p.arah) * Math.min(1, T.senang * 3) : p.arah, laju: p.laju, langkah: T.langkah, gepeng: T.gepeng, kerja: p.kerja, alat: kerja && (PERKAKAS[kerja] || 'umum'), barang: p.pegang && p.pegang.barang.model, topi: this.stage.topi, senang: T.senang }, this.t);

    if(sim.tamat){
      if(this.akhir - dt <= 0) this.tabur('pita', p.x, 2.4, p.z, 90);
      if(this.stage.id === 'roket' && this.akhir > 0.35 && this.akhir < 3 && Math.random() < dt * 40) this.tabur('roket', 6, 0.2, 4, 1);
      if(['mobil', 'pitstop', 'gudang'].includes(this.stage.id) && this.akhir > 0.5 && this.akhir < 2 && Math.random() < dt * 24) this.tabur('debu', this.stage.id === 'mobil' ? 7.4 : this.stage.id === 'gudang' ? 10.4 : 6.6, 0.1, this.stage.id === 'mobil' ? 5 : this.stage.id === 'gudang' ? 5 : 3, 2);
    }
  }

  /* ---------- Satu bingkai ---------- */

  gambar(dt){
    this.periksaArah();
    this.t += dt;
    for(const [id, p] of this.pegas){ p.v += (-p.x * 260 - p.v * 13) * dt; p.x += p.v * dt; if(Math.abs(p.x) + Math.abs(p.v) * 0.05 < 0.01) this.pegas.delete(id); }
    const T = this.tokoh; T.vGepeng += (-T.gepeng * 300 - T.vGepeng * 17) * dt; T.gepeng += T.vGepeng * dt;
    const k = this.g.gerak;
    k.kosongkan();
    if(this.sim) this.gambarMain(k, dt); else if(this.susun) this.gambarSusun(k);
    this.gambarPartikel(k, dt);

    const tuju = this.hitungKam();
    if(this.sim && !this.sim.tamat && this.dekat){ const p = this.sim.pemain; tuju.pusat = tuju.pusat.map((v, i) => i === 1 ? v : v + ((i ? p.z : p.x) - v) * 0.06); }
    if(!this.kamKini) this.kamKini = tuju;
    else { const f = 1 - Math.exp(-dt * 6), c = this.kamKini; c.jarak += (tuju.jarak - c.jarak) * f; c.pusat = c.pusat.map((v, i) => v + (tuju.pusat[i] - v) * f); c.geser = c.geser.map((v, i) => v + (tuju.geser[i] - v) * f); c.putar = tuju.putar; }
    const [lebar, dalam] = this.stage.kisi;
    this.kam = this.g.bingkai(this.kamKini, { ...this.ruang.cahaya, latar: this.ruang.latar, luasBayang: Math.hypot(lebar, dalam) / 2 + 1.6, pusatBayang: [lebar / 2, 0, dalam / 2] });
    this.sesuaikan(dt);
  }

  // Resolusi diturunkan sedikit demi sedikit kalau perangkatnya kewalahan.
  sesuaikan(dt){
    if(dt > 0.2) return;
    this.lama += (dt * 1000 - this.lama) * 0.05;
    if(++this.hitungLama < 90) return;
    this.hitungLama = 0;
    if(this.lama > 25 && this.g.skala > 0.55) this.g.skala = Math.max(0.55, this.g.skala - 0.15);
    else if(this.lama > 30 && this.g.bayangan) this.g.bayangan = false;
    else if(this.lama < 17.5 && this.g.skala < 1) this.g.skala = Math.min(1, this.g.skala + 0.05);
  }

  // Posisi di layar untuk gelembung dan label HTML.
  keLayar(x, y, z){ return this.kam ? this.g.keLayar(this.kam, x, y, z) : [0, 0]; }
  layarAlat(a, kotak, naik = 0){ const y = tempatBarang(a.model).y; return this.keLayar(kotak.x + kotak.w / 2, y + naik, kotak.z + kotak.d / 2); }
  keLantai(px, py, y){ return this.kam ? this.g.keLantai(this.kam, px, py, y) : null; }

  /* ---------- Ikon untuk panel ---------- */

  potretAlat(a, P = this.ruang.P){
    const s = { t: 0.4, P, maju: 0.5, jalan: false, kerja: false, akhir: 0, usai: () => false, ada: () => false }, besar = Math.max(a.w, a.d);
    return this.g.potret((k) => ALAT[a.model](k, s), { luas: 72, lebar: 1.2 + besar * 0.68, tinggi: 1.12, putar: a.d > a.w ? -0.95 : 0.5 });
  }
  potretBarang(model){ return this.g.potret((k) => gambarBarang(k, model, 0, 0, 0), { luas: 48, lebar: 0.95, tinggi: 0.34, putar: 0.5, tunduk: 0.62, rapat: true }); }
}

export { RUANG, Kuas };
