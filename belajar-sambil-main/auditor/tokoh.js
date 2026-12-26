/*
  Tokoh di dalam scene. Badannya enam balok, sedangkan wajah dan bajunya
  gambar tempel. Tinggi orang dewasa sekitar 4 satuan.

  Seluruh nama dan perusahaan di game ini fiktif.
*/
import { ASAL, geser, putarX, putarY, putarZ } from './panggung.js';

const KULIT = { terang: '#e8b98f', sawo: '#c98f62', gelap: '#a86f47' };

export const TOKOH = {
  // Tokoh utama. Jabatannya naik mengikuti level stage, lihat main.js.
  adit: { nama: 'Adit', jabatan: 'Audit Intern', nada: 235, kulit: KULIT.sawo, rambut: ['pendek', '#241a16'], baju: { jas: '#20598a', kemeja: '#eef7f9', kartu: true }, celana: '#22304a' },
  ratna: { nama: 'Ratna', jabatan: 'Audit Manager', nada: 300, kulit: KULIT.sawo, rambut: ['kerudung', '#1f6f78'], baju: { jas: '#16294a', kemeja: '#e6f0f7', kartu: true }, celana: '#16294a' },
  bimo: { nama: 'Bimo', jabatan: 'Senior Auditor', nada: 175, kulit: KULIT.sawo, rambut: ['belah', '#2b1d17'], kacamata: true, baju: { kemeja: '#b7dae8', dasi: '#a5322d', kartu: true }, celana: '#3a3f4b' },
  surya: { nama: 'Surya', jabatan: 'Partner', nada: 125, kulit: KULIT.sawo, rambut: ['belah', '#b9bec6'], kumis: '#a9aeb6', baju: { jas: '#2b2f3a', kemeja: '#ffffff', dasi: '#20598a' }, celana: '#2b2f3a' },
  laras: { nama: 'Laras', jabatan: 'Pemilik Kedai Kopi Senja', nada: 320, kulit: KULIT.terang, rambut: ['bob', '#4a2c1d'], baju: { kemeja: '#f4e3c8', celemek: '#6b4226' }, celana: '#3a3f4b' },
  lestari: { nama: 'Lestari', jabatan: 'Direktur PT Roti Awan Pagi', nada: 290, kulit: KULIT.sawo, rambut: ['sanggul', '#2a1b16'], baju: { kemeja: '#f7d9dd', celemek: '#c4573f' }, celana: '#6d4a3a' },
  hendra: { nama: 'Hendra', jabatan: 'Analis Kredit Bank Cakrawala', nada: 160, kulit: KULIT.terang, rambut: ['pendek', '#1e1a1a'], kacamata: true, baju: { jas: '#35506b', kemeja: '#ffffff', dasi: '#8a5c06' }, celana: '#35506b' },
  darmawan: { nama: 'Darmawan', jabatan: 'Direktur Utama Kilat Elektro', nada: 130, kulit: KULIT.terang, rambut: ['tipis', '#6d6a68'], kumis: '#4b4644', baju: { jas: '#4b3b6b', kemeja: '#ffffff', dasi: '#f0b93d' }, celana: '#3c3056' },
  siska: { nama: 'Siska', jabatan: 'Direktur Keuangan Kilat Elektro', nada: 310, kulit: KULIT.terang, rambut: ['panjang', '#3a231a'], baju: { jas: '#a5322d', kemeja: '#fff4ee' }, celana: '#2a2a33' },
  wiratama: { nama: 'Wiratama', jabatan: 'Direktur Utama Lumbung Farma', nada: 115, kulit: KULIT.sawo, rambut: ['belah', '#5b5b61'], baju: { jas: '#17181f', kemeja: '#d9dde4', dasi: '#c9a227' }, celana: '#17181f' },
  felicia: { nama: 'Felicia', jabatan: 'Direktur Keuangan Lumbung Farma', nada: 285, kulit: KULIT.terang, rambut: ['bob', '#17120f'], kacamata: true, baju: { jas: '#33363f', kemeja: '#efe6f5' }, celana: '#33363f' },
  nadine: { nama: 'Nadine', jabatan: 'Direktur Investasi Grup Bahari', nada: 275, kulit: KULIT.gelap, rambut: ['panjang', '#1a1210'], baju: { jas: '#f2f4f6', kemeja: '#1f6f78' }, celana: '#dfe3e8' },
  polisi: { nama: 'Petugas', jabatan: 'Penyidik', nada: 140, kulit: KULIT.gelap, rambut: ['topi', '#3a2f22'], baju: { kemeja: '#8c7a5b', seragam: true }, celana: '#4a3d2c' },
  hakim: { nama: 'Hakim Ketua', jabatan: 'Pengadilan', nada: 120, kulit: KULIT.sawo, rambut: ['pendek', '#8d9097'], kacamata: true, baju: { toga: true, kemeja: '#17181f' }, celana: '#17181f' },
  hasan: { nama: 'Hasan', jabatan: 'Pemilik PT Kardus Rapi Sentosa', nada: 135, kulit: KULIT.sawo, rambut: ['tipis', '#c4c7cc'], kumis: '#b9bec6', baju: { kemeja: '#c98a4b' }, celana: '#3a3f4b' },
  nirmala: { nama: 'Nirmala', jabatan: 'Calon penerus PT Kardus Rapi Sentosa', nada: 305, kulit: KULIT.sawo, rambut: ['panjang', '#2a1b16'], baju: { jas: '#3f8a5c', kemeja: '#eef7f0' }, celana: '#2c3a33' },
  damar: { nama: 'Damar', jabatan: 'Pemilik Kopi Fajar', nada: 205, kulit: KULIT.sawo, rambut: ['pendek', '#2b1d17'], baju: { kemeja: '#f0b93d', celemek: '#22304a' }, celana: '#3a3f4b' },
  teguh: { nama: 'Teguh', jabatan: 'Direktur Utama Beton Cakra', nada: 128, kulit: KULIT.gelap, rambut: ['helm', '#ffffff'], kumis: '#2b1d17', baju: { rompi: '#e0712c', kemeja: '#dfe6ee' }, celana: '#4a4036' },
  intan: { nama: 'Intan', jabatan: 'Manajer Keuangan Beton Cakra', nada: 295, kulit: KULIT.sawo, rambut: ['kerudung', '#8a4b6b'], baju: { jas: '#59667a', kemeja: '#f4f6f8' }, celana: '#3a4252' },
  marlina: { nama: 'Marlina', jabatan: 'Panitia tender jembatan', nada: 270, kulit: KULIT.sawo, rambut: ['bob', '#3a231a'], kacamata: true, baju: { jas: '#22304a', kemeja: '#e6f0f7' }, celana: '#22304a' },
  reza: { nama: 'Reza', jabatan: 'Pendiri Lompat Belajar', nada: 215, kulit: KULIT.terang, rambut: ['belah', '#241a16'], baju: { hoodie: '#51379a', kemeja: '#51379a' }, celana: '#2f3b52' },
  tania: { nama: 'Tania', jabatan: 'Investor Angin Timur Ventures', nada: 285, kulit: KULIT.terang, rambut: ['panjang', '#5a3422'], baju: { jas: '#1f6f78', kemeja: '#f2f7f7' }, celana: '#24414a' },
  gunadi: { nama: 'Gunadi', jabatan: 'Direktur Utama Samudra Tekstil', nada: 122, kulit: KULIT.terang, rambut: ['belah', '#8d9097'], baju: { jas: '#5b2f3a', kemeja: '#ffffff', dasi: '#c9a227' }, celana: '#3a2028' },
  wulan: { nama: 'Wulan', jabatan: 'Pengawas pasar modal', nada: 280, kulit: KULIT.sawo, rambut: ['kerudung', '#d8c7a4'], baju: { jas: '#3a4252', kemeja: '#f4f6f8', kartu: true }, celana: '#3a4252' },
  bastian: { nama: 'Bastian', jabatan: 'Direktur Utama Tambang Arunika', nada: 118, kulit: KULIT.terang, rambut: ['belah', '#2b1d17'], baju: { jas: '#1d1f26', kemeja: '#e6e9ee', dasi: '#a5322d' }, celana: '#1d1f26' },
  kirana: { nama: 'Kirana', jabatan: 'Direktur Utama Bumi Selaras', nada: 278, kulit: KULIT.gelap, rambut: ['sanggul', '#17120f'], baju: { jas: '#c9d2da', kemeja: '#1f3a63' }, celana: '#8a97a6' },
  prakoso: { nama: 'Prakoso', jabatan: 'Jaksa penuntut', nada: 132, kulit: KULIT.sawo, rambut: ['pendek', '#241a16'], baju: { toga: true, kemeja: '#17181f' }, celana: '#17181f' },
  burung: { nama: 'Si Hantu Biru', jabatan: 'Pemandu', nada: 430, burung: true },
};

