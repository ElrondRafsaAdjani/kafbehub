/*
  Mesin permainan Serve Please!: karakter, aktivitas, dan barang yang diantar.

  Tidak ada tampilan di sini. Dunia 3D dan HUD hanya membaca keadaannya, lalu
  memutar suara dan efek dari daftar peristiwa. Karena itu permainan yang sama
  bisa dijalankan skrip pemeriksa tanpa browser.

  STATUS AKTIVITAS

    kunci    aktivitas syaratnya belum selesai
    antar    syaratnya selesai, tetapi barangnya belum sampai di alat ini
    antre    alatnya sedang dipakai aktivitas lain
    siap     tinggal dikerjakan
    jalan    sedang berlangsung
    jeda     pekerjaan tangan yang ditinggalkan, kemajuannya tetap tersimpan
    selesai

  TEMPAT BARANG:  belum, siap, tangan, tiba

  Barang tidak bisa dilepas di lantai. Dulu bisa, dan pemain sering menjatuhkannya
  tanpa sengaja karena menekan Space sedikit sebelum sampai di alat tujuan.
*/
import { hitungCPM } from './cpm.js';
import { tapak, daftarBarang, sisiDepan, ARAH } from './tata.js';

export const LAJU = 4.5;
export const JARI = 0.29;
const JANGKAUAN = 0.62;
// Alat tidak bisa dipakai saat dibelakangi. Dari samping masih boleh, karena
// karakter sering meluncur sedikit melewati alat sebelum berhenti.
const HADAP = -0.1;
// Tombol yang ditekan sedikit terlalu cepat tetap dijalankan begitu karakter
// sampai di alat, asalkan masih dalam waktu ini.
const TUNDA = 0.25;

export class Simulasi {
  constructor(stage, layout){
    this.stage = stage;
    this.cpm = hitungCPM(stage.aktivitas);
    this.waktu = 0; this.tamat = false; this.peristiwa = []; this.tunda = null;
    this.alat = new Map();
    for(const a of stage.alat) if(a.tetap || layout[a.id]) this.alat.set(a.id, { ...a, kotak: tapak(a, layout[a.id]), putar: (a.tetap || layout[a.id])[2] || 0, sisi: sisiDepan(a, layout[a.id]) });
    this.akt = new Map(stage.aktivitas.map(a => [a.id, { ...a, status: 'kunci', maju: 0, mulai: null, usai: null }]));
    this.barang = daftarBarang(stage).map(t => ({ ...t, status: 'belum' }));
    this.pemain = { x: stage.mulai[0] + 0.5, z: stage.mulai[1] + 0.5, arah: 0, laju: 0, vx: 0, vz: 0, pegang: null, kerja: null, tahan: 0 };
    // Bahan halaman hasil: ke mana saja waktunya habis, dan jejak langkahnya.
    this.catatan = { kerja: 0, bawa: 0, kosong: 0, tunggu: 0, jarak: 0, jejak: [[this.pemain.x, this.pemain.z, 0]] };
    this.segarkan();
  }

  catat(jenis, isi = {}){ this.peristiwa.push({ jenis, ...isi }); }
  ambilPeristiwa(){ const p = this.peristiwa; this.peristiwa = []; return p; }

  /* ---------- Status ---------- */

  segarkan(){
    for(const a of this.akt.values()){
      if(['jalan', 'jeda', 'selesai'].includes(a.status)) continue;
      const lama = a.status;
      if(a.syarat.some(s => this.akt.get(s).status !== 'selesai')) a.status = 'kunci';
      else if(this.barang.some(t => t.untuk.includes(a.id) && t.status !== 'tiba')) a.status = 'antar';
      else if([...this.akt.values()].some(b => b.alat === a.alat && (b.status === 'jalan' || b.status === 'jeda'))) a.status = 'antre';
      else a.status = 'siap';
      if(a.status === 'siap' && lama !== 'siap') this.catat('siap', { akt: a.id });
    }
  }
  mendesak(a){ return this.cpm.h[a.id].ls; }
  mendesakBarang(t){ return Math.min(...t.untuk.map(id => this.cpm.h[id].ls)); }

