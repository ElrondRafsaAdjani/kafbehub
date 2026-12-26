/*
  Burung hantu biru KAFBE versi 3D. Bentuk dan warnanya mengikuti maskot KAFBE: badan
  bulat biru muda, sayap biru tua sebagai tangan, mata besar, dan paruh emas.

  Seluruh gerakannya dihitung dari keadaan karakter saat itu juga, tanpa berkas
  animasi: badan memantul saat berjalan, condong saat berlari, dan sayapnya
  mengikuti pekerjaan yang sedang dilakukan.
*/
import { gambarBarang } from './barang.js';

const BADAN = '#a6d2e6', PERUT = '#eef7f9', TUA = '#1f3a63', PUPIL = '#16294a', MUKA = '#d3eaf3', EMAS = '#f0b93d', PUTIH = '#f6f4ee', MERAH = '#dd4b3e';

const TOPI = {
  koki(k){ k.tabung(0, 0, 0, 0.36, 0.1, PUTIH, { r: 0.02 }); for(const [x, z] of [[-0.09, 0.04], [0.09, 0.04], [0, -0.08]]) k.bola(x, 0.19, z, 0.27, 0.24, 0.27, '#ffffff'); k.bola(0, 0.25, 0.01, 0.26, 0.2, 0.26, '#ffffff'); },
  roti(k){ k.tabung(0, 0, 0, 0.38, 0.07, '#f0a7b5', { r: 0.02 }); k.bola(0, 0.09, 0, 0.46, 0.2, 0.46, '#fbd5dc'); k.bola(0.02, 0.19, 0, 0.07, 0.07, 0.07, '#f0a7b5'); },
  bando(k){ k.cincin(0, 0.0, 0.0, 0.42, 0.07, '#ee7f36'); k.kotak(-0.08, 0.02, 0.17, 0.13, 0.11, 0.05, '#ee7f36', { r: 0.03, rz: 0.6 }); k.kotak(0.08, 0.02, 0.17, 0.13, 0.11, 0.05, '#ee7f36', { r: 0.03, rz: -0.6 }); },
  baret(k){ k.di(0.03, 0.02, 0, { rz: -0.22 }, () => { k.tabung(0, -0.03, 0, 0.36, 0.06, '#7a3f9c', { r: 0.02 }); k.bola(0.04, 0.06, 0, 0.52, 0.16, 0.48, '#8d4fb0'); k.tabung(0.04, 0.12, 0, 0.04, 0.08, '#7a3f9c'); }); },
  pet(k){ k.bola(0, 0.02, 0, 0.44, 0.3, 0.44, '#3f8fcb'); k.kotak(0, -0.01, 0.24, 0.3, 0.035, 0.17, '#2f6fa3', { r: 0.016, rx: -0.12 }); k.bola(0, 0.17, 0, 0.05, 0.04, 0.05, EMAS); },
  helm(k){ k.bola(0, 0.02, 0, 0.5, 0.38, 0.52, EMAS, { kilap: 0.6 }); k.tabung(0, -0.05, 0.03, 0.56, 0.05, EMAS, { r: 0.02 }); k.bola(0, 0.03, 0, 0.09, 0.42, 0.54, '#d99a1c'); },
  balap(k){ k.bola(0, -0.02, -0.03, 0.56, 0.46, 0.52, MERAH, { kilap: 0.8 }); k.bola(0, -0.01, -0.03, 0.12, 0.49, 0.55, PUTIH); k.kotak(0, -0.02, 0.22, 0.42, 0.06, 0.1, PUPIL, { r: 0.025, kilap: 1 }); },
  bersih(k){ k.bola(0, -0.01, -0.02, 0.52, 0.34, 0.5, '#f4f8fb'); k.cincin(0, -0.03, -0.02, 0.5, 0.06, '#8fd0ea'); },
  antariksa(k){ k.bola(0, 0.0, -0.04, 0.58, 0.44, 0.54, '#f4f8fb', { kilap: 0.6 }); k.cincin(0, -0.03, 0, 0.56, 0.07, '#ee7f36'); k.tabung(0.24, 0.05, -0.05, 0.03, 0.24, '#93a1b0'); k.bola(0.24, 0.3, -0.05, 0.07, 0.07, 0.07, MERAH, { pijar: 0.8 }); },
};

