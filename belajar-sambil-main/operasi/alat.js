/*
  Bentuk 3D seluruh alat. Titik asalnya di tengah tapak alat pada lantai, dan
  sisi depannya menghadap z positif.

  Tiap fungsi menerima kuas dan keadaan alat:
    t      waktu berjalan, untuk animasi
    jalan  alat sedang bekerja
    maju   kemajuan aktivitasnya, 0 sampai 1
    P      warna meja sesuai tempatnya
    usai   fungsi, apakah sebuah aktivitas sudah selesai
    ada    fungsi, apakah hasil sebuah aktivitas sudah ditaruh di alat ini
    akhir  detik sejak stage selesai, 0 selama permainan berjalan
*/
const T = 0.74;
const GELAP = '#2f3950', BAJA = '#c3cdd7', BAJA2 = '#93a1b0', PUTIH = '#f6f4ee', MERAH = '#dd4b3e', KUNING = '#f2bb3d', HIJAU = '#43b36e', BIRU = '#3f8fcb', KAYU = '#c98d4f', KAYU2 = '#a86f38', KACA = '#a9dcf0', ORANYE = '#ee7f36';
const TAU = Math.PI * 2;

function meja(k, s, w = 1, d = 1, o = {}){
  const P = s.P;
  k.kotak(0, 0, 0, w - 0.14, 0.1, d - 0.14, P.kaki, { r: 0.02 });
  k.kotak(0, 0.07, 0, w - 0.07, 0.56, d - 0.07, o.badan || P.badan, { r: 0.07 });
  k.kotak(0, 0.6, 0, w - 0.02, T - 0.6, d - 0.02, o.atas || P.atas, { r: 0.055, kilap: 0.25 });
  if(o.polos) return;
  const n = Math.round(w);
  for(let i = 0; i < n; i++){
    const x = (i - (n - 1) / 2) * (w / n);
    k.kotak(x, 0.15, d / 2 - 0.045, 0.7, 0.36, 0.04, o.panel || P.panel, { r: 0.03 });
    k.kotak(x, 0.41, d / 2 - 0.012, 0.26, 0.045, 0.035, P.atas, { r: 0.016 });
  }
}
function mesin(k, warna, h = 0.9, w = 1, d = 1, o = {}){
  k.kotak(0, 0, 0, w - 0.14, 0.1, d - 0.14, GELAP, { r: 0.02 });
  k.kotak(0, 0.07, 0, w - 0.06, h - 0.07, d - 0.06, warna, { r: o.r ?? 0.09, kilap: 0.25 });
}
const lampu = (k, s, x, y, z) => k.bola(x, y, z, 0.09, 0.09, 0.09, s.jalan ? KUNING : HIJAU, { pijar: s.jalan ? 0.6 + Math.sin(s.t * 9) * 0.5 : 0.25 });
const roda = (k, x, y, z, o = {}) => k.di(x, y, z, { rz: Math.PI / 2 * (o.sisi || 1) }, () => { k.tabung(0, -0.09, 0, 0.36, 0.18, '#262c3a', { r: 0.06 }); k.tabung(0, 0.07, 0, 0.2, 0.035, o.warna || BAJA, { kilap: 0.7 }); });
const layar = (k, s, x, y, z, w, h, o) => k.di(x, y, z, o, () => {
  k.kotak(0, 0, 0, w, h, 0.05, GELAP, { r: 0.025 });
  k.kotak(0, 0.03, 0.022, w - 0.06, h - 0.06, 0.015, s.jalan ? '#4fb9ea' : '#28405e', { r: 0.008, pijar: s.jalan ? 0.55 : 0.12 });
  for(let i = 0; i < 3; i++) k.kotak(-w * 0.12, h * (0.68 - i * 0.2), 0.033, w * (s.jalan ? 0.3 + 0.2 * Math.abs(Math.sin(s.t * 3 + i * 1.7)) : 0.36), 0.025, 0.006, '#ffffff', { r: 0.002, pijar: s.jalan ? 0.6 : 0 });
});

/* ---------- Mobil balap dan mobil pabrik, dipakai di beberapa tempat ---------- */
const gerakPergi = (s) => s.akhir > 0.5 ? Math.pow(s.akhir - 0.5, 2) * 9 : 0;