  /* ---------- Alat di depan karakter ---------- */

  /*
    Di sudut antara dua alat, yang menang adalah alat yang dihadapi. Alat yang
    memang dituju barang di tangan, atau yang sedang bisa dikerjakan, diberi
    sedikit keunggulan supaya pemain tidak perlu berdiri terlalu tepat.
  */
  berguna(a){
    const t = this.pemain.pegang;
    if(t) return t.ke === a.id ? 0.4 : 0;
    return this.barang.some(b => b.dari === a.id && b.status === 'siap') || [...this.akt.values()].some(b => b.alat === a.id && (b.status === 'siap' || b.status === 'jeda')) ? 0.2 : 0;
  }
  // Apakah karakter berdiri di salah satu sisi depan alat.
  diDepan(a){
    const p = this.pemain, k = a.kotak, L = 0.2;
    return a.sisi.some(s => { const [dx, dz] = ARAH[s]; return dz ? (dz > 0 ? p.z >= k.z + k.d : p.z <= k.z) && p.x > k.x - L && p.x < k.x + k.w + L : (dx > 0 ? p.x >= k.x + k.w : p.x <= k.x) && p.z > k.z - L && p.z < k.z + k.d + L; });
  }
  // salahSisi true mencari alat yang didekati dari samping atau belakang.
  alatDekat(salahSisi = false){
    const p = this.pemain, hx = Math.sin(p.arah), hz = Math.cos(p.arah);
    let pilih = null, nilai = Infinity;
    for(const a of this.alat.values()){
      const k = a.kotak, x = Math.max(k.x, Math.min(k.x + k.w, p.x)), z = Math.max(k.z, Math.min(k.z + k.d, p.z));
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
      const hadap = d > 0.001 ? (dx * hx + dz * hz) / d : 1;
      if(d > JANGKAUAN || hadap < (salahSisi ? 0.6 : HADAP) || this.diDepan(a) === salahSisi) continue;
      const n = d + 0.42 * (1 - hadap) - this.berguna(a);
      if(n < nilai){ nilai = n; pilih = a; }
    }
    return pilih;
  }
  // Alat yang berguna saat ini, tetapi sedang didekati bukan dari depannya.
  perluDiputari(){ const a = this.alatDekat(true); return a && this.berguna(a) ? a : null; }

  /*
    Apa saja yang bisa dilakukan sekarang. Dipakai tombol aksi maupun petunjuk
    di layar, jadi keduanya tidak mungkin berbeda.
  */
  pilihan(){
    const p = this.pemain, alat = this.alatDekat();
    if(p.kerja) return { alat, ambil: null, kerja: null };
    if(p.pegang){
      const t = p.pegang;
      if(alat && t.ke === alat.id) return { alat, ambil: { jenis: 'taruh', barang: t }, kerja: null };
      if(alat && t.dari === alat.id) return { alat, ambil: { jenis: 'kembalikan', barang: t }, kerja: null };
      return { alat, ambil: null, kerja: null, salah: t, putari: alat ? null : this.perluDiputari() };
    }
    if(!alat) return { alat: null, ambil: null, kerja: null, putari: this.perluDiputari() };
    const siap = this.barang.filter(t => t.dari === alat.id && t.status === 'siap').sort((a, b) => this.mendesakBarang(a) - this.mendesakBarang(b))[0];
    const kerja = [...this.akt.values()].filter(a => a.alat === alat.id && (a.status === 'siap' || a.status === 'jeda')).sort((a, b) => this.mendesak(a) - this.mendesak(b))[0];
    return { alat, ambil: siap ? { jenis: 'ambil', barang: siap } : null, kerja: kerja || null };
  }