/* ---------- Gerak ----------
   [x lengan kiri, z lengan kiri, x lengan kanan, z lengan kanan, x badan, x kepala, ayun]
   Kiri dan kanan dilihat dari tokohnya. */
const GERAK = {
  diam: [0.04, 0.09, 0.04, 0.09, 0, 0, 0],
  jelaskan: [-0.85, 0.28, -1.05, 0.22, 0.02, 0, 0.22],
  tunjuk: [0.04, 0.1, -1.52, 0.02, 0.05, 0.02, 0.05],
  pikir: [-0.75, -0.55, -1.86, -0.3, 0.02, 0.06, 0.03],
  lipat: [-1.18, -0.72, -1.3, -0.66, 0, 0, 0.02],
  angkat: [-2.75, 0.32, -2.75, 0.32, -0.04, -0.12, 0.16],
  tepuk: [-1.35, -0.32, -1.35, -0.32, 0, 0, 0.2],
  jabat: [0.04, 0.1, -1.15, -0.12, 0.08, 0, 0.1],
  lesu: [0.12, 0.02, 0.12, 0.02, 0.14, 0.42, 0],
  ketik: [-1.12, -0.12, -1.12, -0.12, 0.05, 0.16, 0.07],
  borgol: [0.62, -0.42, 0.62, -0.42, 0.08, 0.16, 0],
};