export const ALAT = {
  /* ---------- Kedai Burger ---------- */
  talenan(k, s){
    meja(k, s);
    k.kotak(0, T, 0.02, 0.66, 0.055, 0.46, KAYU, { r: 0.03 }); k.tabung(-0.27, T + 0.045, 0.02, 0.07, 0.015, KAYU2);
    if(!s.usai('A')){ for(let i = 0; i < 4; i++) k.bola(-0.12 + i * 0.09, T + 0.1, 0.02, 0.12, 0.1, 0.13, i * 0.25 < s.maju ? '#b6e07c' : '#6ab13d'); k.tabung(0.24, T + 0.05, -0.1, 0.13, 0.1, MERAH, { r: 0.05 }); }
    k.kotak(0.36, T, -0.3, 0.1, 0.2, 0.18, KAYU2, { r: 0.02 }); k.kotak(0.36, T + 0.18, -0.3, 0.05, 0.12, 0.05, GELAP, { r: 0.02 });
  },
  kompor(k, s){
    meja(k, s, 1, 1, { badan: '#4a5670', atas: '#39445c', panel: '#28324a' });
    k.kotak(0, T - 0.01, 0, 0.8, 0.05, 0.66, '#232b3d', { r: 0.03 });
    for(let i = -3; i <= 3; i++) k.kotak(i * 0.105, T + 0.03, 0, 0.03, 0.03, 0.6, s.jalan ? '#ff9b4a' : BAJA2, { r: 0.01, pijar: s.jalan ? 0.55 + Math.sin(s.t * 7 + i) * 0.25 : 0 });
    if(!s.usai('B')){ const w = s.maju < 0.4 ? '#c96a55' : s.maju < 0.8 ? '#96522f' : '#7a4325'; k.tabung(0, T + 0.06 + (s.jalan ? Math.abs(Math.sin(s.t * 11)) * 0.012 : 0), 0, 0.42, 0.1, w, { r: 0.04 }); }
    for(const x of [-0.24, 0, 0.24]) k.tabung(x, 0.53, 0.46, 0.09, 0.05, KUNING, { rx: Math.PI / 2 });
  },
  pemanggang(k, s){
    meja(k, s);
    const g = s.jalan ? Math.sin(s.t * 40) * 0.006 : 0;
    k.kotak(g, T, 0, 0.62, 0.36, 0.42, MERAH, { r: 0.1, kilap: 0.8 });
    k.kotak(g, T + 0.32, 0, 0.5, 0.055, 0.3, BAJA, { r: 0.02, kilap: 0.8 });
    for(const z of [-0.07, 0.07]) k.kotak(g, T + 0.36, z, 0.4, 0.025, 0.07, s.jalan ? '#ff9b4a' : '#39445c', { r: 0.008, pijar: s.jalan ? 0.9 : 0 });
    if(s.jalan) for(const z of [-0.07, 0.07]) k.kotak(g, T + 0.24, z, 0.34, 0.2, 0.055, '#f0c883', { r: 0.03 });
    k.kotak(0.33 + g, T + 0.1 + (s.jalan ? 0 : 0.1), 0, 0.07, 0.07, 0.12, GELAP, { r: 0.02 });
  },
  mejaRakit(k, s){
    meja(k, s, 1, 1, { atas: PUTIH });
    k.tabung(0, T, 0.02, 0.6, 0.03, '#e7eef3', { tirus: 1.08, kilap: 0.6 });
    for(const [x, w] of [[-0.36, MERAH], [-0.24, KUNING]]){ k.tabung(x, T, -0.34, 0.1, 0.2, w, { r: 0.03 }); k.tabung(x, T + 0.19, -0.34, 0.07, 0.08, w, { tirus: 0.3 }); }
  },
  loket(k, s){
    meja(k, s, 1, 2, { polos: true, badan: '#3f8fcb', atas: PUTIH });
    k.kotak(0.32, T, 0, 0.12, 0.95, 1.9, '#2f6fa3', { r: 0.04 }); k.kotak(0.25, T + 0.12, 0, 0.04, 0.5, 1.4, '#bfe6f5', { r: 0.02, pijar: 0.15 });
    for(let i = 0; i < 6; i++) k.kotak(0.02, T + 0.86, -0.83 + i * 0.332, 0.74, 0.09, 0.335, i % 2 ? PUTIH : MERAH, { r: 0.03, rz: 0.2 });
    k.tabung(-0.2, T, 0.68, 0.2, 0.04, GELAP); k.bola(-0.2, T + 0.05, 0.68, 0.17, 0.17, 0.17, KUNING, { kilap: 0.9 });
    k.kotak(-0.12, T, 0, 0.42, 0.025, 0.7, '#e7eef3', { r: 0.01 });
  },

  /* ---------- Toko Roti ---------- */
  mixer(k, s){
    meja(k, s);
    const p = s.jalan ? s.t * 14 : 0;
    k.kotak(0, T, -0.05, 0.36, 0.07, 0.6, '#6fb7c9', { r: 0.03 }); k.kotak(0, T, -0.27, 0.22, 0.5, 0.17, '#6fb7c9', { r: 0.06, kilap: 0.5 });
    k.kotak(0, T + 0.44, 0, 0.26, 0.19, 0.62, '#6fb7c9', { r: 0.09, kilap: 0.6 }); k.tabung(0, T + 0.52, 0.315, 0.12, 0.03, PUTIH, { rx: Math.PI / 2 });
    k.tabung(0, T + 0.06, 0.1, 0.34, 0.24, BAJA, { tirus: 1.3, r: 0.02, kilap: 0.9 }); k.bola(0, T + 0.29, 0.1, 0.36, 0.09, 0.36, s.usai('A') ? '#fffaf0' : '#f3dfb3');
    k.di(0, T + 0.27, 0.1, { ry: p }, () => { k.kotak(0.05, 0, 0, 0.03, 0.2, 0.03, BAJA2); k.kotak(-0.05, 0, 0, 0.03, 0.2, 0.03, BAJA2); });
  },
  mejaAdonan(k, s){
    meja(k, s, 1, 1, { atas: '#e2b27a' });
    k.kotak(0, T, 0, 0.72, 0.03, 0.56, '#f3e6cc', { r: 0.01 });
    if(!s.usai('D')) k.bola(0.02, T + 0.08, 0.02, 0.36 + s.maju * 0.12, 0.2 - s.maju * 0.08, 0.32, '#f7e8c4');
    k.di(0, T + 0.1, -0.33, { rz: Math.PI / 2 }, () => { k.tabung(0, -0.22, 0, 0.12, 0.44, KAYU, { r: 0.04 }); k.tabung(0, -0.33, 0, 0.05, 0.66, KAYU2, { r: 0.02 }); });
  },
  oven(k, s){
    mesin(k, '#c96442', 1.08, 2, 1);
    k.kotak(0, 0.2, 0.44, 1.5, 0.56, 0.07, '#3a2a2a', { r: 0.05 });
    k.kotak(0, 0.27, 0.475, 1.3, 0.42, 0.02, s.jalan || s.usai('B') ? '#ff9a3d' : '#59464a', { r: 0.03, pijar: s.jalan ? 0.75 + Math.sin(s.t * 5) * 0.2 : s.usai('B') ? 0.35 : 0 });
    k.kotak(0, 0.8, 0.5, 1.1, 0.05, 0.06, BAJA, { r: 0.02, kilap: 0.8 });
    for(const x of [-0.74, -0.58, 0.58, 0.74]) k.tabung(x, 0.95, 0.46, 0.1, 0.05, PUTIH, { rx: Math.PI / 2 });
    for(const x of [-0.6, 0.6]) k.tabung(x, 1.06, -0.2, 0.22, 0.32, BAJA2, { r: 0.03 });
    if(s.jalan && s.usai('B')) for(const x of [-0.35, 0, 0.35]) k.bola(x, 0.4, 0.49, 0.24, 0.12 + s.maju * 0.1, 0.05, '#f0c27a');
  },
  panci(k, s){
    meja(k, s, 1, 1, { atas: '#39445c' });
    const g = s.jalan ? Math.sin(s.t * 22) * 0.012 : 0;
    k.cincin(0, T + 0.03, 0, 0.5, 0.05, s.jalan ? '#ff9b4a' : BAJA2, { pijar: s.jalan ? 0.8 : 0 });
    k.tabung(0, T + 0.05, 0, 0.56, 0.3, '#d95f43', { r: 0.05, kilap: 0.7 }); k.tabung(0, T + 0.32, 0, 0.47, 0.035, '#a51f3e', { kilap: 0.7 });
    for(const x of [-0.33, 0.33]) k.kotak(x, T + 0.24, 0, 0.13, 0.05, 0.16, GELAP, { r: 0.02 });
    if(s.jalan) for(let i = 0; i < 4; i++){ const f = (s.t * 1.4 + i * 0.27) % 1; k.bola(Math.cos(i * 2.2) * 0.14, T + 0.35, Math.sin(i * 2.2) * 0.14, 0.12 * f + 0.02, 0.08 * f, 0.12 * f + 0.02, '#d23a5c'); }
    k.tabung(0.1, T + 0.32 + g, -0.05, 0.05, 0.42, KAYU, { rz: -0.4, r: 0.02 });
  },
  mejaHias(k, s){
    meja(k, s, 1, 1, { badan: '#f0a7b5', panel: '#f7c9d2', atas: PUTIH });
    k.tabung(0, T, 0.05, 0.14, 0.1, BAJA); k.tabung(0, T + 0.09, 0.05, 0.56, 0.045, PUTIH, { kilap: 0.6, ry: s.kerja ? s.t * 2 : 0 });
    k.tabung(-0.33, T, -0.32, 0.16, 0.26, '#c92f4e', { r: 0.03 }); k.tabung(0.34, T, -0.3, 0.17, 0.2, '#6fb7c9', { tirus: 1.2 }); k.bola(0.34, T + 0.22, -0.3, 0.19, 0.12, 0.19, '#fffaf0');
  },
  etalase(k, s){
    meja(k, s, 1, 2, { polos: true, badan: '#b5673f', atas: '#e2b27a' });
    for(const [x, z, w] of [[0.18, -0.62, '#d08a3c'], [0.2, -0.25, '#e6a84e'], [0.18, 0.62, '#d08a3c']]) k.bola(x, T + 0.09, z, 0.24, 0.17, 0.32, w);
    k.kotak(0.12, T, 0, 0.66, 0.5, 1.84, KACA, { r: 0.05, alfa: 0.32, kilap: 1 }); k.kotak(0.12, T + 0.48, 0, 0.7, 0.06, 1.9, '#b5673f', { r: 0.02 });
    k.kotak(0.12, T + 0.54, 0, 0.08, 0.34, 1.2, KAYU, { r: 0.03 }); for(const z of [-0.35, 0, 0.35]) k.bola(0.06, T + 0.71, z, 0.06, 0.18, 0.24, '#f0c883');
  },

  /* ---------- Laundry ---------- */
  mejaSortir(k, s){
    meja(k, s);
    for(const [x, w, i] of [[-0.24, '#ffffff', 0], [0.24, '#5aa7dc', 1]]){ k.kotak(x, T, -0.12, 0.4, 0.22, 0.5, '#dbe6ee', { r: 0.04, tirus: 1.08 }); k.bola(x, T + 0.23, -0.12, 0.34, 0.16 + (s.kerja ? 0.05 * Math.sin(s.t * 6 + i * 3) : 0), 0.42, w); }
    if(!s.usai('A')) for(const [x, z, w] of [[-0.12, 0.26, '#8a9a76'], [0.1, 0.29, '#b98a63'], [0, 0.22, '#7f8fb8']]) k.bola(x, T + 0.08, z, 0.26, 0.17, 0.2, w);
  },
  bak(k, s){
    k.kotak(0, 0, 0, 0.86, 0.12, 0.86, GELAP, { r: 0.02 }); k.kotak(0, 0.08, 0, 0.94, 0.62, 0.94, '#e9f1f6', { r: 0.12, kilap: 0.6 });
    k.kotak(0, 0.68, 0, 0.78, 0.03, 0.78, '#6cc3ea', { r: 0.05, kilap: 1 });
    k.kotak(0, 0.66, -0.43, 0.94, 0.12, 0.1, '#cddbe5', { r: 0.04 }); k.tabung(0, 0.74, -0.42, 0.08, 0.34, BAJA, { kilap: 0.9 }); k.kotak(0, 1.03, -0.3, 0.08, 0.07, 0.3, BAJA, { r: 0.03, kilap: 0.9 });
    const b = s.jalan || s.kerja;
    for(let i = 0; i < 9; i++){ const a = i * 2.4, r = 0.08 + i * 0.03; k.bola(Math.cos(a + (b ? s.t * 0.7 : 0)) * r, 0.72 + (b ? Math.sin(s.t * 4 + i) * 0.02 : 0), Math.sin(a + (b ? s.t * 0.7 : 0)) * r, 0.18, 0.14, 0.18, '#ffffff'); }
    if(s.ada('A')) k.bola(0.12, 0.74, 0.14, 0.26, 0.14, 0.2, '#5aa7dc');
  },
  cuci(k, s){
    const g = s.jalan ? Math.sin(s.t * 46) * 0.012 : 0;
    k.di(g, 0, 0, null, () => {
      mesin(k, '#eef4f8', 1.02);
      k.tabung(0, 0.4, 0.43, 0.62, 0.09, BAJA2, { rx: Math.PI / 2, r: 0.03, kilap: 0.8 }); k.tabung(0, 0.4, 0.475, 0.48, 0.04, '#3b5876', { rx: Math.PI / 2, kilap: 1 });
      k.di(0, 0.42, 0.51, { rz: s.jalan ? s.t * 8 : 0 }, () => { for(const [x, y, w] of [[-0.09, -0.06, '#ffffff'], [0.09, -0.03, '#dfeaf2'], [0, 0.1, '#ffffff']]) k.bola(x, y, 0, 0.2, 0.17, 0.05, w); });
      k.kotak(0, 0.83, 0.47, 0.8, 0.13, 0.03, '#8fbbd6', { r: 0.02 }); k.tabung(-0.28, 0.86, 0.48, 0.1, 0.05, PUTIH, { rx: Math.PI / 2 }); lampu(k, s, 0.3, 0.895, 0.49);
    });
  },
  kering(k, s){
    const g = s.jalan ? Math.sin(s.t * 38) * 0.008 : 0;
    k.di(g, 0, 0, null, () => {
      mesin(k, '#f2c9a0', 1.02);
      k.tabung(0, 0.4, 0.43, 0.62, 0.09, PUTIH, { rx: Math.PI / 2, r: 0.03 }); k.tabung(0, 0.4, 0.475, 0.48, 0.04, s.jalan ? '#ffb066' : '#6b5a4c', { rx: Math.PI / 2, pijar: s.jalan ? 0.45 : 0 });
      k.di(0, 0.42, 0.51, { rz: s.jalan ? -s.t * 6 : 0 }, () => { for(const [x, y, w] of [[-0.09, -0.06, '#5aa7dc'], [0.09, -0.03, '#ffffff'], [0, 0.1, KUNING]]) if(s.jalan) k.bola(x, y, 0, 0.19, 0.16, 0.05, w); });
      k.kotak(0, 0.83, 0.47, 0.8, 0.13, 0.03, '#d98b52', { r: 0.02 }); k.tabung(-0.28, 0.86, 0.48, 0.1, 0.05, PUTIH, { rx: Math.PI / 2 }); lampu(k, s, 0.3, 0.895, 0.49);
      k.tabung(0, 1, -0.25, 0.24, 0.24, BAJA2, { r: 0.03 });
    });
  },
  setrika(k, s){
    k.tabung(-0.28, 0, 0, 0.06, 0.66, BAJA2, { rx: 0.35 }); k.tabung(-0.28, 0, 0, 0.06, 0.66, BAJA2, { rx: -0.35 }); k.tabung(0.28, 0, 0, 0.06, 0.66, BAJA2, { rx: 0.35 }); k.tabung(0.28, 0, 0, 0.06, 0.66, BAJA2, { rx: -0.35 });
    k.kotak(0, 0.62, 0, 0.96, 0.12, 0.5, '#5aa7dc', { r: 0.06 }); k.kotak(0, 0.72, 0, 0.9, 0.03, 0.45, '#dff0fa', { r: 0.02 });
    const x = s.kerja ? Math.sin(s.t * 5) * 0.2 : 0.26;
    k.kotak(x, 0.76, 0, 0.3, 0.05, 0.2, BAJA, { r: 0.02, kilap: 0.9, pijar: s.jalan && !s.kerja ? 0.3 : 0 }); k.kotak(x, 0.8, 0, 0.26, 0.1, 0.16, MERAH, { r: 0.05, tirus: 0.8 }); k.kotak(x, 0.92, 0, 0.2, 0.05, 0.05, GELAP, { r: 0.02 });
    if(s.usai('F') && !s.usai('G')) k.bola(x, 0.99, 0, 0.07, 0.07, 0.07, HIJAU, { pijar: 0.7 }); else if(s.jalan) k.bola(x, 0.99, 0, 0.07, 0.07, 0.07, KUNING, { pijar: 0.5 + Math.sin(s.t * 9) * 0.4 });
  },
  loketLaundry(k, s){
    meja(k, s, 1, 2, { polos: true, badan: '#4fa3c7', atas: PUTIH });
    k.kotak(0.36, T, 0, 0.1, 1.0, 1.86, '#dcecf4', { r: 0.04 }); k.di(0.24, T + 0.82, 0, { rx: Math.PI / 2 }, () => k.tabung(0, -0.8, 0, 0.05, 1.6, BAJA2));
    for(const [z, w] of [[-0.6, '#5aa7dc'], [-0.3, '#f0b93d'], [0, '#ffffff'], [0.3, '#e4577a'], [0.6, '#8ed0b0']]) k.kotak(0.24, T + 0.32, z, 0.3, 0.46, 0.09, w, { r: 0.04, tirus: 0.75 });
    k.tabung(-0.24, T, 0.66, 0.2, 0.04, GELAP); k.bola(-0.24, T + 0.05, 0.66, 0.17, 0.17, 0.17, KUNING, { kilap: 0.9 });
  },

  /* ---------- Sablon ---------- */
  komputer(k, s){
    meja(k, s);
    k.kotak(0, T, -0.18, 0.3, 0.04, 0.2, GELAP, { r: 0.015 }); k.tabung(0, T + 0.02, -0.2, 0.08, 0.16, GELAP);
    layar(k, { ...s, jalan: s.jalan || s.kerja }, 0, T + 0.14, -0.18, 0.74, 0.48, { rx: -0.12 });
    k.kotak(-0.05, T, 0.24, 0.5, 0.04, 0.2, PUTIH, { r: 0.015 }); for(let i = 0; i < 3; i++) k.kotak(-0.05, T + 0.038, 0.18 + i * 0.06, 0.44, 0.012, 0.04, BAJA2, { r: 0.004 });
    k.kotak(0.32, T, 0.24, 0.1, 0.05, 0.15, PUTIH, { r: 0.022 });
  },
  printer(k, s){
    meja(k, s);
    k.kotak(0, T, -0.03, 0.72, 0.34, 0.56, '#e6ecf1', { r: 0.07, kilap: 0.4 }); k.kotak(0, T + 0.3, -0.05, 0.6, 0.06, 0.42, '#4a5670', { r: 0.02 });
    k.kotak(0, T + 0.1, 0.25, 0.54, 0.07, 0.03, GELAP, { r: 0.01 });
    const f = s.jalan ? (s.t * 0.9) % 1 : 0;
    k.kotak(0, T + 0.11, 0.28 + f * 0.14, 0.4, 0.02, 0.02 + f * 0.28, '#ffffff', { r: 0.004 }); lampu(k, s, 0.27, T + 0.27, 0.24);
  },
  sinar(k, s){
    mesin(k, '#5b6aa8', T);
    k.kotak(0, T - 0.02, 0, 0.8, 0.05, 0.72, s.jalan ? '#fff3b0' : '#c9d6e2', { r: 0.02, pijar: s.jalan ? 1.1 + Math.sin(s.t * 14) * 0.2 : 0.05 });
    k.di(0, T + 0.04, -0.4, { rx: s.jalan ? 0 : -1.0 }, () => { k.kotak(0, 0, 0.38, 0.86, 0.07, 0.8, '#414e85', { r: 0.03 }); k.kotak(0, 0.06, 0.7, 0.3, 0.05, 0.06, BAJA, { r: 0.02 }); });
    lampu(k, s, 0.34, 0.5, 0.48);
  },
  potong(k, s){
    meja(k, s, 1, 1, { atas: '#8ccfb0' });
    for(let i = -3; i <= 3; i++) k.kotak(i * 0.12, T - 0.004, 0, 0.012, 0.012, 0.84, '#5fae8c', { r: 0.002 });
    if(!s.usai('B')) k.kotak(-0.06, T + 0.01, 0, 0.62 - s.maju * 0.2, 0.04, 0.54, '#e4577a', { r: 0.015 });
    k.di(0.34, T + 0.06, -0.26, { rz: Math.PI / 2 }, () => { k.tabung(0, -0.1, 0, 0.22, 0.2, '#e4577a', { rx: Math.PI / 2 }); });
    for(const r of [0.25, -0.25]) k.kotak(0.32, T + 0.01, 0.2, 0.035, 0.02, 0.32, BAJA, { r: 0.008, ry: r, kilap: 0.9 });
  },
  jahit(k, s){
    meja(k, s, 1, 1, { atas: '#e2b27a' });
    const y = s.jalan ? Math.abs(Math.sin(s.t * 26)) * 0.06 : 0.03;
    k.kotak(0, T, -0.05, 0.74, 0.07, 0.36, PUTIH, { r: 0.03, kilap: 0.5 }); k.kotak(0.27, T, -0.05, 0.18, 0.46, 0.24, PUTIH, { r: 0.06, kilap: 0.5 }); k.kotak(-0.02, T + 0.32, -0.05, 0.72, 0.17, 0.22, PUTIH, { r: 0.06, kilap: 0.5 });
    k.kotak(-0.28, T + 0.24, -0.05, 0.13, 0.12, 0.18, PUTIH, { r: 0.04 }); k.tabung(-0.28, T + 0.08 + y, -0.05, 0.03, 0.2, BAJA2); k.di(0.38, T + 0.36, -0.05, { rz: Math.PI / 2 }, () => k.tabung(0, -0.03, 0, 0.24, 0.06, '#3f8fcb', { r: 0.02 }));
    k.tabung(0.06, T + 0.48, -0.05, 0.1, 0.14, '#e4577a', { r: 0.02 }); k.kotak(-0.24, T + 0.07, 0.12, 0.34, 0.03, 0.4, s.jalan || s.ada('B') ? '#e4577a' : '#dbe4eb', { r: 0.012 });
  },
  tinta(k, s){
    meja(k, s, 1, 1, { badan: '#8a6fc0', panel: '#a58ed4' });
    k.tabung(0, T, 0.08, 0.52, 0.3, BAJA, { r: 0.03, kilap: 0.8 }); k.tabung(0, T + 0.27, 0.08, 0.45, 0.04, KUNING, { kilap: 0.9 });
    k.kotak(0, T, -0.34, 0.16, 0.72, 0.14, GELAP, { r: 0.04 }); k.kotak(0, T + 0.62, -0.12, 0.2, 0.14, 0.52, GELAP, { r: 0.05 });
    k.di(0, T + 0.2, 0.08, { ry: s.jalan ? s.t * 12 : 0.4 }, () => { k.tabung(0, 0.05, 0, 0.05, 0.42, BAJA2); k.kotak(0, 0.08, 0, 0.32, 0.05, 0.05, BAJA2, { r: 0.015 }); });
    for(const [x, w] of [[-0.38, MERAH], [0.38, BIRU]]) k.tabung(x, T, -0.3, 0.16, 0.2, w, { r: 0.02 });
  },
  mejaSablon(k, s){
    k.tabung(0, 0, 0, 0.5, 0.1, GELAP); k.tabung(0, 0.05, 0, 0.2, 0.6, BAJA2, { r: 0.03 });
    for(let i = 0; i < 4; i++) k.di(0, 0, 0, { ry: i * Math.PI / 2 + (s.kerja ? 0 : 0.4) }, () => { k.kotak(0, 0.6, 0.24, 0.12, 0.06, 0.44, BAJA2, { r: 0.02 }); k.kotak(0, 0.64, 0.3, 0.32, 0.06, 0.34, i ? KAYU : '#e4577a', { r: 0.02 }); });
    const z = s.kerja ? Math.sin(s.t * 5) * 0.1 : 0;
    k.di(0, 0.82, 0.24, { rx: s.kerja ? 0 : -0.55 }, () => { k.kotak(0, 0, 0, 0.5, 0.05, 0.5, KAYU2, { r: 0.015 }); k.kotak(0, 0.03, 0, 0.38, 0.03, 0.38, '#cfe7a8', { r: 0.01 }); if(s.kerja) k.kotak(0, 0.06, z, 0.34, 0.14, 0.05, KUNING, { r: 0.015, rx: 0.3 }); });
  },
  heatPress(k, s){
    meja(k, s, 1, 1, { badan: '#4a5670', panel: '#28324a', atas: '#39445c' });
    k.kotak(0, T, 0.05, 0.66, 0.09, 0.56, ORANYE, { r: 0.03 }); k.kotak(0, T, -0.36, 0.2, 0.56, 0.14, GELAP, { r: 0.04 });
    const y = s.jalan ? 0.1 : 0.34;
    k.kotak(0, T + y, 0.05, 0.68, 0.13, 0.58, MERAH, { r: 0.04, kilap: 0.5, pijar: s.jalan ? 0.25 : 0 }); k.kotak(0, T + 0.5, -0.12, 0.14, 0.09, 0.5, GELAP, { r: 0.03 }); k.tabung(0, T + y + 0.1, 0.05, 0.1, 0.5 - y, BAJA2);
    k.tabung(0, T + 0.54, 0.14, 0.05, 0.3, BAJA, { rx: s.jalan ? 1.2 : 0.3 }); lampu(k, s, 0.27, T + y + 0.13, 0.28);
  },
  mejaKemas(k, s){
    meja(k, s, 1, 2, { polos: true, atas: '#e9d3a7', badan: '#8a5f3c' });
    k.kotak(0.12, T, 0.56, 0.52, 0.32, 0.56, '#d3a063', { r: 0.02 }); k.kotak(0.12, T + 0.31, 0.56, 0.54, 0.03, 0.1, '#ecd9a6', { r: 0.006 });
    k.kotak(0.18, T, -0.6, 0.44, 0.22, 0.48, '#d3a063', { r: 0.02 }); k.tabung(-0.28, T, -0.75, 0.2, 0.1, '#e8d08a', { r: 0.02 });
    if(s.akhir) k.kotak(0.12, T + 0.33, 0.56, 0.4, 0.26, 0.4, '#d3a063', { r: 0.02 });
  },

  /* ---------- Gudang ---------- */
  rak(k, s){
    for(const x of [-0.43, 0.43]) k.kotak(x, 0, 0, 0.07, 1.3, 0.62, '#3f8fcb', { r: 0.02 });
    for(const y of [0.08, 0.5, 0.92]) k.kotak(0, y, 0, 0.92, 0.06, 0.62, '#e2b27a', { r: 0.015 });
    const W = [MERAH, KUNING, HIJAU, BIRU, '#a58ed4', ORANYE];
    for(let y = 0; y < 3; y++) for(let i = 0; i < 7; i++) if(!(y === 1 && i > 4 && s.usai('B'))) k.kotak(-0.33 + i * 0.11, 0.14 + y * 0.42, 0.04, 0.09, 0.24 + (i * 7 + y) % 3 * 0.035, 0.36, W[(i + y * 2) % 6], { r: 0.012 });
  },
  rakRobot(k, s){
    for(const x of [-0.94, 0, 0.94]) k.kotak(x, 0, -0.18, 0.08, 1.75, 0.5, ORANYE, { r: 0.02 });
    for(const y of [0.1, 0.65, 1.2]) k.kotak(0, y, -0.18, 1.94, 0.07, 0.5, BAJA2, { r: 0.015 });
    for(const [x, y, w] of [[-0.6, 0.17, '#d3a063'], [-0.25, 0.17, KAYU], [0.5, 0.17, '#d3a063'], [-0.45, 0.72, KAYU], [0.35, 0.72, '#d3a063'], [0.7, 0.72, '#d3a063'], [-0.65, 1.27, '#d3a063'], [0.2, 1.27, KAYU]]) k.kotak(x, y, -0.18, 0.32, 0.32, 0.38, w, { r: 0.02 });
    const f = s.maju, y = s.jalan ? (f < 0.4 ? f / 0.4 * 1.15 : f > 0.6 ? (1 - f) / 0.4 * 1.15 : 1.15) : 0, x = s.jalan ? 0.6 * Math.cos(Math.min(1, f / 0.4) * Math.PI) : 0.6;
    k.kotak(x, 0.03, 0.3, 0.5, 0.18, 0.3, KUNING, { r: 0.05 }); k.kotak(x, 0.1, 0.2, 0.06, 1.55, 0.06, GELAP, { r: 0.02 });
    k.kotak(x, 0.24 + y, 0.3, 0.44, 0.05, 0.3, GELAP, { r: 0.015 }); if(s.jalan && f > 0.5) k.kotak(x, 0.29 + y, 0.3, 0.32, 0.28, 0.28, KAYU, { r: 0.02 }); lampu(k, s, x + 0.17, 0.25, 0.4);
  },
  mejaCek(k, s){
    meja(k, s, 1, 1, { atas: PUTIH });
    k.kotak(0, T, 0.05, 0.6, 0.02, 0.46, '#cfe3ee', { r: 0.008 }); k.tabung(-0.34, T, -0.32, 0.14, 0.04, GELAP); k.tabung(-0.34, T + 0.03, -0.32, 0.04, 0.5, BAJA2); k.tabung(-0.24, T + 0.48, -0.24, 0.05, 0.3, BAJA2, { rz: -1.1, ry: -0.7 });
    k.tabung(-0.08, T + 0.46, -0.12, 0.22, 0.09, KUNING, { tirus: 0.6, pijar: s.kerja ? 0.6 : 0.1 });
    k.cincin(0.3, T + 0.05, 0.26, 0.19, 0.035, GELAP); k.kotak(0.4, T + 0.02, 0.37, 0.05, 0.05, 0.17, GELAP, { r: 0.02, ry: 0.7 }); k.kotak(0.3, T, -0.3, 0.24, 0.03, 0.3, '#ffffff', { r: 0.008 }); k.kotak(0.3, T + 0.028, -0.42, 0.12, 0.02, 0.05, BAJA2, { r: 0.006 });
  },
  kardus(k, s){
    mesin(k, '#6fae5c', 0.7, 1, 1);
    for(let i = 0; i < 6; i++) k.di(0, 0.73, -0.36 + i * 0.145, { rz: Math.PI / 2 }, () => k.tabung(0, -0.36, 0, 0.09, 0.72, BAJA, { ry: s.jalan ? s.t * 8 : 0 }));
    for(const x of [-0.42, 0.42]) k.kotak(x, 0.6, 0, 0.09, 0.5, 0.36, '#4f8a40', { r: 0.03 }); k.kotak(0, 1.02, 0, 0.92, 0.14, 0.36, '#4f8a40', { r: 0.04 });
    const f = s.jalan ? (s.t * 0.5) % 1 : 0.5;
    k.kotak(0, 0.78, -0.4 + f * 0.8, 0.5, f > 0.5 ? 0.2 : 0.05, 0.36, '#d3a063', { r: 0.015 }); lampu(k, s, 0.3, 1.18, 0.05);
  },
  mejaPacking(k, s){
    meja(k, s, 1, 1, { atas: '#e9d3a7' });
    if(!s.usai('G')){ k.kotak(0, T, 0.04, 0.5, 0.05, 0.42, '#d3a063', { r: 0.01 }); for(const x of [-0.25, 0.25]) k.kotak(x, T, 0.04, 0.03, 0.26, 0.42, '#c58f52', { r: 0.008 }); for(const z of [-0.17, 0.25]) k.kotak(0, T, z, 0.5, 0.26, 0.03, '#c58f52', { r: 0.008 }); }
    k.di(-0.36, T + 0.12, -0.34, { rz: Math.PI / 2 }, () => k.tabung(0, -0.05, 0, 0.22, 0.1, '#ecd9a6')); k.kotak(0.34, T, -0.32, 0.2, 0.14, 0.2, MERAH, { r: 0.03 }); k.kotak(0.34, T + 0.12, -0.26, 0.14, 0.08, 0.05, BAJA, { r: 0.01 });
  },
  wrap(k, s){
    k.tabung(0, 0, 0, 0.92, 0.2, GELAP, { r: 0.04 }); k.tabung(0, 0.18, 0, 0.84, 0.07, KUNING, { r: 0.02, ry: s.jalan ? s.t * 4 : 0 });
    k.kotak(-0.4, 0, -0.32, 0.18, 1.35, 0.2, '#4a5670', { r: 0.04 });
    const y = s.jalan ? 0.55 + Math.sin(s.t * 2.2) * 0.25 : 0.4;
    k.tabung(-0.29, y, -0.18, 0.18, 0.36, '#bfe6f5', { kilap: 1, r: 0.02 });
    if(s.jalan) k.di(0, 0.25, 0, { ry: s.t * 4 }, () => k.kotak(0, 0, 0, 0.44, 0.36, 0.4, '#c9b48b', { r: 0.02, kilap: 1 })); lampu(k, s, -0.4, 1.38, -0.3);
  },
  timbang(k, s){
    k.kotak(0, 0, 0, 0.84, 0.34, 0.84, '#4a5670', { r: 0.06 }); k.kotak(0, 0.32, 0.05, 0.78, 0.07, 0.66, BAJA, { r: 0.03, kilap: 0.8 });
    k.kotak(0, 0.3, -0.38, 0.1, 0.66, 0.08, GELAP, { r: 0.03 }); k.kotak(0, 0.88, -0.36, 0.44, 0.27, 0.12, GELAP, { r: 0.05 }); k.kotak(0, 0.94, -0.295, 0.34, 0.15, 0.02, '#8ff0a8', { r: 0.01, pijar: s.kerja ? 0.8 : 0.3 });
    for(const x of [-0.08, 0, 0.08]) k.kotak(x, 0.97, -0.28, 0.045, 0.09, 0.01, '#1f5a36', { r: 0.004 });
  },
  dok(k, s){
    k.di(gerakPergi(s), 0, 0, null, () => {
      k.kotak(0.34, 0.24, 0, 0.92, 0.1, 1.76, GELAP, { r: 0.03 }); k.kotak(0.34, 0.32, 0, 0.92, 0.08, 1.7, '#e2b27a', { r: 0.02 });
      for(const z of [-0.86, 0.86]) k.kotak(0.34, 0.3, z, 0.96, 1.05, 0.08, PUTIH, { r: 0.03 }); k.kotak(0.78, 0.3, 0, 0.08, 1.05, 1.74, '#dfe8ee', { r: 0.03 }); k.kotak(0.42, 1.32, 0, 0.8, 0.07, 1.82, MERAH, { r: 0.03 });
      for(const z of [-0.72, 0.72]) roda(k, 0.4, 0.18, z * 1.25, { sisi: 1 });
      k.kotak(0.5, 0.4, -0.45, 0.4, 0.36, 0.5, '#d3a063', { r: 0.02 }); k.kotak(0.52, 0.4, 0.42, 0.36, 0.28, 0.42, KAYU, { r: 0.02 }); if(s.akhir) k.kotak(0.3, 0.4, 0, 0.38, 0.32, 0.36, '#b9d9e8', { r: 0.02, kilap: 1 });
    });
    k.kotak(-0.3, 0, 0, 0.34, 0.12, 1.8, KUNING, { r: 0.03 }); for(let i = 0; i < 5; i++) k.kotak(-0.3, 0.115, -0.72 + i * 0.36, 0.33, 0.012, 0.14, GELAP, { r: 0.003, ry: 0.5 });
  },

  /* ---------- Mebel ---------- */
  gergaji(k, s){
    meja(k, s, 2, 1, { badan: '#3c7d74', panel: '#2f655e', atas: BAJA });
    k.kotak(0.1, T, 0, 0.03, 0.02, 0.8, GELAP, { r: 0.004 }); k.di(0.1, T + 0.02, 0, { rz: Math.PI / 2 }, () => { k.tabung(0, -0.012, 0, 0.5, 0.024, BAJA, { kilap: 1, ry: s.jalan ? s.t * 30 : 0 }); for(let i = 0; i < 8; i++){ const a = i / 8 * TAU + (s.jalan ? s.t * 30 : 0); k.kotak(Math.cos(a) * 0.25, -0.012, Math.sin(a) * 0.25, 0.05, 0.024, 0.05, BAJA2, { r: 0.004 }); } });
    if(!s.usai('A')) k.kotak(0.12 + (s.jalan ? 0.3 - s.maju * 0.5 : 0.35), T + 0.01, 0.06, 1.05, 0.07, 0.36, KAYU, { r: 0.015 });
    k.kotak(-0.5, T, -0.38, 0.9, 0.1, 0.07, KUNING, { r: 0.02 }); k.kotak(0.1, T + 0.24, -0.02, 0.09, 0.1, 0.5, MERAH, { r: 0.03 }); k.tabung(-0.75, 0.42, 0.47, 0.14, 0.05, MERAH, { rx: Math.PI / 2 });
  },
  bor(k, s){
    meja(k, s, 1, 1, { badan: '#3c7d74', panel: '#2f655e', atas: BAJA });
    k.tabung(0, T, -0.3, 0.13, 0.85, BAJA2, { kilap: 0.7 }); const y = s.kerja ? 0.26 + Math.sin(s.t * 6) * 0.07 : 0.42;
    k.kotak(0, T + y + 0.12, -0.1, 0.3, 0.3, 0.52, KUNING, { r: 0.07 }); k.tabung(0, T + y - 0.03, 0.06, 0.12, 0.17, GELAP); k.tabung(0, T + y - 0.2, 0.06, 0.045, 0.2, BAJA, { kilap: 1, ry: s.kerja ? s.t * 30 : 0 });
    k.kotak(0.18, T + y + 0.2, -0.02, 0.05, 0.05, 0.36, GELAP, { r: 0.02, rx: -0.4 }); if(s.ada('A') && !s.usai('C')) k.kotak(0, T, 0.06, 0.7, 0.07, 0.3, KAYU, { r: 0.015 });
  },
  amplas(k, s){
    mesin(k, '#e08a3c', 0.7); const x = s.jalan ? s.t * 3 % 0.14 : 0;
    k.kotak(0, 0.7, 0, 0.86, 0.12, 0.5, '#a5603b', { r: 0.055 }); for(let i = 0; i < 6; i++) k.kotak(-0.36 + i * 0.14 + x * 0.9, 0.815, 0, 0.03, 0.012, 0.46, '#7d4527', { r: 0.003 });
    if(s.ada('C') && !s.usai('D')) k.kotak(s.jalan ? Math.sin(s.t * 5) * 0.08 : 0, 0.83, 0, 0.62, 0.07, 0.3, s.maju > 0.5 ? '#e2b27a' : KAYU, { r: 0.015 });
    k.tabung(-0.3, 0.72, -0.34, 0.2, 0.42, BAJA2, { r: 0.03 }); k.tabung(-0.3, 1.1, -0.34, 0.26, 0.1, GELAP, { r: 0.03 }); lampu(k, s, 0.34, 0.52, 0.48);
  },
  cat(k, s){
    k.kotak(0, 0, 0, 0.94, 0.12, 0.94, GELAP, { r: 0.03 }); k.kotak(0, 0.1, -0.41, 0.94, 1.2, 0.1, '#dfe8ee', { r: 0.03 }); for(const x of [-0.42, 0.42]) k.kotak(x, 0.1, 0, 0.09, 1.2, 0.86, '#dfe8ee', { r: 0.03 });
    k.kotak(0, 1.26, 0, 0.94, 0.12, 0.94, '#2f9a8f', { r: 0.04 }); k.tabung(0, 1.36, -0.2, 0.3, 0.18, BAJA2, { r: 0.03 });
    for(const [x, y, w] of [[-0.2, 0.7, '#2f9a8f'], [0.12, 0.9, '#57bcae'], [0.22, 0.5, '#2f9a8f']]) k.bola(x, y, -0.355, 0.2, 0.17, 0.02, w);
    if(s.ada('D') || s.jalan) k.kotak(0, 0.2, 0, 0.56, 0.5, 0.06, s.maju > 0.5 ? '#2f9a8f' : '#e2b27a', { r: 0.02 });
    const x = s.jalan ? Math.sin(s.t * 3) * 0.22 : 0.26;
    k.kotak(x, 1.05, 0.24, 0.09, 0.16, 0.1, MERAH, { r: 0.03 }); if(s.jalan) k.di(x, 0.98, 0.2, { rx: 1.25 }, () => k.tabung(0, -0.4, 0, 0.3, 0.4, '#7fd4c8', { tirus: 0.15, alfa: 0.45 }));
  },
  lampuKering(k, s){
    k.kotak(0, 0, 0, 0.9, 0.5, 0.9, '#4a5670', { r: 0.06 }); k.kotak(0, 0.48, 0, 0.84, 0.05, 0.84, BAJA, { r: 0.02 });
    for(const x of [-0.4, 0.4]) k.kotak(x, 0.45, -0.36, 0.07, 0.78, 0.07, GELAP, { r: 0.02 }); k.kotak(0, 1.16, -0.08, 0.9, 0.12, 0.64, GELAP, { r: 0.04 });
    for(const x of [-0.24, 0, 0.24]) k.di(x, 1.13, -0.08, { rx: Math.PI / 2 }, () => k.tabung(0, -0.25, 0, 0.12, 0.5, s.jalan ? '#ffb066' : '#e8d8c4', { r: 0.03, pijar: s.jalan ? 1 + Math.sin(s.t * 6 + x * 9) * 0.2 : 0 }));
    if(s.jalan) k.kotak(0, 0.53, 0, 0.62, 0.08, 0.34, '#2f9a8f', { r: 0.015, kilap: 0.8 });
  },
  mejaBusa(k, s){
    meja(k, s, 1, 1, { atas: '#f7efe0' });
    k.kotak(-0.24, T, -0.24, 0.36, 0.3, 0.36, '#fbe08a', { r: 0.05 }); k.di(0.24, T + 0.12, -0.28, { rz: Math.PI / 2 }, () => k.tabung(0, -0.2, 0, 0.24, 0.4, '#d95f43', { r: 0.02 }));
    if(!s.usai('B')) k.kotak(0, T, 0.2, 0.6 - s.maju * 0.14, 0.09, 0.34, '#fbe08a', { r: 0.03 }); for(const r of [0.25, -0.25]) k.kotak(0.36, T + 0.01, 0.2, 0.035, 0.02, 0.32, BAJA, { r: 0.008, ry: r, kilap: 0.9 });
  },
  mejaMebel(k, s){
    meja(k, s, 2, 1, { badan: KAYU2, panel: '#8f5b2c', atas: KAYU });
    k.kotak(-0.72, T, -0.28, 0.42, 0.2, 0.28, MERAH, { r: 0.04 }); k.kotak(-0.72, T + 0.19, -0.28, 0.2, 0.06, 0.05, GELAP, { r: 0.02 }); k.kotak(0.72, T, 0.1, 0.12, 0.09, 0.12, GELAP, { r: 0.02 }); k.kotak(0.72, T + 0.03, 0.26, 0.05, 0.05, 0.3, KAYU2, { r: 0.02 });
    if(s.ada('G')) for(const x of [-0.18, 0.18]) k.kotak(x, T, 0, 0.06, 0.24 + s.maju * 0.1, 0.34, '#2f9a8f', { r: 0.015 }); if(s.kerja) k.kotak(0, T + 0.3, 0, 0.44, 0.09, 0.4, '#d95f43', { r: 0.04 });
  },

  /* ---------- Pit stop ---------- */
  pemanasBan(k, s){
    k.kotak(0, 0, 0, 0.92, 0.3, 0.8, GELAP, { r: 0.05 }); for(const x of [-0.42, 0.42]) k.kotak(x, 0.2, 0, 0.08, 0.95, 0.5, MERAH, { r: 0.03 });
    for(const x of [-0.2, 0.2]) k.di(x, 0.52, 0.02, { rz: Math.PI / 2 }, () => { k.tabung(0, -0.13, 0, 0.52, 0.26, s.jalan ? '#4a2b2b' : '#262c3a', { r: 0.08, pijar: s.jalan ? 0.5 : 0 }); k.tabung(0, 0.115, 0, 0.26, 0.03, BAJA, { kilap: 0.8 }); });
    k.kotak(0, 1.05, 0, 0.92, 0.12, 0.6, MERAH, { r: 0.04 }); for(const x of [-0.22, 0, 0.22]) k.kotak(x, 1.02, 0.05, 0.13, 0.05, 0.4, s.jalan ? '#ffb066' : '#7a5b52', { r: 0.01, pijar: s.jalan ? 1.1 : 0 }); lampu(k, s, 0.32, 0.2, 0.41);
  },
  pompa(k, s){
    k.kotak(0, 0, 0, 0.86, 0.12, 0.8, GELAP, { r: 0.03 }); k.kotak(0, 0.1, -0.05, 0.62, 1.15, 0.5, MERAH, { r: 0.09, kilap: 0.5 }); k.kotak(0, 0.72, 0.2, 0.46, 0.34, 0.03, PUTIH, { r: 0.03 });
    k.kotak(0, 0.86, 0.22, 0.36, 0.14, 0.015, '#8ff0a8', { r: 0.008, pijar: s.jalan ? 0.8 : 0.2 }); k.kotak(0, 1.22, -0.05, 0.68, 0.14, 0.56, PUTIH, { r: 0.05 }); k.kotak(0.36, 0.55, 0, 0.12, 0.26, 0.14, GELAP, { r: 0.04 }); k.cincin(0.4, 0.5, 0.02, 0.42, 0.05, GELAP, { rx: Math.PI / 2 });
    if(s.jalan) k.kotak(-0.05, 0.12, 0.33, 0.28, 0.28, 0.17, '#d9453c', { r: 0.04 });
  },
  pengisiDaya(k, s){
    meja(k, s);
    k.kotak(0, T, -0.18, 0.7, 0.5, 0.26, '#39445c', { r: 0.06 }); for(let i = 0; i < 4; i++) k.kotak(-0.22 + i * 0.145, T + 0.34, -0.04, 0.09, 0.07, 0.02, s.jalan ? (s.maju * 4 > i ? '#6fe08c' : KUNING) : '#6b7a90', { r: 0.01, pijar: s.jalan ? 0.8 : 0.05 });
    k.kotak(-0.16, T, 0.14, 0.26, 0.06, 0.3, GELAP, { r: 0.02 }); k.kotak(0.18, T, 0.14, 0.26, 0.06, 0.3, GELAP, { r: 0.02 }); k.kotak(0.03, T + 0.1, -0.03, 0.08, 0.14, 0.02, KUNING, { r: 0.004, rz: -0.35 }); k.kotak(-0.03, T + 0.03, -0.03, 0.08, 0.14, 0.02, KUNING, { r: 0.004, rz: -0.35 });
    if(s.jalan) k.kotak(0.18, T + 0.05, 0.14, 0.2, 0.09, 0.24, HIJAU, { r: 0.02 });
  },
  mejaSayap(k, s){
    meja(k, s, 1, 1, { badan: '#4a5670', panel: '#28324a', atas: BAJA });
    k.kotak(0, T, 0, 0.1, 0.14, 0.3, GELAP, { r: 0.02 }); k.di(0, T + 0.13, 0, { rz: s.jalan ? Math.sin(s.t * 4) * 0.12 : 0 }, () => { k.kotak(0, 0, 0, 0.84, 0.05, 0.26, MERAH, { r: 0.02, kilap: 0.7 }); k.kotak(0, 0.07, -0.07, 0.72, 0.035, 0.13, PUTIH, { r: 0.012 }); for(const x of [-0.41, 0.41]) k.kotak(x, -0.05, 0, 0.035, 0.2, 0.32, GELAP, { r: 0.012 }); });
    for(const x of [-0.3, 0.3]) k.tabung(x, T, -0.36, 0.08, 0.5, BAJA2); k.kotak(0, T + 0.46, -0.36, 0.7, 0.07, 0.08, KUNING, { r: 0.02 }); lampu(k, s, 0, T + 0.56, -0.36);
  },
  mobilDepan(k, s){
    const y = s.usai('D') && !s.usai('K') ? 0.14 : 0, x = -gerakPergi(s) * 1.6;
    k.di(x, y, 0, null, () => {
      k.kotak(0.1, 0.22, 0, 0.84, 0.24, 0.5, MERAH, { r: 0.08, kilap: 0.7 }); k.kotak(-0.26, 0.17, 0, 0.42, 0.17, 0.32, MERAH, { r: 0.07, kilap: 0.7 }); k.kotak(0.1, 0.455, 0, 0.8, 0.012, 0.14, PUTIH, { r: 0.004 });
      if(s.usai('I')){ k.kotak(-0.42, 0.1, 0, 0.24, 0.05, 1.5, MERAH, { r: 0.02, kilap: 0.7 }); k.kotak(-0.46, 0.16, 0, 0.13, 0.035, 1.3, PUTIH, { r: 0.012 }); for(const z of [-0.74, 0.74]) k.kotak(-0.42, 0.06, z, 0.3, 0.2, 0.035, GELAP, { r: 0.012 }); }
      for(const z of [-0.66, 0.66]){
        k.di(0.14, 0.3, z * 0.6, { rx: Math.PI / 2 }, () => k.tabung(0, -0.18, 0, 0.06, 0.36, BAJA2));
        const lepas = s.usai('E') && !s.usai('G');
        if(!lepas) k.di(0.14, 0.29, z, { rx: Math.PI / 2, ry: 0 }, () => { k.tabung(0, -0.14, 0, 0.56, 0.28, '#262c3a', { r: 0.08 }); k.tabung(0, z > 0 ? 0.12 : -0.15, 0, 0.3, 0.035, s.usai('G') ? KUNING : BAJA2, { kilap: 0.7 }); });
        else k.di(0.14, 0.29, z * 0.94, { rx: Math.PI / 2 }, () => k.tabung(0, -0.03, 0, 0.26, 0.06, ORANYE));
      }
    });
  },
  mobilTengah(k, s){
    const y = s.usai('D') && !s.usai('K') ? 0.14 : 0, x = -gerakPergi(s) * 1.6;
    if(y) for(const z of [-0.4, 0.4]) k.tabung(0, 0, z, 0.2, 0.3, KUNING, { r: 0.03 });
    k.di(x, y, 0, null, () => {
      k.kotak(0, 0.16, 0, 1.02, 0.3, 0.62, MERAH, { r: 0.05, kilap: 0.7 }); for(const z of [-0.5, 0.5]) k.kotak(0.08, 0.14, z, 0.94, 0.3, 0.42, MERAH, { r: 0.1, kilap: 0.7 }); for(const z of [-0.5, 0.5]) k.kotak(0.08, 0.43, z, 0.6, 0.014, 0.16, PUTIH, { r: 0.004 });
      k.kotak(-0.02, 0.42, 0, 0.56, 0.1, 0.42, GELAP, { r: 0.05 }); k.bola(0.02, 0.6, 0, 0.32, 0.32, 0.32, KUNING, { kilap: 0.8 }); k.kotak(-0.1, 0.57, 0, 0.16, 0.09, 0.27, '#1d2740', { r: 0.04, kilap: 1 });
      k.kotak(0.4, 0.44, 0, 0.28, 0.32, 0.26, MERAH, { r: 0.08, kilap: 0.7 }); k.cincin(-0.02, 0.62, 0, 0.62, 0.05, GELAP, { rz: -0.12 });
    });
  },
  mobilBelakang(k, s){
    const y = s.usai('D') && !s.usai('K') ? 0.14 : 0, x = -gerakPergi(s) * 1.6;
    k.di(x, y, 0, null, () => {
      k.kotak(-0.12, 0.18, 0, 0.84, 0.3, 0.6, MERAH, { r: 0.08, kilap: 0.7 }); k.kotak(-0.2, 0.44, 0, 0.6, 0.18, 0.2, MERAH, { r: 0.07, kilap: 0.7, tirus: 0.8 });
      for(const z of [-0.66, 0.66]) k.di(-0.1, 0.31, z, { rx: Math.PI / 2 }, () => { k.tabung(0, -0.16, 0, 0.62, 0.32, '#262c3a', { r: 0.08 }); k.tabung(0, z > 0 ? 0.14 : -0.17, 0, 0.32, 0.035, KUNING, { kilap: 0.7 }); });
      for(const z of [-0.36, 0.36]) k.kotak(0.34, 0.3, z, 0.06, 0.5, 0.04, GELAP, { r: 0.012 }); k.kotak(0.36, 0.76, 0, 0.3, 0.06, 1.1, MERAH, { r: 0.02, kilap: 0.7 }); k.kotak(0.36, 0.64, 0, 0.22, 0.04, 1.02, PUTIH, { r: 0.012 }); for(const z of [-0.55, 0.55]) k.kotak(0.36, 0.56, z, 0.34, 0.3, 0.035, GELAP, { r: 0.012 });
      k.tabung(-0.3, 0.45, 0.26, 0.13, 0.05, BAJA, { kilap: 0.8 });
    });
    if(s.ada('B') && !s.usai('F')) k.di(-0.3, 0.55 + y, 0.32, { rx: 0.9 }, () => { k.kotak(0, 0, 0, 0.26, 0.26, 0.17, '#d9453c', { r: 0.04 }); });
  },

  /* ---------- Smartphone ---------- */
  pcb(k, s){
    mesin(k, '#3fa7a0', 0.78); k.kotak(0, 0.74, 0, 0.8, 0.06, 0.72, GELAP, { r: 0.02 }); k.kotak(0, 0.79, 0, 0.5, 0.03, 0.4, '#2f9a5f', { r: 0.01 });
    for(const z of [-0.36, 0.36]) k.kotak(0, 0.76, z, 0.86, 0.3, 0.06, BAJA2, { r: 0.02 }); const x = s.jalan ? Math.sin(s.t * 4) * 0.26 : 0;
    k.kotak(x, 1.0, 0, 0.14, 0.1, 0.78, BAJA, { r: 0.03, kilap: 0.7 }); k.kotak(x, 0.86, s.jalan ? Math.cos(s.t * 7) * 0.16 : 0, 0.1, 0.2, 0.1, KUNING, { r: 0.03 }); lampu(k, s, 0.34, 0.55, 0.48);
  },
  laser(k, s){
    mesin(k, '#8d5fb5', 0.76); k.kotak(0, 0.74, 0, 0.78, 0.04, 0.66, GELAP, { r: 0.015 }); k.kotak(0, 0.77, 0, 0.42, 0.03, 0.46, '#bfe6f5', { r: 0.01, kilap: 1 });
    k.kotak(0, 0.76, -0.38, 0.86, 0.46, 0.1, '#6f4694', { r: 0.03 }); const x = s.jalan ? Math.cos(s.t * 3) * 0.18 : 0.2, z = s.jalan ? Math.sin(s.t * 3) * 0.16 : 0;
    k.kotak(x, 1.14, -0.1, 0.1, 0.09, 0.62, BAJA2, { r: 0.03 }); k.tabung(x, 1.03, z, 0.13, 0.14, GELAP); if(s.jalan){ k.tabung(x, 0.79, z, 0.025, 0.26, '#ff4a5e', { pijar: 2.5 }); k.bola(x, 0.81, z, 0.1, 0.06, 0.1, '#ffd0a0', { pijar: 2 }); }
  },
  mejaChip(k, s){
    meja(k, s, 1, 1, { atas: '#dff3f0', badan: '#3f6f9c', panel: '#2f5679' });
    k.kotak(0, T, 0.08, 0.5, 0.02, 0.36, '#2f9a5f', { r: 0.006 }); k.kotak(0, T, -0.26, 0.26, 0.05, 0.22, GELAP, { r: 0.02 }); k.kotak(0, T, -0.32, 0.1, 0.6, 0.1, PUTIH, { r: 0.03 }); k.kotak(0, T + 0.4, -0.14, 0.17, 0.15, 0.36, PUTIH, { r: 0.05 });
    k.tabung(0, T + 0.24, 0.02, 0.1, 0.18, GELAP); for(const x of [-0.055, 0.055]) k.tabung(x, T + 0.52, -0.12, 0.08, 0.17, GELAP, { rx: 0.5 }); if(s.kerja) k.bola(0, T + 0.05, 0.05, 0.12, 0.06, 0.12, '#fff3b0', { pijar: 1.4 });
  },
  solder(k, s){
    mesin(k, '#e08a3c', 0.72); k.kotak(0, 0.7, 0, 0.94, 0.42, 0.62, '#c56c25', { r: 0.07 }); k.kotak(0, 0.76, 0.28, 0.6, 0.2, 0.06, s.jalan ? '#ff8a3a' : '#4a3a3a', { r: 0.02, pijar: s.jalan ? 0.9 : 0 });
    k.kotak(0, 0.7, 0.38, 0.6, 0.06, 0.18, GELAP, { r: 0.02 }); k.tabung(-0.24, 1.1, -0.1, 0.2, 0.3, BAJA2, { r: 0.03 }); k.tabung(-0.24, 1.36, -0.1, 0.27, 0.07, GELAP, { r: 0.02 }); lampu(k, s, 0.34, 1.14, 0.18);
    if(s.jalan) for(let i = 0; i < 3; i++){ const f = (s.t * 2 + i * 0.33) % 1; k.bola(Math.sin(i * 9 + s.t) * 0.2 * f, 0.88 + f * 0.2, 0.34 + f * 0.12, 0.04, 0.04, 0.04, '#ffe08a', { pijar: 2.4 }); }
  },
  laminator(k, s){
    mesin(k, '#4f7fd0', 0.72); for(const y of [0.8, 1.0]) k.di(0, y, 0, { rz: Math.PI / 2 }, () => k.tabung(0, -0.36, 0, 0.18, 0.72, y > 0.9 ? '#c3cdd7' : '#8fa0b4', { r: 0.03, ry: s.jalan ? s.t * 5 : 0, kilap: 0.7 })); for(const x of [-0.42, 0.42]) k.kotak(x, 0.68, 0, 0.1, 0.46, 0.4, '#355fa6', { r: 0.04 });
    const f = s.jalan ? (s.t * 0.45) % 1 : 0.1; k.kotak(0, 0.89, -0.4 + f * 0.8, 0.36, 0.025, 0.4, '#141b2c', { r: 0.008, kilap: 1 }); k.kotak(0, 0.7, 0.34, 0.6, 0.05, 0.22, GELAP, { r: 0.02 }); lampu(k, s, 0.42, 1.17, 0);
  },
  casing(k, s){
    mesin(k, '#d9a52f', 0.62); const y = s.jalan ? Math.abs(Math.sin(s.t * 2.4)) * 0.24 : 0.24;
    k.kotak(0, 0.6, 0, 0.7, 0.14, 0.62, GELAP, { r: 0.03 }); for(const [x, z] of [[-0.34, -0.3], [0.34, -0.3], [-0.34, 0.3], [0.34, 0.3]]) k.tabung(x, 0.6, z, 0.07, 0.7, BAJA, { kilap: 0.8 }); k.kotak(0, 0.76 + y, 0, 0.78, 0.18, 0.7, BAJA2, { r: 0.04 }); k.kotak(0, 1.26, 0, 0.84, 0.12, 0.76, '#b98518', { r: 0.04 });
    k.tabung(0, 0.92 + y, 0, 0.16, 0.36 - y, BAJA); if(s.jalan) k.kotak(0, 0.73, 0, 0.3, 0.04, 0.44, KUNING, { r: 0.015, pijar: 0.4 }); lampu(k, s, 0.3, 1.41, 0.2);
  },
  mejaPonsel(k, s){
    meja(k, s, 1, 1, { atas: '#dff3f0', badan: '#3f6f9c', panel: '#2f5679' });
    k.kotak(0, T, 0.08, 0.62, 0.025, 0.48, '#4f7fd0', { r: 0.008 }); if(!s.usai('H')) k.kotak(0, T + 0.02, 0.08, 0.3, 0.05, 0.42, s.kerja ? '#2b3550' : '#9db4d8', { r: 0.02 });
    k.kotak(0, T, -0.36, 0.8, 0.16, 0.14, PUTIH, { r: 0.03 }); for(const [x, w] of [[-0.28, MERAH], [-0.1, KUNING], [0.08, HIJAU], [0.26, BIRU]]) k.tabung(x, T + 0.13, -0.36, 0.06, 0.18, w, { r: 0.015 });
  },
  mejaUji(k, s){
    meja(k, s, 1, 1, { atas: '#dff3f0', badan: '#3f6f9c', panel: '#2f5679' });
    k.kotak(0, T, -0.24, 0.66, 0.4, 0.26, '#39445c', { r: 0.05 }); k.kotak(-0.1, T + 0.09, -0.105, 0.36, 0.23, 0.02, '#12301f', { r: 0.01 });
    for(let i = 0; i < 9; i++) k.kotak(-0.25 + i * 0.038, T + 0.2 + Math.sin(i * 0.9 + (s.kerja ? s.t * 9 : 0)) * (s.kerja ? 0.07 : 0.015), -0.092, 0.028, 0.02, 0.01, '#6fe08c', { r: 0.003, pijar: 1.2 }); for(const y of [0.13, 0.26]) k.tabung(0.2, T + y, -0.1, 0.09, 0.03, KUNING, { rx: Math.PI / 2 });
    k.kotak(0, T, 0.18, 0.34, 0.05, 0.5, GELAP, { r: 0.02 });
  },

  /* ---------- Mobil ---------- */
  press(k, s){
    mesin(k, '#3f6fa8', 0.62, 2, 1); const f = s.jalan ? Math.pow(Math.abs(Math.sin(s.t * 2)), 3) : 0;
    k.kotak(0, 0.6, 0, 1.5, 0.12, 0.7, BAJA2, { r: 0.03 }); for(const x of [-0.84, 0.84]) k.kotak(x, 0.5, 0, 0.2, 1.05, 0.7, '#2f568a', { r: 0.05 }); k.kotak(0, 1.45, 0, 1.92, 0.24, 0.8, '#2f568a', { r: 0.06 });
    k.kotak(0, 0.8 + (1 - f) * 0.36, 0, 1.36, 0.22, 0.66, KUNING, { r: 0.04 }); for(const x of [-0.4, 0.4]) k.tabung(x, 1.0 + (1 - f) * 0.36, 0, 0.15, 0.5 - (1 - f) * 0.36, BAJA, { kilap: 0.8 }); if(s.jalan) k.kotak(0, 0.72, 0, 1.0, 0.05, 0.5, BAJA, { r: 0.015, kilap: 0.8 });
    for(let i = 0; i < 6; i++) k.kotak(-0.75 + i * 0.3, 0.42, 0.475, 0.14, 0.1, 0.012, i % 2 ? GELAP : KUNING, { r: 0.004 }); lampu(k, s, 0.8, 1.72, 0);
  },
  las(k, s){
    k.kotak(0, 0, 0, 1.94, 0.42, 0.94, '#4a5670', { r: 0.06 }); k.kotak(0, 0.4, 0.06, 1.7, 0.07, 0.72, BAJA2, { r: 0.02 }); if(s.jalan || s.ada('A')) k.kotak(0, 0.47, 0.1, 0.8, 0.22, 0.42, '#9aa7b5', { r: 0.05, kilap: 0.5 });
    for(const x of [-0.72, 0.72]){
      const a = s.jalan ? Math.sin(s.t * 2.6 + x) * 0.3 : 0.25, arah = x < 0 ? 1 : -1;
      k.tabung(x, 0.42, -0.2, 0.34, 0.16, GELAP, { r: 0.03 });
      k.di(x, 0.58, -0.2, { rz: -arah * (0.25 + a * 0.5) }, () => { k.kotak(0, 0, 0, 0.17, 0.52, 0.17, ORANYE, { r: 0.06 }); k.di(0, 0.5, 0, { rz: -arah * 1.5, rx: 0.35 }, () => { k.bola(0, 0, 0, 0.23, 0.23, 0.23, GELAP); k.kotak(0, 0, 0, 0.13, 0.44, 0.13, ORANYE, { r: 0.05 }); k.tabung(0, 0.42, 0, 0.06, 0.16, BAJA); }); });
      if(s.jalan){ const f = Math.random(); k.bola(x * 0.42, 0.74, 0.08, 0.1 + f * 0.1, 0.1 + f * 0.1, 0.1 + f * 0.1, '#e6f6ff', { pijar: 3 }); }
    }
  },
  bilikCatBesar(k, s){
    k.kotak(0, 0, 0, 1.94, 0.14, 0.94, GELAP, { r: 0.03 }); k.kotak(0, 0.1, -0.42, 1.94, 1.25, 0.09, '#dfe8ee', { r: 0.03 }); for(const x of [-0.92, 0.92]) k.kotak(x, 0.1, 0, 0.1, 1.25, 0.9, '#dfe8ee', { r: 0.03 }); k.kotak(0, 1.32, 0, 1.94, 0.13, 0.94, MERAH, { r: 0.05 }); for(const x of [-0.5, 0.5]) k.tabung(x, 1.44, -0.15, 0.32, 0.17, BAJA2, { r: 0.03 });
    if(s.jalan || s.ada('D')){ const w = s.maju > 0.5 ? '#e4573f' : '#9aa7b5'; k.kotak(0, 0.2, 0.02, 1.0, 0.24, 0.46, w, { r: 0.08 }); k.kotak(-0.02, 0.42, 0.02, 0.56, 0.2, 0.4, w, { r: 0.07, tirus: 0.8 }); }
    const x = s.jalan ? Math.sin(s.t * 1.8) * 0.6 : 0.65; k.kotak(x, 1.05, 0.05, 0.12, 0.28, 0.12, GELAP, { r: 0.03 }); if(s.jalan) k.tabung(x, 0.55, 0.05, 0.4, 0.5, '#f08a76', { tirus: 0.12, alfa: 0.45 }); lampu(k, s, 0.8, 1.5, 0.3);
  },
  mejaMesin(k, s){
    meja(k, s, 1, 1, { badan: '#4a5670', panel: '#28324a', atas: BAJA });
    if(!s.usai('B')){ k.kotak(0, T, 0.05, 0.44, 0.1 + s.maju * 0.16, 0.34, '#7d8a99', { r: 0.03, kilap: 0.5 }); for(const x of [-0.13, 0, 0.13]) if(s.maju > 0.55) k.tabung(x, T + 0.2, 0.05, 0.1, 0.12, MERAH, { r: 0.02 }); }
    k.kotak(-0.36, T, -0.3, 0.2, 0.16, 0.26, MERAH, { r: 0.03 }); k.kotak(0.3, T + 0.01, -0.34, 0.32, 0.03, 0.06, BAJA2, { r: 0.012, ry: 0.3 }); k.cincin(0.42, T + 0.03, -0.38, 0.12, 0.035, BAJA2);
  },
  ujiMesin(k, s){
    mesin(k, '#43906a', 0.6); const g = s.jalan ? Math.sin(s.t * 50) * 0.014 : 0;
    k.kotak(0, 0.58, 0.1, 0.72, 0.06, 0.52, GELAP, { r: 0.02 }); k.di(g, 0.64, 0.1, null, () => { if(s.jalan || s.ada('B')){ k.kotak(0, 0, 0, 0.44, 0.24, 0.34, '#7d8a99', { r: 0.04, kilap: 0.5 }); for(const x of [-0.13, 0, 0.13]) k.tabung(x, 0.23, 0, 0.1, 0.1, MERAH, { r: 0.02 }); } });
    k.kotak(0, 0.58, -0.36, 0.8, 0.62, 0.14, '#35745a', { r: 0.04 }); for(const x of [-0.2, 0.2]){ k.tabung(x, 0.98, -0.27, 0.26, 0.03, PUTIH, { rx: Math.PI / 2 }); k.di(x, 0.98 + 0.0, -0.25, { rz: s.jalan ? Math.sin(s.t * 6 + x * 9) * 0.9 : 1.1 }, () => k.kotak(0, 0, 0, 0.022, 0.1, 0.02, MERAH, { r: 0.006 })); } lampu(k, s, 0, 1.24, -0.36);
  },
  jok(k, s){
    mesin(k, '#a5673f', 0.66); k.kotak(0, 0.64, 0.05, 0.8, 0.06, 0.66, '#e2b27a', { r: 0.02 }); k.kotak(0, 0.66, -0.36, 0.82, 0.62, 0.14, '#7f4c2c', { r: 0.04 }); k.kotak(0, 1.16, -0.1, 0.3, 0.16, 0.56, '#7f4c2c', { r: 0.05 });
    const y = s.jalan ? Math.abs(Math.sin(s.t * 18)) * 0.1 : 0.08; k.tabung(0, 0.92 + y, 0.08, 0.05, 0.28, BAJA, { kilap: 0.9 }); if(!s.usai('C')) k.kotak(0, 0.69, 0.08, 0.42, 0.13, 0.4, '#7a4a33', { r: 0.05 }); lampu(k, s, 0.32, 1.32, -0.36);
  },
  angin(k, s){
    k.di(0, 0.36, -0.12, { rz: Math.PI / 2 }, () => k.tabung(0, -0.42, 0, 0.5, 0.84, BIRU, { r: 0.12, kilap: 0.7 })); for(const x of [-0.26, 0.26]) k.kotak(x, 0, -0.12, 0.1, 0.18, 0.44, GELAP, { r: 0.02 }); k.kotak(0.05, 0.58, -0.14, 0.44, 0.24, 0.32, GELAP, { r: 0.05 }); k.tabung(-0.26, 0.58, -0.14, 0.2, 0.09, PUTIH); lampu(k, s, 0.2, 0.86, -0.12);
    const w = s.jalan ? 0.36 + s.maju * 0.14 : 0.4; k.di(0, 0.27, 0.3, { rx: Math.PI / 2 }, () => { k.tabung(0, -0.09, 0, w, 0.18, '#262c3a', { r: 0.06 }); k.tabung(0, 0.07, 0, 0.2, 0.035, BAJA, { kilap: 0.8 }); });
  },
  mejaPoles(k, s){
    k.kotak(0, 0, 0, 0.94, 0.4, 0.94, '#4a5670', { r: 0.06 }); k.tabung(0, 0.38, 0, 0.86, 0.08, BAJA, { r: 0.02, kilap: 0.8 }); if(s.ada('F') && !s.usai('G')) k.di(0, 0.46, 0, { ry: 0.3 }, () => { k.kotak(0, 0, 0, 0.72, 0.2, 0.36, '#e4573f', { r: 0.07, kilap: s.maju }); k.kotak(-0.02, 0.18, 0, 0.4, 0.17, 0.3, '#a9d6ea', { r: 0.05, tirus: 0.8 }); });
    for(const x of [-0.42, 0.42]) k.kotak(x, 0.35, -0.42, 0.06, 0.8, 0.06, GELAP, { r: 0.02 }); k.kotak(0, 1.1, -0.42, 0.9, 0.1, 0.12, PUTIH, { r: 0.03, pijar: s.kerja ? 0.9 : 0.3 });
  },
  lini(k, s){
    k.kotak(0, 0, 0, 2.94, 0.1, 1.94, '#39445c', { r: 0.03 }); for(let i = 0; i < 10; i++) for(const z of [-0.88, 0.88]) k.kotak(-1.3 + i * 0.29, 0.095, z, 0.15, 0.012, 0.12, i % 2 ? KUNING : GELAP, { r: 0.003 }); k.kotak(0, 0.08, 0, 2.6, 0.08, 1.1, BAJA2, { r: 0.02 });
    k.di(gerakPergi(s) * 0.7, 0, 0, null, () => {
      const ada = s.ada('G'), y = 0.3, w = ada ? '#e4573f' : '#9aa7b5';
      k.kotak(0, 0.16, 0, 2.1, 0.12, 0.8, GELAP, { r: 0.04 });
      if(ada){ k.kotak(0, y, 0, 2.3, 0.34, 1.02, w, { r: 0.14, kilap: 1 }); k.kotak(-0.1, y + 0.3, 0, 1.2, 0.36, 0.9, '#a9d6ea', { r: 0.12, tirus: 0.8, kilap: 1 }); k.kotak(-0.1, y + 0.62, 0, 0.94, 0.06, 0.7, w, { r: 0.028, kilap: 1 }); for(const z of [-0.32, 0.32]) k.kotak(1.12, y + 0.14, z, 0.08, 0.12, 0.2, '#fff3b0', { r: 0.03, pijar: s.akhir ? 1.5 : 0.3 }); }
      if(ada && !s.usai('I')) k.di(0.8, y + 0.32, 0, { rz: 0.9 }, () => k.kotak(0.1, 0, 0, 0.6, 0.05, 0.86, w, { r: 0.02, kilap: 1 }));
      for(const x of [-0.72, 0.72]) for(const z of [-0.52, 0.52]) if(s.usai('K')) k.di(x, 0.3, z, { rx: Math.PI / 2 }, () => { k.tabung(0, -0.1, 0, 0.46, 0.2, '#262c3a', { r: 0.07 }); k.tabung(0, z > 0 ? 0.08 : -0.11, 0, 0.26, 0.035, BAJA, { kilap: 0.8 }); }); else k.tabung(x, 0.1, z * 0.7, 0.16, 0.16, KUNING, { r: 0.02 });
    });
  },
  roller(k, s){
    k.kotak(0, 0, 0, 0.96, 0.16, 1.96, GELAP, { r: 0.03 }); for(const z of [-0.6, -0.3, 0.3, 0.6]) k.di(0, 0.18, z, { rz: Math.PI / 2 }, () => k.tabung(0, -0.4, 0, 0.2, 0.8, BAJA, { r: 0.03, kilap: 0.8, ry: s.jalan ? s.t * 14 : 0 }));
    k.kotak(0.4, 0.1, 0, 0.12, 1.1, 0.5, '#43906a', { r: 0.04 }); k.kotak(0.33, 0.7, 0, 0.03, 0.36, 0.4, '#12301f', { r: 0.01 }); for(let i = 0; i < 6; i++) k.kotak(0.31, 0.75 + i * 0.045, 0, 0.012, 0.03, s.jalan ? 0.1 + 0.2 * Math.abs(Math.sin(s.t * 5 + i)) : 0.12, '#6fe08c', { r: 0.004, pijar: 1 }); lampu(k, s, 0.4, 1.24, 0);
  },

  /* ---------- Roket ---------- */
  printer3d(k, s){
    k.kotak(0, 0, 0, 0.92, 0.3, 0.92, '#39445c', { r: 0.05 }); k.kotak(0, 0.28, 0, 0.7, 0.05, 0.7, BAJA2, { r: 0.015 }); for(const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) k.kotak(x, 0.28, z, 0.07, 0.96, 0.07, ORANYE, { r: 0.02 }); k.kotak(0, 1.2, 0, 0.92, 0.09, 0.92, ORANYE, { r: 0.03 });
    const h = s.jalan ? s.maju : 0; if(h > 0.02) k.tabung(0, 0.33, 0, 0.46, 0.36 * h, '#8f6a4d', { tirus: 1 - 0.5 * h }); const x = s.jalan ? Math.cos(s.t * 5) * 0.2 : 0, z = s.jalan ? Math.sin(s.t * 5) * 0.2 : 0;
    k.kotak(0, 0.55 + h * 0.36, z, 0.8, 0.05, 0.06, BAJA, { r: 0.02 }); k.kotak(x, 0.45 + h * 0.36, z, 0.13, 0.2, 0.13, GELAP, { r: 0.03 }); if(s.jalan) k.bola(x, 0.42 + h * 0.36, z, 0.07, 0.07, 0.07, '#ffb066', { pijar: 2 });
  },
  mejaSatelit(k, s){
    meja(k, s, 1, 1, { atas: '#eaf4fb', badan: '#5b6aa8', panel: '#46538a' });
    if(!s.usai('C')){ k.kotak(0, T, 0.02, 0.26, 0.12 + s.maju * 0.2, 0.26, '#f0c04a', { r: 0.03, kilap: 0.7 }); if(s.maju > 0.5) for(const x of [-0.27, 0.27]) k.kotak(x, T + 0.1, 0.02, 0.24, 0.16, 0.03, '#2f6fb3', { r: 0.008 }); }
    k.kotak(0.36, T, -0.32, 0.18, 0.1, 0.24, '#2f6fb3', { r: 0.02 }); k.kotak(-0.34, T, -0.34, 0.2, 0.18, 0.18, PUTIH, { r: 0.04 }); for(const x of [-0.42, 0.42]) k.kotak(x, T, -0.44, 0.05, 0.62, 0.05, PUTIH, { r: 0.015 }); k.kotak(0, T + 0.58, -0.44, 0.9, 0.07, 0.09, '#dff3ff', { r: 0.02, pijar: 0.6 });
  },
  tangki(k, s){
    k.kotak(0, 0, 0, 0.92, 0.16, 0.92, GELAP, { r: 0.03 }); k.tabung(-0.08, 0.12, -0.08, 0.68, 1.2, '#dff0f8', { r: 0.16, kilap: 0.8 }); for(const y of [0.4, 0.94]) k.cincin(-0.08, y, -0.08, 0.72, 0.06, BIRU); k.tabung(-0.08, 1.3, -0.08, 0.2, 0.13, BAJA2);
    k.kotak(0.32, 0.12, 0.3, 0.26, 0.5, 0.26, BIRU, { r: 0.04 }); for(let i = 0; i < 4; i++) k.kotak(0.32, 0.2 + i * 0.09, 0.435, 0.17, 0.055, 0.012, s.jalan && s.maju * 4 > i ? '#8fe3ff' : '#28405e', { r: 0.006, pijar: s.jalan && s.maju * 4 > i ? 1 : 0 });
    if(s.jalan) for(let i = 0; i < 5; i++){ const f = (s.t * 0.4 + i * 0.2) % 1, a = i * 1.7; k.bola(-0.08 + Math.cos(a) * 0.38, 0.2 + f * 0.2, -0.08 + Math.sin(a) * 0.38, 0.24 * (1 - f), 0.14 * (1 - f), 0.24 * (1 - f), '#ffffff', { alfa: 0.7 }); }
  },
  mejaGetar(k, s){
    k.kotak(0, 0, 0, 0.92, 0.36, 0.92, '#4a5670', { r: 0.06 }); for(const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) for(let i = 0; i < 3; i++) k.cincin(x, 0.38 + i * 0.045, z, 0.16, 0.035, KUNING);
    const gx = s.jalan ? Math.sin(s.t * 60) * 0.025 : 0, gz = s.jalan ? Math.cos(s.t * 53) * 0.025 : 0; k.kotak(gx, 0.5, gz, 0.86, 0.09, 0.86, BAJA, { r: 0.03, kilap: 0.8 });
    if(s.jalan) k.di(gx, 0.6, gz, null, () => { k.kotak(0, 0.04, 0, 0.24, 0.3, 0.24, '#f0c04a', { r: 0.03, kilap: 0.7 }); for(const x of [-0.27, 0.27]) k.kotak(x, 0.12, 0, 0.24, 0.16, 0.03, '#2f6fb3', { r: 0.008 }); }); lampu(k, s, 0.36, 0.28, 0.46);
  },
  mejaPendorong(k, s){
    meja(k, s, 1, 1, { badan: '#4a5670', panel: '#28324a', atas: BAJA });
    if(!s.usai('G')){ k.tabung(0, T, 0.04, 0.44, 0.09 + s.maju * 0.17, '#8f6a4d', { tirus: 0.6, kilap: 0.7 }); if(s.maju > 0.5) k.tabung(0, T + 0.22, 0.04, 0.3, 0.13, BAJA, { r: 0.02 }); }
    k.kotak(-0.36, T, -0.3, 0.2, 0.16, 0.26, MERAH, { r: 0.03 }); k.tabung(0.34, T, -0.32, 0.18, 0.12, KUNING, { r: 0.02 }); k.kotak(0.1, T + 0.01, -0.36, 0.3, 0.03, 0.06, BAJA2, { r: 0.012, ry: 0.2 });
  },
  landasan(k, s){
    k.tabung(0, 0, 0, 1.92, 0.14, '#5d6b80', { r: 0.04 }); for(let i = 0; i < 12; i++) k.di(0, 0.135, 0, { ry: i / 12 * TAU }, () => k.kotak(0, 0, 0.86, 0.2, 0.014, 0.1, i % 2 ? KUNING : GELAP, { r: 0.003 }));
    const naik = s.akhir > 0.9 ? Math.pow(s.akhir - 0.9, 2.1) * 2.6 : 0, api = s.akhir > 0.35, g = api && !naik ? Math.sin(s.t * 70) * 0.02 : 0;
    k.kotak(-0.78, 0.1, -0.5, 0.16, 2.3, 0.16, MERAH, { r: 0.03 }); for(let i = 0; i < 5; i++) k.kotak(-0.78, 0.35 + i * 0.42, -0.5, 0.26, 0.05, 0.26, '#a5322d', { r: 0.015 }); if(!api) for(const y of [1.0, 1.75]) k.kotak(-0.5, y, -0.36, 0.52, 0.07, 0.1, BAJA2, { r: 0.02, ry: -0.5 });
    if(!naik) for(const [x, z] of [[-0.26, 0.26], [0.26, 0.26], [0.26, -0.26]]) k.kotak(x, 0.1, z, 0.1, 0.3, 0.1, BAJA2, { r: 0.02 });
    k.di(g, 0.36 + naik, 0, null, () => {
      const badan = s.usai('E') ? 1 : s.jalan && s.ada('A') && !s.usai('E') ? s.maju : 0;
      if(s.usai('H')){ k.tabung(0, 0, 0, 0.5, 0.24, '#8f6a4d', { tirus: 0.55, kilap: 0.7 }); for(let i = 0; i < 4; i++) k.di(0, 0.18, 0, { ry: i * Math.PI / 2 + 0.78 }, () => k.kotak(0, 0, 0.36, 0.06, 0.46, 0.26, MERAH, { r: 0.02 })); }
      if(badan > 0.02){ k.di(0, 0.22 + (1 - badan) * 1.4, 0, null, () => { k.tabung(0, 0, 0, 0.6, 1.0, PUTIH, { r: 0.03, kilap: 0.5 }); k.tabung(0, 0.12, 0, 0.615, 0.13, MERAH, { r: 0.01 }); k.tabung(0, 0.62, 0, 0.615, 0.09, '#2f568a', { r: 0.01 }); k.tabung(0, 0.42, 0.29, 0.2, 0.04, KACA, { rx: Math.PI / 2, kilap: 1 }); }); }
      if(s.usai('I')){ k.tabung(0, 1.22, 0, 0.6, 0.26, PUTIH, { r: 0.02, kilap: 0.5 }); k.tabung(0, 1.47, 0, 0.6, 0.5, MERAH, { tirus: 0.08, kilap: 0.6 }); }
      if(api){ const f = 0.7 + Math.random() * 0.5; k.tabung(0, -0.7 * f, 0, 0.12, 0.75 * f, '#ff9b3a', { tirus: 3.2, pijar: 2 }); k.tabung(0, -0.42 * f, 0, 0.08, 0.45 * f, '#fff0a0', { tirus: 3, pijar: 3 }); }
    });
    if(s.jalan && s.ada('D') && !s.usai('J')){ k.di(0.62, 0.4, 0.3, { rz: 0.9 }, () => k.tabung(0, 0, 0, 0.1, 0.5, BIRU, { r: 0.03 })); k.tabung(0.76, 0.14, 0.42, 0.3, 0.44, '#8fd0ea', { r: 0.09, kilap: 0.8 }); }
  },
  konsol(k, s){
    k.kotak(0, 0, 0, 0.94, 0.62, 1.94, '#39445c', { r: 0.07 }); k.kotak(-0.12, 0.56, 0, 0.66, 0.16, 1.88, '#4a5670', { r: 0.05, rz: 0.2 }); k.kotak(0.34, 0.6, 0, 0.12, 0.72, 1.84, GELAP, { r: 0.04 });
    for(const z of [-0.6, 0, 0.6]){ k.kotak(0.265, 0.74, z, 0.03, 0.46, 0.52, s.kerja || s.akhir ? '#4fb9ea' : '#28405e', { r: 0.02, pijar: s.kerja || s.akhir ? 0.6 : 0.15 }); for(let i = 0; i < 3; i++) k.kotak(0.245, 0.84 + i * 0.1, z, 0.012, 0.03, 0.2 + 0.12 * Math.sin(s.t * 3 + i + z * 5), '#ffffff', { r: 0.004, pijar: 0.4 }); }
    k.tabung(-0.2, 0.7, 0, 0.28, 0.05, KUNING, { rz: 0.2 }); k.tabung(-0.21, 0.74, 0, 0.19, 0.08, MERAH, { rz: 0.2, r: 0.03, pijar: s.kerja ? 0.9 : 0.25 }); for(let i = 0; i < 5; i++) for(const z of [-0.62, 0.62]) k.kotak(-0.1, 0.72, z + (i - 2) * 0.13, 0.09, 0.05, 0.08, [HIJAU, KUNING, BIRU, PUTIH, MERAH][i], { r: 0.015, rz: 0.2, pijar: 0.35 });
  },
};