  // Tombol 'ambil' dan 'kerja'. Jika hanya ada satu pilihan, keduanya sama.
  tekan(tombol){
    if(this.tamat || this.pemain.kerja) return;
    this.tunda = this.laksanakan(tombol) ? null : { tombol, sisa: TUNDA };
  }
  laksanakan(tombol){
    const c = this.pilihan();
    if(c.kerja && (tombol === 'kerja' || !c.ambil)) this.kerjakan(c.kerja);
    else if(c.ambil) this.pindahkan(c.ambil, c.alat);
    else return false;
    return true;
  }
  // Mencoba lagi tombol yang tadi ditekan terlalu cepat.
  cobaTunda(dt){
    if(!this.tunda) return;
    if(this.pemain.kerja || this.laksanakan(this.tunda.tombol)){ this.tunda = null; return; }
    this.tunda.sisa -= dt;
    if(this.tunda.sisa > 0) return;
    const c = this.pilihan();
    this.tunda = null; this.catat('gagal', { salah: c.salah || null, alat: c.alat && c.alat.id, putari: c.putari && c.putari.id });
  }

  pindahkan({ jenis, barang: t }, alat){
    const p = this.pemain;
    if(jenis === 'ambil'){ t.status = 'tangan'; p.pegang = t; this.catat('ambil', { barang: t }); }
    else if(jenis === 'kembalikan'){ t.status = 'siap'; p.pegang = null; this.catat('taruh', { barang: t, alat: alat.id }); }
    else {
      t.status = 'tiba'; p.pegang = null;
      this.catat('taruh', { barang: t, alat: alat.id });
      this.segarkan();
      // Barang terakhir sudah lengkap, jadi pekerjaannya langsung dimulai.
      const a = t.untuk.map(id => this.akt.get(id)).filter(x => x.status === 'siap').sort((x, y) => this.mendesak(x) - this.mendesak(y))[0];
      if(a) this.kerjakan(a);
    }
    this.segarkan();
  }

  kerjakan(a){
    a.status = 'jalan';
    if(a.mulai === null) a.mulai = this.waktu;
    if(a.cara === 'tangan'){
      const p = this.pemain;
      p.kerja = a.id; p.tahan = 0.3;
      const k = this.alat.get(a.alat).kotak;
      p.arah = Math.atan2(Math.max(k.x + 0.2, Math.min(k.x + k.w - 0.2, p.x)) - p.x, Math.max(k.z + 0.2, Math.min(k.z + k.d - 0.2, p.z)) - p.z);
    }
    this.catat('mulai', { akt: a.id, alat: a.alat });
    this.segarkan();
  }

  selesaikan(a){
    a.status = 'selesai'; a.maju = a.detik; a.usai = this.waktu;
    if(this.pemain.kerja === a.id) this.pemain.kerja = null;
    for(const t of this.barang) if(t.asal === a.id && t.status === 'belum') t.status = 'siap';
    this.catat('usai', { akt: a.id, alat: a.alat });
    this.segarkan();
    if([...this.akt.values()].every(b => b.status === 'selesai')){ this.tamat = true; this.catat('tamat'); }
  }

  /* ---------- Satu langkah waktu ---------- */