const PEGANGAN = {
  pisau(k){ k.kotak(0, -0.02, 0, 0.05, 0.05, 0.14, '#7a4a2a', { r: 0.02 }); k.kotak(0, -0.05, 0.18, 0.025, 0.12, 0.26, '#dfe7ee', { r: 0.01, kilap: 1 }); },
  palu(k){ k.kotak(0, 0, 0.12, 0.05, 0.05, 0.34, '#a86f38', { r: 0.02 }); k.kotak(0, -0.03, 0.3, 0.1, 0.17, 0.11, '#93a1b0', { r: 0.03, kilap: 0.7 }); },
  kunci(k){ k.kotak(0, 0, 0.12, 0.05, 0.04, 0.3, '#c3cdd7', { r: 0.015, kilap: 1 }); k.cincin(0, 0.02, 0.3, 0.14, 0.045, '#c3cdd7'); },
  obeng(k){ k.kotak(0, 0, 0.03, 0.07, 0.07, 0.16, MERAH, { r: 0.03 }); k.kotak(0, 0.02, 0.2, 0.025, 0.025, 0.2, '#c3cdd7', { r: 0.008, kilap: 1 }); },
  kuas(k){ k.kotak(0, 0, 0.05, 0.05, 0.05, 0.2, '#c98d4f', { r: 0.02 }); k.kotak(0, -0.01, 0.2, 0.08, 0.06, 0.12, '#fffaf0', { r: 0.02 }); },
  lap(k){ k.kotak(0, -0.05, 0.06, 0.24, 0.05, 0.18, '#ffe08a', { r: 0.02 }); },
};

