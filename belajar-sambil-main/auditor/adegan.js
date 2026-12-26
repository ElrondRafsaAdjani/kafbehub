/*
  Pemutar scene: menata latar, menggerakkan tokoh, memindahkan kamera, dan
  menampilkan dialog satu per satu.

  Dialog tidak pernah maju sendiri. Pemain membaca dengan kecepatannya masing
  masing, lalu menekan layar, Spasi, atau Enter.
*/
import { Panggung } from './panggung.js';
import { LATAR, pesta } from './latar.js';
import { Pemeran, TOKOH } from './tokoh.js';
import * as Suara from './suara.js';

const halus = (x) => x * x * (3 - 2 * x);
const campur = (a, b, x) => a + (b - a) * x;

export class PemutarAdegan {
  // el: { kanvas, lokasi, kotak, nama, jabatan, teks, lanjut, lewati, tirai }
  constructor(el, saatBerat){
    this.el = el; this.saatBerat = saatBerat;
    this.g = new Panggung(el.kanvas);
    this.jalan = false;
    this.maju = () => {};
    // Jabatan yang berbeda dari bawaan tokohnya, misalnya karena sudah naik.
    this.jabatan = {};
    this.kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tekan = () => this.maju();
    el.kotak.addEventListener('click', tekan);
    el.kanvas.addEventListener('click', tekan);
    this.tombol = (e) => { if(this.jalan && [' ', 'Enter', 'ArrowRight'].includes(e.key) && !e.target.closest('button, input')){ e.preventDefault(); if(!e.repeat) this.maju(); } };
    addEventListener('keydown', this.tombol);
    el.lewati.addEventListener('click', () => { this.dilewati = true; this.maju(true); });
  }

  async putar(babak){
    this.dilewati = false; this.jalan = true;
    for(const b of babak){
      await this.tirai(true);
      if(this.dilewati) break;
      this.siapkanBabak(b);
      if(!this.berputar) this.mulaiBerputar();
      await this.tirai(false);
      for(const l of b.langkah){ if(this.dilewati) break; await this.ucapkan(l); }
    }
    await this.tirai(true);
    this.jalan = false; this.berputar = false;
    this.el.kotak.hidden = true; this.el.lokasi.hidden = true;
  }

  tirai(tutup){
    this.el.tirai.classList.toggle('tutup', tutup);
    return new Promise(r => setTimeout(r, this.dilewati ? 260 : 480));
  }

  siapkanBabak(b){
    const g = this.g;
    g.kosongkan(); g.merekamTetap = true;
    this.latar = LATAR[b.latar](g, b.opsi || {});
    g.merekamTetap = false;
    this.pemeran = {};
    const isi = { ...b.tokoh };
    if(b.opsi && b.opsi.burung) isi.burung = { di: 'burung' };
    for(const [id, awal] of Object.entries(isi)) this.pemeran[id] = new Pemeran(id, this.latar.titik[awal.di], awal);
    this.waktu = 0; this.sejakGong = 99; this.pesta = false;
    this.kamera = this.kameraDari = this.kameraKe = this.latar.lebar; this.lajuKamera = 1;
    this.el.kotak.hidden = true;
    this.el.lokasi.textContent = b.lokasi; this.el.lokasi.hidden = false;
    this.el.kanvas.setAttribute('aria-label', 'Scene: ' + b.lokasi);
    Suara.suasana(this.latar.bunyi);
  }

  pindahKamera(tujuan){
    let k = this.latar.lebar;
    const id = tujuan === 'burung' ? 'burung' : String(tujuan).startsWith('dekat:') ? tujuan.slice(6) : '';
    const p = this.pemeran[id];
    if(p){
      // Di kursi rapat kepala tokoh lebih tinggi, jadi kameranya ikut dinaikkan
      const y = p.tinggiMata + (p.duduk && !p.naik ? 0.5 : 0), jauh = p.data.burung ? 3.4 : 5.5, h = p.hadap + (p.hadap > 0 ? -0.34 : 0.34);
      k = { mata: [p.x + Math.sin(h) * jauh, y + 0.42 + p.naik, p.z + Math.cos(h) * jauh], sasaran: [p.x, y - (p.data.burung ? 0.35 : p.naik ? 0.3 : 0.62), p.z], fov: 0.72 };
    }
    this.kameraDari = this.kamera; this.kameraKe = k;
    // Dari dekat ke dekat dipotong langsung, supaya kamera tidak menembus orang.
    this.lajuKamera = this.kurangiGerak || (this.tadiDekat && p) ? 1 : 0;
    this.tadiDekat = !!p;
  }