/*
  Tinggi tempat barang ditaruh, dalam satuan petak. Alat yang tidak disebut
  memakai tinggi meja biasa. Nilai kedua menggeser barang ke arah depan.
*/
const TEMPAT = {
  oven: [1.09], bak: [0.76], cuci: [1.03], kering: [1.03], setrika: [0.76, 0.12], printer: [1.12], sinar: [0.82], mejaSablon: [0.74, 0.2], rak: [1.36], rakRobot: [0.3, 0.34], kardus: [1.17], wrap: [0.27], timbang: [0.4], dok: [0.14], amplas: [0.84], cat: [1.4],
  lampuKering: [0.55], pemanasBan: [1.18], pompa: [1.37], pcb: [0.84], laser: [0.82], solder: [1.13], laminator: [1.12], casing: [1.4], press: [1.7], las: [0.5, 0.1], bilikCatBesar: [1.46], ujiMesin: [0.66, 0.1], jok: [0.72, 0.1], angin: [0.84], mejaPoles: [0.48],
  lini: [1.0], roller: [0.3], printer3d: [0.36], tangki: [1.42], mejaGetar: [0.62], landasan: [0.16, 0.8], konsol: [0.72], mobilDepan: [0.5], mobilTengah: [0.78], mobilBelakang: [0.62], jahit: [0.82, 0.2], gergaji: [T + 0.02], komputer: [T + 0.02, 0.22], pemanggang: [1.12],
};
export const tempatBarang = (model) => { const t = TEMPAT[model] || [T + 0.02]; return { y: t[0], z: t[1] || 0 }; };

/* Perkakas di tangan karakter saat mengerjakan aktivitas tangan. */
export const PERKAKAS = {
  talenan: 'pisau', potong: 'pisau', mejaBusa: 'pisau', mejaAdonan: 'gilas', mejaHias: 'kuas', komputer: 'ketik', mejaMebel: 'palu', mejaMesin: 'kunci', mejaPendorong: 'kunci', mejaChip: 'obeng', mejaPonsel: 'obeng', mejaSatelit: 'obeng', mobilDepan: 'kunci', mobilTengah: 'kunci', lini: 'kunci', landasan: 'kunci', mejaPoles: 'lap', bak: 'lap', setrika: 'lap', konsol: 'ketik',
};