export class Pemeran {
  constructor(id, tempat, awal = {}){
    this.id = id; this.data = TOKOH[id];
    Object.assign(this, { x: tempat.x, y: tempat.y || 0, z: tempat.z, hadap: tempat.h || 0, duduk: !!tempat.duduk, naik: tempat.naik || 0 });
    this.gerakNama = awal.gerak || 'diam';
    this.wajah = awal.wajah || 'diam';
    this.sikap = [...GERAK[this.gerakNama]];
    this.bicara = false;
    this.fase = [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 17;
  }
  get tinggiMata(){ return this.data.burung ? this.y + 0.75 : this.y + (this.duduk ? 2.72 : 3.42); }

  gambar(g, t, dt){
    if(this.data.burung) return gambarBurung(g, this, t);
    const D = this.data, sasaran = GERAK[this.gerakNama] || GERAK.diam, laju = 1 - Math.exp(-dt * 8);
    for(let i = 0; i < 7; i++) this.sikap[i] += (sasaran[i] - this.sikap[i]) * laju;
    const [axL, azL, axR, azR, badan, kepala, ayun] = this.sikap;
    const napas = Math.sin(t * 1.7 + this.fase) * 0.018;
    const cepat = this.gerakNama === 'tepuk' ? 15 : this.gerakNama === 'ketik' ? 12 : this.gerakNama === 'angkat' ? 7 : 4.2;
    const hidup = this.bicara || ['tepuk', 'ketik', 'angkat'].includes(this.gerakNama) ? 1 : 0.15;
    const a1 = Math.sin(t * cepat + this.fase) * ayun * hidup, a2 = Math.sin(t * cepat + this.fase + (this.gerakNama === 'tepuk' ? 0 : 1.9)) * ayun * hidup;
    const angguk = this.bicara ? Math.sin(t * 6.3 + this.fase) * 0.05 : 0;

    const alas = this.duduk ? 1.28 : 1.35;
    const akar = putarY(geser(ASAL, this.x, this.y, this.z), this.hadap);

    // Kaki
    for(const s of [-1, 1]){
      let m = geser(akar, s * 0.41, alas, 0);
      if(this.duduk) m = putarX(m, -1.52);
      g.kotakM(geser(m, 0, -0.6, 0), 0.76, 1.32, 0.8, D.celana, { r: 0.09 });
      g.kotakM(geser(m, 0, -1.27, 0.08), 0.78, 0.22, 0.98, '#1d1f26', { r: 0.08 });
    }
    // Badan
    const mBadan = putarX(geser(akar, 0, alas - 0.05, 0), badan), warnaBadan = D.baju.toga ? '#17181f' : D.baju.rompi ? D.baju.kemeja : D.baju.jas || D.baju.kemeja;
    g.kotakM(geser(mBadan, 0, 0.8 + napas, 0), 1.64, 1.6, 0.92, warnaBadan, { r: 0.12 });
    g.tempelM(geser(mBadan, 0, 0.8 + napas, 0.466), 1.58, 1.54, gambarBaju(g, this.id, D.baju));
    if(D.baju.celemek) g.kotakM(geser(mBadan, 0, -0.35, 0.44), 1.3, 0.9, 0.08, D.baju.celemek, { r: 0.03 });
    // Lengan
    for(const [s, ax, az] of [[1, axL + a1, azL + (this.gerakNama === 'tepuk' ? a1 : 0)], [-1, axR + a2, azR + (this.gerakNama === 'tepuk' ? a1 : 0)]]){
      const m = putarZ(putarX(geser(mBadan, s * 1.1, 1.42 + napas, 0), ax), s * az);
      g.kotakM(geser(m, 0, -0.55, 0), 0.56, 1.3, 0.62, warnaBadan, { r: 0.12 });
      g.kotakM(geser(m, 0, -1.3, 0), 0.5, 0.36, 0.54, D.kulit, { r: 0.13 });
    }
    // Kepala
    const mKepala = putarX(putarY(geser(mBadan, 0, 1.62 + napas, 0), Math.sin(t * 0.5 + this.fase) * 0.07), kepala + angguk);
    g.kotakM(geser(mKepala, 0, 0.06, 0), 0.5, 0.26, 0.5, D.kulit, { r: 0.08 });
    g.kotakM(geser(mKepala, 0, 0.72, 0), 1.2, 1.14, 1.1, D.kulit, { r: 0.2 });
    const kedip = (t + this.fase * 0.37) % 3.9 < 0.13;
    const mulut = this.bicara && Math.sin(t * 17 + this.fase) > -0.1;
    g.tempelM(geser(mKepala, 0, 0.7, 0.556), 1.1, 1.06, gambarWajah(g, D, this.wajah, kedip, mulut));
    gambarRambut(g, mKepala, ...D.rambut);
  }
}

function gambarRambut(g, m, model, w){
  const k = (x, y, z, a, b, c, r = 0.12) => g.kotakM(geser(m, x, y, z), a, b, c, w, { r });
  if(model === 'kerudung'){
    // Bagian depannya sedikit di belakang wajah, supaya terbaca sebagai kain
    // yang mengikuti kepala dan bukan bingkai kotak.
    k(0, 0.78, -0.12, 1.34, 1.36, 1.08, 0.34); k(0, 1.22, 0.1, 1.24, 0.3, 0.94, 0.15);
    k(0, 0.1, 0.06, 1.2, 0.4, 1.04, 0.19); k(0, -0.1, 0.04, 1.56, 0.42, 1.08, 0.2); k(0.1, -0.36, 0.44, 0.86, 0.5, 0.18, 0.08);
    return;
  }
  if(model === 'topi'){
    k(0, 1.36, 0, 1.38, 0.36, 1.3, 0.12); k(0, 1.2, 0.72, 1.18, 0.1, 0.42, 0.05); k(0, 1.05, -0.5, 1.24, 0.4, 0.2);
    g.kotakM(geser(m, 0, 1.38, 0.66), 0.26, 0.24, 0.06, '#f0b93d', { r: 0.03 });
    return;
  }
  if(model === 'helm'){
    k(0, 1.3, -0.02, 1.4, 0.52, 1.34, 0.24); k(0, 1.1, 0.16, 1.48, 0.1, 1.62, 0.05); k(0, 1.58, -0.02, 0.3, 0.14, 1.1, 0.06);
    g.kotakM(geser(m, 0, 0.94, -0.5), 1.24, 0.4, 0.18, '#241a16', { r: 0.07 });
    return;
  }
  if(model === 'tipis'){
    k(-0.6, 0.86, -0.12, 0.14, 0.5, 0.8, 0.06); k(0.6, 0.86, -0.12, 0.14, 0.5, 0.8, 0.06); k(0, 0.86, -0.54, 1.22, 0.56, 0.14, 0.06);
    return;
  }
  // Model lain berbagi rambut atas, samping, dan belakang yang sama.
  k(0, 1.3, -0.03, 1.32, 0.3, 1.22, 0.14); k(0, 0.95, -0.53, 1.3, 0.8, 0.22);
  k(-0.61, 1.02, -0.16, 0.16, 0.5, 0.86, 0.07); k(0.61, 1.02, -0.16, 0.16, 0.5, 0.86, 0.07);
  if(model === 'belah') g.kotakM(putarZ(geser(m, 0.16, 1.26, 0.52), -0.12), 0.98, 0.26, 0.24, w, { r: 0.1 });
  if(model === 'pendek') k(0, 1.24, 0.52, 1.24, 0.2, 0.18, 0.08);
  if(model === 'bob' || model === 'panjang' || model === 'sanggul') k(0, 1.18, 0.53, 1.26, 0.26, 0.2, 0.09);
  if(model === 'bob'){ k(-0.66, 0.66, -0.06, 0.2, 1.05, 1.06, 0.09); k(0.66, 0.66, -0.06, 0.2, 1.05, 1.06, 0.09); k(0, 0.6, -0.56, 1.36, 1.1, 0.26); }
  if(model === 'panjang'){ k(-0.66, 0.45, -0.12, 0.2, 1.45, 0.92, 0.09); k(0.66, 0.45, -0.12, 0.2, 1.45, 0.92, 0.09); k(0, 0.12, -0.58, 1.36, 2.0, 0.28); }
  if(model === 'sanggul') k(0, 1.42, -0.56, 0.62, 0.62, 0.56, 0.26);
}

function gambarBurung(g, p, t){
  const lompat = p.bicara ? Math.abs(Math.sin(t * 7)) * 0.1 : 0;
  const m = putarY(geser(ASAL, p.x, p.y + lompat, p.z), p.hadap + Math.sin(t * 0.9) * 0.12);
  const k = (x, y, z, w, h, d, warna, r = 0.1) => g.kotakM(geser(m, x, y, z), w, h, d, warna, { r });
  k(0, 0.58, 0, 1, 1.06, 0.8, '#b7dae8', 0.3); k(0, 0.42, 0.36, 0.62, 0.62, 0.14, '#eef7f9', 0.07);
  for(const s of [-1, 1]){
    g.kotakM(putarZ(geser(m, s * 0.54, 0.5, 0), s * (0.14 + (p.bicara ? Math.abs(Math.sin(t * 9)) * 0.5 : 0))), 0.16, 0.68, 0.5, '#1f3a63', { r: 0.07 });
    k(s * 0.34, 1.16, 0, 0.2, 0.28, 0.2, '#1f3a63', 0.05);
    k(s * 0.23, 0.82, 0.4, 0.42, 0.42, 0.1, '#1f3a63', 0.05); k(s * 0.23, 0.82, 0.44, 0.35, 0.35, 0.1, '#cfe7f0', 0.05);
    k(s * 0.21, 0.82, 0.49, 0.2, (t + 1) % 3.4 < 0.13 ? 0.03 : 0.22, 0.08, '#16294a', 0.04);
    k(s * 0.2, 0.03, 0.14, 0.2, 0.08, 0.3, '#f0b93d', 0.03);
  }
  k(0, 0.68, 0.5, 0.13, 0.17, 0.14, '#f0b93d', 0.04);
}

/* ---------- Wajah ---------- */
function gambarWajah(g, D, wajah, kedip, mulut){
  const nama = ['wajah', D.nama, wajah, kedip, mulut].join('|');
  return g.gambar2D(nama, 192, 192, (c) => {
    const tinta = '#2a1c18';
    c.lineCap = 'round'; c.lineJoin = 'round';
    const garis = (warna, tebal, isi) => { c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath(); isi(); c.stroke(); };
    // Alis: [ujung luar, ujung dalam]
    const alis = { diam: [62, 62], senyum: [60, 58], cemas: [66, 52], marah: [52, 68], kaget: [44, 44], heran: [60, 60] }[wajah] || [62, 62];
    for(const s of [-1, 1]){
      const luar = 96 + s * 66, dalam = 96 + s * 26, naik = wajah === 'heran' && s > 0 ? 14 : 0;
      garis(D.rambut[0] === 'kerudung' ? tinta : (['#b9bec6', '#c4c7cc'].includes(D.rambut[1]) ? '#8d9097' : tinta), 8, () => { c.moveTo(luar, alis[0] - naik); c.lineTo(dalam, alis[1] - naik); });
      const x = 96 + s * 44, y = 94;
      if(kedip) garis(tinta, 7, () => { c.moveTo(x - 14, y); c.lineTo(x + 14, y); });
      else if(wajah === 'senyum') garis(tinta, 9, () => c.arc(x, y + 6, 13, Math.PI * 1.08, Math.PI * 1.92));
      else {
        const b = wajah === 'kaget' ? 1.22 : 1;
        c.fillStyle = tinta; c.beginPath(); c.ellipse(x, y, 11.5 * b, 15.5 * b, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 4, y - 6, 4.4, 0, 7); c.fill();
      }
    }
    if(D.kacamata){
      for(const s of [-1, 1]) garis('#1d2a3a', 6, () => c.roundRect(96 + s * 44 - 27, 70, 54, 48, 14));
      garis('#1d2a3a', 6, () => { c.moveTo(79, 90); c.lineTo(113, 90); });
    }
    if(D.kumis){ c.fillStyle = D.kumis; c.beginPath(); c.roundRect(62, 126, 68, 13, 6); c.fill(); }
    const y = 148;
    if(mulut){
      c.fillStyle = '#6d2a24'; c.beginPath();
      c.ellipse(96, y, wajah === 'kaget' ? 13 : 19, wajah === 'kaget' ? 15 : 11, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.fillRect(84, y - 10, 24, 5);
    } else if(wajah === 'senyum') garis(tinta, 7, () => c.arc(96, y - 14, 24, Math.PI * 0.18, Math.PI * 0.82));
    else if(wajah === 'cemas' || wajah === 'marah') garis(tinta, 7, () => c.arc(96, y + 18, 20, Math.PI * 1.22, Math.PI * 1.78));
    else if(wajah === 'kaget') { c.fillStyle = '#6d2a24'; c.beginPath(); c.ellipse(96, y, 10, 13, 0, 0, 7); c.fill(); }
    else garis(tinta, 7, () => { c.moveTo(80, y); c.lineTo(wajah === 'heran' ? 108 : 112, y - (wajah === 'heran' ? 5 : 0)); });
    if(wajah === 'senyum'){ c.fillStyle = 'rgba(214,92,74,0.28)'; for(const s of [-1, 1]){ c.beginPath(); c.ellipse(96 + s * 66, 124, 14, 9, 0, 0, 7); c.fill(); } }
  });
}

/* ---------- Baju ---------- */
function gambarBaju(g, id, B){
  return g.gambar2D('baju|' + id, 192, 192, (c, w, h) => {
    const bidang = (warna, ...t) => { c.fillStyle = warna; c.beginPath(); t.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
    c.fillStyle = B.toga ? '#17181f' : B.jas || B.kemeja; c.beginPath(); c.roundRect(0, 0, w, h, 12); c.fill();
    if(B.toga){
      bidang('#8f1f24', [0, 0], [34, 0], [46, h], [0, h]); bidang('#8f1f24', [w, 0], [w - 34, 0], [w - 46, h], [w, h]);
      bidang('#ffffff', [74, 0], [118, 0], [126, 84], [66, 84]); c.fillStyle = '#dfe3e8'; c.fillRect(94, 8, 4, 74);
      return;
    }
    if(B.jas){
      bidang(B.kemeja, [56, 0], [136, 0], [100, 150], [92, 150]);
      c.globalAlpha = 0.22; bidang('#000000', [44, 0], [58, 0], [94, 150], [70, 104], [54, 92], [60, 78]); bidang('#000000', [148, 0], [134, 0], [98, 150], [122, 104], [138, 92], [132, 78]); c.globalAlpha = 1;
      c.fillStyle = 'rgba(0,0,0,0.4)'; for(const y of [160, 178]){ c.beginPath(); c.arc(96, y, 4, 0, 7); c.fill(); }
    } else {
      bidang('rgba(0,0,0,0.12)', [66, 0], [96, 26], [84, 40], [54, 10]); bidang('rgba(0,0,0,0.12)', [126, 0], [96, 26], [108, 40], [138, 10]);
      c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(94, 26, 3, h);
    }
    if(B.rompi){
      bidang(B.rompi, [0, 0], [70, 0], [84, 60], [84, h], [0, h]); bidang(B.rompi, [w, 0], [w - 70, 0], [w - 84, 60], [w - 84, h], [w, h]);
      c.fillStyle = '#f4f1c9'; c.fillRect(0, 96, 84, 16); c.fillRect(w - 84, 96, 84, 16); c.fillRect(24, 0, 14, h); c.fillRect(w - 38, 0, 14, h);
    }
    if(B.hoodie){
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(96, 4, 58, 26, 0, 0, 7); c.fill(); c.beginPath(); c.roundRect(44, 118, 104, 54, 14); c.fill();
      c.strokeStyle = '#f4f6f8'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(78, 24); c.lineTo(76, 74); c.moveTo(114, 24); c.lineTo(116, 74); c.stroke();
    }
    if(B.dasi){ bidang(B.dasi, [84, 0], [108, 0], [103, 22], [89, 22]); bidang(B.dasi, [89, 22], [103, 22], [112, 118], [96, 138], [80, 118]); }
    if(B.celemek){ c.fillStyle = B.celemek; c.beginPath(); c.roundRect(34, 52, 124, 160, 14); c.fill(); c.fillRect(44, 0, 10, 60); c.fillRect(138, 0, 10, 60); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(64, 118, 64, 6); }
    if(B.seragam){ c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(26, 58, 48, 40); c.fillRect(118, 58, 48, 40); c.fillStyle = '#f0b93d'; c.beginPath(); c.arc(142, 48, 10, 0, 7); c.fill(); c.fillStyle = '#2a2219'; c.fillRect(0, 168, w, 24); c.fillStyle = '#f0b93d'; c.fillRect(84, 170, 24, 20); }
    if(B.kartu){
      c.strokeStyle = '#f0b93d'; c.lineWidth = 6; c.beginPath(); c.moveTo(58, 0); c.lineTo(112, 98); c.moveTo(140, 0); c.lineTo(118, 98); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(92, 96, 46, 58, 6); c.fill(); c.fillStyle = '#20598a'; c.fillRect(92, 100, 46, 12);
      c.fillStyle = '#b7dae8'; c.fillRect(103, 118, 24, 20); c.fillStyle = '#8a97a6'; c.fillRect(100, 143, 30, 4);
    }
  });
}