  ucapkan(l){
    const p = this.pemeran[l.siapa], T = TOKOH[l.siapa], el = this.el;
    this.pindahKamera(l.k || 'lebar');
    for(const o of Object.values(this.pemeran)) o.bicara = false;
    if(p){ if(l.gerak) p.gerakNama = l.gerak; else if(['jelaskan', 'tunjuk', 'angkat'].includes(p.gerakNama)) p.gerakNama = 'diam'; p.wajah = l.wajah || 'diam'; p.bicara = true; }
    if(l.bunyi){ Suara.bunyi(l.bunyi); if(l.bunyi === 'gong') this.sejakGong = 0; }
    if(l.pesta) this.pesta = true;

    const jabatan = this.jabatan[l.siapa] || T.jabatan;
    el.nama.textContent = T.nama; el.jabatan.textContent = jabatan; el.jabatan.hidden = !jabatan;
    el.kotak.hidden = false; el.kotak.classList.remove('selesai');
    // Teks utuh dibaca pembaca layar, sedangkan huruf demi huruf hanya hiasan.
    el.teks.textContent = '';
    const tampil = document.createElement('span'), utuh = document.createElement('span');
    tampil.setAttribute('aria-hidden', 'true'); utuh.className = 'dba-baca'; utuh.textContent = l.teks;
    el.teks.append(tampil, utuh);

    return new Promise(selesai => {
      let i = 0, habis = false;
      const tuntas = () => { habis = true; clearInterval(jam); tampil.textContent = l.teks; if(p) p.bicara = false; el.kotak.classList.add('selesai'); };
      const jam = setInterval(() => {
        i += 1; tampil.textContent = l.teks.slice(0, i);
        if(i % 3 === 0 && /\p{L}/u.test(l.teks[i] || '')) Suara.gumam(T.nada);
        if(i >= l.teks.length) tuntas();
      }, this.kurangiGerak ? 4 : 24);
      this.maju = (paksa) => { if(paksa || habis){ clearInterval(jam); this.maju = () => {}; Suara.bunyi('klik'); selesai(); } else tuntas(); };
    });
  }

  mulaiBerputar(){
    this.berputar = true;
    let lalu = performance.now(), bingkai = 0, total = 0;
    const putar = (kini) => {
      if(!this.berputar) return;
      requestAnimationFrame(putar);
      const jeda = kini - lalu; lalu = kini;
      const dt = Math.min(0.05, jeda / 1000);
      this.gambar(dt);
      // Kualitas diturunkan bertahap kalau perangkatnya kewalahan.
      if(jeda < 400 && this.waktu > 1){
        total += jeda; bingkai++;
        if(bingkai === 45){
          const rata = total / 45; total = bingkai = 0;
          if(rata > 30 && this.g.skala > 0.5) this.g.skala *= 0.75;
          else if(rata > 34 && this.g.pakaiBayang) this.g.pakaiBayang = false;
          else if(rata > 55 && this.saatBerat){ this.saatBerat(); this.saatBerat = null; }
        }
      }
    };
    requestAnimationFrame(putar);
  }

  gambar(dt){
    this.waktu += dt; this.sejakGong += dt;
    const t = this.waktu, g = this.g;
    this.lajuKamera = Math.min(1, this.lajuKamera + dt / 1.1);
    const x = halus(this.lajuKamera), a = this.kameraDari, b = this.kameraKe, tiga = (m, n) => m.map((v, i) => campur(v, n[i], x));
    this.kamera = { mata: tiga(a.mata, b.mata), sasaran: tiga(a.sasaran, b.sasaran), fov: campur(a.fov, b.fov, x) };
    const ayun = this.kurangiGerak ? 0 : 1;
    const mata = [this.kamera.mata[0] + Math.sin(t * 0.32) * 0.16 * ayun, this.kamera.mata[1] + Math.sin(t * 0.45) * 0.07 * ayun, this.kamera.mata[2]];
    for(const p of Object.values(this.pemeran)) p.gambar(g, t, dt);
    if(this.latar.hidup) this.latar.hidup(g, t, this);
    if(this.pesta) pesta(g, t);
    g.bingkai({ ...this.kamera, mata }, this.latar.suasana);
  }
}