/*
  t          waktu, untuk animasi
  p.arah     arah hadap
  p.laju     kecepatan sekarang
  p.langkah  fase langkah, dihitung dunia.js dari jarak yang sudah ditempuh
  p.gepeng   pantulan badan saat mendarat, mengambil, atau menaruh barang
  p.alat     perkakas saat bekerja, atau null
  p.senang   detik sejak menang
*/
export function gambarTokoh(k, p, t){
  const lari = Math.min(1, p.laju / 4.5), f = p.langkah, loncat = p.senang ? Math.abs(Math.sin(p.senang * 6)) * 0.28 : 0;
  const naik = Math.abs(Math.sin(f)) * 0.085 * lari + loncat, goyang = Math.sin(f) * 0.13 * lari, napas = Math.sin(t * 2.6) * 0.012 * (1 - lari);
  const tekan = p.gepeng || 0, sy = 1 + napas - tekan * 0.22 + Math.abs(Math.sin(f)) * 0.05 * lari, sx = 1 - napas * 0.6 + tekan * 0.16;
  const kerja = !!p.kerja, irama = t * (p.alat === 'pisau' ? 15 : p.alat === 'ketik' ? 20 : 10);

  k.di(p.x, 0, p.z, { ry: p.arah + (p.senang ? Math.sin(p.senang * 3) * 0.5 : 0) }, () => {
    // Kaki melangkah bergantian di bawah badan yang memantul.
    for(const s of [-1, 1]){
      const g = Math.sin(f + (s > 0 ? Math.PI : 0)) * 0.15 * lari;
      k.bola(s * 0.12, 0.045 + loncat + Math.max(0, Math.cos(f + (s > 0 ? Math.PI : 0))) * 0.07 * lari, 0.05 + g, 0.15, 0.09, 0.22, EMAS);
    }
    k.di(0, naik, 0, { rx: lari * 0.16 + (kerja ? 0.13 + Math.sin(irama) * 0.025 : 0), rz: goyang, sx, sy, sz: sx }, () => {
      k.bola(0, 0.45, 0, 0.66, 0.76, 0.6, BADAN);
      k.bola(0, 0.35, 0.09, 0.46, 0.5, 0.47, PERUT);
      for(const [x, y] of [[-0.09, 0.4], [0.09, 0.4], [0, 0.31], [-0.1, 0.23], [0.1, 0.23]]) k.bola(x, y, 0.3 - Math.abs(y - 0.35) * 0.22, 0.07, 0.035, 0.03, '#a9c8d8');
      k.bola(0, 0.3, -0.27, 0.2, 0.12, 0.2, TUA, { rx: 0.5 });

      // Muka
      const kedip = (t % 3.7) < 0.13 || p.senang && Math.sin(p.senang * 6) > 0.55 ? 0.12 : 1;
      for(const s of [-1, 1]) k.di(s * 0.142, 0.6, 0.215, { ry: s * 0.3, rx: -0.1 }, () => {
        k.bola(0, 0, 0, 0.32, 0.32, 0.14, TUA); k.bola(0, 0, 0.022, 0.285, 0.285, 0.135, MUKA);
        k.bola(-s * 0.012, 0, 0.068, 0.2, 0.2 * kedip, 0.1, PUPIL, { kilap: 0.6 });
        if(kedip === 1){ k.bola(-0.042, 0.044, 0.108, 0.062, 0.062, 0.03, '#ffffff', { pijar: 0.5 }); k.bola(0.034, -0.038, 0.112, 0.03, 0.03, 0.02, '#ffffff', { pijar: 0.4 }); }
      });
      k.di(0, 0.53, 0.3, { rx: 1.15 }, () => k.tabung(0, 0, 0, 0.12, 0.15, EMAS, { tirus: 0.12, r: 0.02 }));
      // Jambul telinga berbentuk segitiga pendek seperti maskot, ujungnya tumpul.
      for(const s of [-1, 1]) k.di(s * 0.2, 0.74, 0.0, { rz: -s * 0.36 }, () => { k.tabung(0, 0, 0, 0.19, 0.15, TUA, { tirus: 0.46, d: 0.15, r: 0.02 }); k.bola(0, 0.143, 0, 0.092, 0.08, 0.074, TUA); });
      k.di(0, 0.815, -0.01, { rx: -0.08 }, () => (TOPI[p.topi] || TOPI.pet)(k));

      // Sayap sebagai tangan
      const bawa = !!p.barang;
      for(const s of [-1, 1]){
        let x = s * 0.345, y = 0.42, z = 0, rx = Math.sin(f + (s > 0 ? 0 : Math.PI)) * 0.8 * lari, rz = s * (0.32 + lari * 0.25), alat = null;
        if(p.senang){ y = 0.62; rz = s * (2.3 + Math.sin(p.senang * 12) * 0.3); }
        else if(bawa){ x = s * 0.25; y = 0.4; z = 0.24; rx = -1.15; rz = -s * 0.2; }
        else if(kerja){
          const g = Math.sin(irama + (p.alat === 'ketik' || p.alat === 'gilas' ? (s > 0 ? Math.PI : 0) : 0));
          x = s * 0.21; y = 0.5; z = 0.25; rx = -1.35; rz = -s * 0.15;
          if(p.alat === 'ketik') y += g * 0.05;
          else if(p.alat === 'gilas') z += Math.sin(t * 6) * 0.1;
          else if(p.alat === 'lap'){ x += Math.sin(t * 7) * 0.1; z += Math.cos(t * 7) * 0.05; }
          else if(s > 0){ y += 0.09 + g * 0.11; rx += g * 0.45; }
          if(s > 0) alat = PEGANGAN[p.alat] || null;
        }
        k.di(x, y, z, { rx, rz }, () => k.bola(0, -0.1, 0, 0.15, 0.34, 0.24, TUA));
        if(alat) k.di(x * 0.8, y + 0.04, z + 0.2, { rx: 0.25 + Math.sin(irama) * 0.35 }, () => alat(k));
      }
      if(bawa) gambarBarang(k, p.barang, 0, 0.36 + Math.abs(Math.sin(f)) * 0.03 * lari, 0.5, { s: 0.92 + tekan * 0.25 });
    });
  });
}