  // gerak { x, z } sudah searah lantai, panjangnya 0 sampai 1.
  langkah(dt, gerak = { x: 0, z: 0 }){
    if(this.tamat) return;
    const p = this.pemain, C = this.catatan;
    this.waktu += dt;

    let kuat = Math.min(1, Math.hypot(gerak.x, gerak.z));
    if(kuat < 0.18) kuat = 0;
    // Tombol arah yang masih tertahan saat barang ditaruh tidak langsung
    // membatalkan pekerjaan. Baru dianggap pergi kalau ditahan lebih lama.
    if(p.kerja){
      if(!kuat) p.tahan = 0;
      else if(p.tahan > 0){ p.tahan -= dt; kuat = 0; }
      else { const a = this.akt.get(p.kerja); a.status = 'jeda'; p.kerja = null; this.catat('jeda', { akt: a.id }); this.segarkan(); }
    }

    let tx = 0, tz = 0;
    if(kuat){
      const n = Math.hypot(gerak.x, gerak.z);
      tx = gerak.x / n * kuat * LAJU; tz = gerak.z / n * kuat * LAJU;
      const tuju = Math.atan2(tx, tz), beda = Math.atan2(Math.sin(tuju - p.arah), Math.cos(tuju - p.arah));
      p.arah += beda * Math.min(1, dt * 16);
    }
    const lunak = Math.min(1, dt * 18);
    p.vx += (tx - p.vx) * lunak; p.vz += (tz - p.vz) * lunak;

    const ax = p.x, az = p.z;
    this.geser(p.vx * dt, p.vz * dt);
    const pindah = Math.hypot(p.x - ax, p.z - az);
    p.laju = dt > 0 ? pindah / dt : 0;
    this.cobaTunda(dt);

    // Setiap saat hanya masuk ke satu golongan, jadi jumlahnya sama dengan waktu total.
    C.jarak += pindah;
    if(p.kerja) C.kerja += dt;
    else if(p.laju > 0.6) C[p.pegang ? 'bawa' : 'kosong'] += dt;
    else C.tunggu += dt;
    const j = C.jejak.at(-1);
    if(Math.hypot(p.x - j[0], p.z - j[1]) > 0.22 || !!p.pegang !== !!j[2]) C.jejak.push([p.x, p.z, p.pegang ? 1 : 0]);

    for(const a of this.akt.values()){
      if(a.status !== 'jalan' || a.cara === 'tangan' && p.kerja !== a.id) continue;
      a.maju += dt;
      if(a.maju >= a.detik) this.selesaikan(a);
    }
  }

  // Karakter berupa lingkaran yang didorong keluar dari setiap kotak padat.
  geser(dx, dz){
    const p = this.pemain, [lebar, dalam] = this.stage.kisi, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12));
    for(let i = 0; i < n; i++){
      p.x += dx / n; p.z += dz / n;
      for(const k of this.padat()){
        const x = Math.max(k.x, Math.min(k.x + k.w, p.x)), z = Math.max(k.z, Math.min(k.z + k.d, p.z)), ex = p.x - x, ez = p.z - z, d = Math.hypot(ex, ez);
        if(d >= JARI) continue;
        if(d > 1e-6){ p.x = x + ex / d * JARI; p.z = z + ez / d * JARI; continue; }
        const keluar = [[k.x - JARI, p.z], [k.x + k.w + JARI, p.z], [p.x, k.z - JARI], [p.x, k.z + k.d + JARI]].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0];
        p.x = keluar[0]; p.z = keluar[1];
      }
      p.x = Math.max(JARI, Math.min(lebar - JARI, p.x)); p.z = Math.max(JARI, Math.min(dalam - JARI, p.z));
    }
  }
  padat(){ return this._padat || (this._padat = [...[...this.alat.values()].map(a => a.kotak), ...this.stage.rintang.map(([x, z]) => ({ x, z, w: 1, d: 1 }))]); }
}

/*
  Rangkuman untuk halaman hasil: aktivitas critical path mana yang paling lama
  tertunda, dan pasangan alat mana yang paling jauh.
*/
export function telaah(sim){
  const { akt, cpm, barang, alat } = sim, tunda = [];
  for(const a of akt.values()){
    if(!cpm.h[a.id].kritis) continue;
    const boleh = Math.max(0, ...a.syarat.map(s => akt.get(s).usai)), lama = a.usai - a.mulai - a.detik;
    tunda.push({ id: a.id, nama: a.nama, awal: !a.syarat.length, telat: a.mulai - boleh, terputus: Math.max(0, lama), alat: alat.get(a.alat).nama, dari: a.syarat.map(s => akt.get(s)).filter(s => s.usai === boleh).map(s => alat.get(s.alat).nama)[0] || null });
  }
  tunda.sort((a, b) => b.telat + b.terputus - a.telat - a.terputus);
  const jauh = barang.map(t => { const a = alat.get(t.dari).kotak, b = alat.get(t.ke).kotak; return { dari: alat.get(t.dari).nama, ke: alat.get(t.ke).nama, jarak: Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.z + a.d / 2 - b.z - b.d / 2), kritis: cpm.h[t.asal].kritis && t.untuk.some(id => cpm.h[id].kritis) }; }).sort((a, b) => b.jarak - a.jarak);
  return { tunda, jauh };
}
