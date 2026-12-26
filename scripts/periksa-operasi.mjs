/*
  Pemeriksa stage game Serve Please!.

  Target tiga bintang adalah critical path ditambah 10 detik, sedangkan
  karakternya cuma satu. Stage yang terlihat wajar di atas kertas bisa saja
  mustahil dicapai karena pekerjaan tangannya bertabrakan. Skrip ini mencari
  layout dan urutan kerja yang bagus untuk setiap stage, lalu memainkannya di
  mesin permainan yang sama dengan yang dipakai browser.

  Yang diperiksa:
    1. Data stage lengkap, tidak ada syarat yang berputar, dan setiap alat ada.
    2. Tiga bintang bisa dicapai, dengan sisa waktu untuk manusia.
    3. Layout asal-asalan memang lebih lambat, jadi menata layout ada gunanya.
    4. Setiap alat bisa dipakai saat dihadapi, tidak bisa saat dibelakangi, dan
       barang tidak pernah tercecer di lantai. Alat hanya bisa dipakai dari depan.

  CARA MENJALANKAN SENDIRI:  node scripts/periksa-operasi.mjs [nomor stage]
*/
import { existsSync } from 'node:fs';
import { STAGE, TINGKAT } from '../belajar-sambil-main/operasi/stage.js';
import { hitungCPM, bintangUntuk, BUFFER } from '../belajar-sambil-main/operasi/cpm.js';
import { alasanTolak, daftarBarang, jarakDari, kotakTerpasang, periksaLayout, petaJalan, petakAkses, petakSisi, sisiDepan, isiPetak } from '../belajar-sambil-main/operasi/tata.js';
import { Simulasi, LAJU } from '../belajar-sambil-main/operasi/simulasi.js';

// Waktu yang dibutuhkan orang untuk menekan tombol dan memutuskan langkah.
const REAKSI = 0.3;
const SISA_MINIMAL = 2.5;

let benih = 7;
const acak = () => { benih = (benih * 1664525 + 1013904223) >>> 0; return benih / 4294967296; };
const pilih = (a) => a[Math.floor(acak() * a.length)];

/* ---------- Mencari urutan kerja untuk satu layout ---------- */

/*
  Posisi karakter dicatat per petak, bukan per alat. Alat yang panjang bisa
  didatangi dari dua sisi, dan berpindah sisi tetap harus berjalan memutar.
*/
function siapkanJarak(stage, layout){
  const peta = petaJalan(stage, layout), akses = new Map([...kotakTerpasang(stage, layout)].map(([id, k]) => [id, petakAkses(peta, k, sisiDepan(stage.alat.find(a => a.id === id), layout[id]))])), tabel = new Map();
  const dari = (petak) => { const k = petak[0] + ',' + petak[1]; if(!tabel.has(k)) tabel.set(k, jarakDari(peta, [petak])); return tabel.get(k); };
  // Karakter berhenti di tepi petak, bukan di tengahnya, jadi jaraknya sedikit lebih pendek.
  const detik = (j) => j / LAJU + (j ? 0.12 : 0);
  return {
    ke(petak, alat){
      let m = { t: Infinity, di: null };
      for(const p of akses.get(alat)){ const t = detik(dari(petak).ke(...p)); if(t < m.t) m = { t, di: p }; }
      return m;
    },
    lewat(petak, alat, tujuan){
      let m = { t: Infinity };
      for(const p of akses.get(alat)){ const t = detik(dari(petak).ke(...p)), l = this.ke(p, tujuan); if(t + l.t < m.t + (m.lanjut || 0)) m = { t, lanjut: l.t, di: l.di }; }
      return m;
    },
  };
}

function urutanTerbaik(stage, layout, lebarBerkas = 60){
  const jarak = siapkanJarak(stage, layout), A = stage.aktivitas, B = daftarBarang(stage), n = A.length, idx = new Map(A.map((a, i) => [a.id, i]));
  const syarat = A.map(a => a.syarat.map(s => idx.get(s))), butuh = A.map((a, i) => B.map((t, k) => t.untuk.includes(a.id) ? k : -1).filter(k => k >= 0));
  const ekor = new Float64Array(n), cpm = hitungCPM(A);
  A.forEach((a, i) => { ekor[i] = cpm.waktu - cpm.h[a.id].ls; });
  const topo = cpm.urut.map(id => idx.get(id));

  const batasBawah = (s) => {
    let m = 0;
    const ef = new Float64Array(n);
    for(const i of topo){
      if(s.usai[i] < Infinity){ ef[i] = s.usai[i]; m = Math.max(m, ef[i]); continue; }
      let es = s.t;
      for(const p of syarat[i]) es = Math.max(es, ef[p] + (A[p].hasil && A[p].alat !== A[i].alat ? 0.6 : 0));
      ef[i] = es + A[i].detik; m = Math.max(m, ef[i]);
    }
    return m;
  };
  const boleh = (s, i) => s.usai[i] === Infinity && syarat[i].every(p => s.usai[p] < Infinity) && butuh[i].every(k => s.tiba[k] < Infinity);
  // Alat baru bebas setelah aktivitas sebelumnya di alat itu selesai.
  const bebas = (s, i) => Math.max(0, ...A.map((a, j) => j !== i && a.alat === A[i].alat && s.usai[j] < Infinity ? s.usai[j] : 0), ...syarat[i].map(p => s.usai[p]));
  const kerjakan = (s, i, t) => {
    const mulai = Math.max(t, bebas(s, i));
    s.usai[i] = mulai + A[i].detik;
    s.t = A[i].cara === 'tangan' ? s.usai[i] : mulai;
  };

  let berkas = [{ t: 0, di: stage.mulai, usai: new Float64Array(n).fill(Infinity), tiba: new Float64Array(B.length).fill(Infinity), langkah: null, nilai: 0 }], juara = null;
  for(let d = 0; d < n * 3 + 4 && berkas.length; d++){
    const baru = new Map();
    const masuk = (s) => {
      if(s.usai.every(u => u < Infinity)){ const akhir = Math.max(...s.usai); if(!juara || akhir < juara.akhir) juara = { akhir, s }; return; }
      s.nilai = batasBawah(s) + s.t * 0.02;
      if(juara && s.nilai >= juara.akhir) return;
      const kunci = s.di + '|' + s.usai.map(u => u < Infinity ? 1 : 0).join('') + s.tiba.map(u => u < Infinity ? 1 : 0).join(''), lama = baru.get(kunci);
      if(!lama || lama.nilai > s.nilai) baru.set(kunci, s);
    };
    for(const s of berkas){
      const salin = (l) => ({ ...s, usai: s.usai.slice(), tiba: s.tiba.slice(), langkah: { l, lalu: s.langkah } });
      for(let i = 0; i < n; i++) if(boleh(s, i)){
        const c = salin(['kerja', A[i].id]);
        const l = jarak.ke(s.di, A[i].alat);
        kerjakan(c, i, s.t + l.t + REAKSI); c.di = l.di; masuk(c);
      }
      for(let k = 0; k < B.length; k++){
        const asal = idx.get(B[k].asal);
        if(s.tiba[k] < Infinity || s.usai[asal] === Infinity) continue;
        const c = salin(['antar', B[k].id]);
        const l = jarak.lewat(s.di, B[k].dari, B[k].ke), tAmbil = Math.max(s.t + l.t, s.usai[asal]) + REAKSI;
        c.t = tAmbil + l.lanjut + REAKSI * 0.6; c.tiba[k] = c.t; c.di = l.di;
        const lanjut = B[k].untuk.map(id => idx.get(id)).filter(i => boleh(c, i) && bebas(c, i) <= c.t).sort((x, y) => ekor[y] - ekor[x])[0];
        if(lanjut !== undefined) kerjakan(c, lanjut, c.t);
        masuk(c);
      }
    }
    berkas = [...baru.values()].sort((a, b) => a.nilai - b.nilai).slice(0, lebarBerkas);
  }
  if(!juara) return null;
  const langkah = [];
  for(let l = juara.s.langkah; l; l = l.lalu) langkah.unshift(l.l);
  return { waktu: juara.akhir, langkah };
}

/* ---------- Mencari layout ---------- */

function semuaLetak(stage, layout, id){
  const h = [], alat = stage.alat.find(a => a.id === id);
  for(let x = 0; x < stage.kisi[0]; x++) for(let z = 0; z < stage.kisi[1]; z++) for(const r of [0, 1, 2, 3]) if(!alasanTolak(stage, layout, id, [x, z, r])) h.push([x, z, r]);
  return h;
}
function layoutAcak(stage){
  for(let coba = 0; coba < 400; coba++){
    const l = {}, wajib = stage.alat.filter(a => !a.tetap && !a.cadangan).sort((a, b) => (b.butuh ? 1 : 0) - (a.butuh ? 1 : 0) || acak() - 0.5);
    let gagal = false;
    for(const a of wajib){ const p = semuaLetak(stage, l, a.id); if(!p.length){ gagal = true; break; } l[a.id] = pilih(p); }
    if(!gagal && periksaLayout(stage, l).siap) return l;
  }
  return null;
}
function layoutBagus(stage){
  const cpm = hitungCPM(stage.aktivitas), berat = (l) => {
    const p = periksaLayout(stage, l);
    if(!p.siap) return Infinity;
    return p.aliran.reduce((n, t) => n + t.jarak * (1 + 2.5 * (cpm.h[t.asal].slack < 4 && t.untuk.some(id => cpm.h[id].slack < 4) ? 1 : 0)), 0);
  };
  const pindahkan = (l) => {
    const id = pilih(stage.alat.filter(a => !a.tetap && !a.cadangan)).id, c = { ...l };
    delete c[id];
    const p = semuaLetak(stage, c, id);
    if(!p.length) return null;
    c[id] = pilih(p);
    return c;
  };
  let juara = null;
  for(let ulang = 0; ulang < 4; ulang++){
    let l = layoutAcak(stage), n = berat(l), suhu = 6;
    for(let i = 0; i < 1100; i++, suhu *= 0.995){
      const c = pindahkan(l);
      if(!c) continue;
      const m = berat(c);
      if(m < n || acak() < Math.exp((n - m) / suhu)){ l = c; n = m; }
    }
    let r = urutanTerbaik(stage, l, 30);
    for(let i = 0; i < 60; i++){
      const c = pindahkan(l);
      if(!c || !periksaLayout(stage, c).siap) continue;
      const s = urutanTerbaik(stage, c, 20);
      if(s && s.waktu < r.waktu - 1e-6){ l = c; r = s; }
    }
    r = urutanTerbaik(stage, l, 150);
    if(!juara || r.waktu < juara.waktu) juara = { ...r, layout: l };
  }
  return juara;
}

/* ---------- Memainkan rencananya di mesin permainan yang sebenarnya ---------- */

export function mainkan(stage, layout, langkah){
  const sim = new Simulasi(stage, layout), peta = petaJalan(stage, layout), dt = 1 / 60, p = sim.pemain;
  const maju = (g) => { sim.langkah(dt, g); if(sim.waktu > 600) throw new Error('macet'); };
  const jalan = (id) => {
    const k = sim.alat.get(id).kotak, j = jarakDari(peta, petakAkses(peta, k, sim.alat.get(id).sisi));
    let macet = 0;
    // Seperti pemain sungguhan, baru berhenti setelah menoleh ke alatnya.
    const hadap = () => { const [ex, ez] = tepi(k, p), n = Math.hypot(ex, ez) || 1; return (ex * Math.sin(p.arah) + ez * Math.cos(p.arah)) / n > 0.5; };
    while(!(sim.alatDekat() && sim.alatDekat().id === id && Math.hypot(...tepi(k, p)) < 0.5 && hadap())){
      let x = Math.floor(p.x), z = Math.floor(p.z), tuju;
      if(j.ke(x, z) === 0){ const [ex, ez] = tepi(k, p); tuju = [p.x + ex, p.z + ez]; }
      else {
        const s = j.asal[z * peta.lebar + x];
        tuju = [s % peta.lebar + 0.5, Math.floor(s / peta.lebar) + 0.5];
      }
      const dx = tuju[0] - p.x, dz = tuju[1] - p.z, n = Math.hypot(dx, dz) || 1;
      maju({ x: dx / n, z: dz / n });
      if(++macet > 1200) throw new Error('karakter tidak sampai ke ' + id);
    }
  };
  const diam = (detik) => { for(let t = 0; t < detik && !sim.tamat; t += dt) maju({ x: 0, z: 0 }); };
  const selesaikanTangan = () => { while(p.kerja) maju({ x: 0, z: 0 }); };
  for(const [jenis, id] of langkah){
    if(jenis === 'kerja'){
      const a = sim.akt.get(id);
      jalan(a.alat); diam(REAKSI);
      while(a.status !== 'siap') maju({ x: 0, z: 0 });
      sim.tekan('kerja');
      if(a.status !== 'jalan') throw new Error(`aktivitas ${id} tidak bisa dimulai`);
    } else {
      const t = sim.barang.find(b => b.id === id);
      jalan(t.dari);
      while(t.status === 'belum') maju({ x: 0, z: 0 });
      diam(REAKSI);
      sim.tekan('ambil');
      if(p.pegang !== t){ sim.tekan('ambil'); throw new Error(`barang ${id} tidak terambil, yang terambil ${p.pegang && p.pegang.id}`); }
      jalan(t.ke); diam(REAKSI * 0.6);
      sim.tekan('ambil');
      if(p.pegang) throw new Error(`barang ${id} tidak bisa ditaruh`);
    }
    selesaikanTangan();
  }
  for(let i = 0; i < 6000 && !sim.tamat; i++) maju({ x: 0, z: 0 });
  if(!sim.tamat) throw new Error('permainan tidak selesai');
  return sim;
}
const tepi = (k, p) => [Math.max(k.x, Math.min(k.x + k.w, p.x)) - p.x, Math.max(k.z, Math.min(k.z + k.d, p.z)) - p.z];

/* ---------- Aturan memakai alat ---------- */

function periksaInteraksi(stage, layout, lapor){
  const sim = new Simulasi(stage, layout), p = sim.pemain, peta = petaJalan(stage, layout);
  // Dari samping dan belakang, alat tidak boleh bisa dipakai walaupun dihadapi.
  for(const a of sim.alat.values()) for(const s of [0, 1, 2, 3]) if(!a.sisi.includes(s)) for(const [x, z] of petakSisi(a.kotak, s)) if(peta.buka(x, z)){
    const [ex, ez] = tepi(a.kotak, { x: x + 0.5, z: z + 0.5 }), n = Math.hypot(ex, ez);
    Object.assign(p, { x: x + 0.5 + ex / n * 0.2, z: z + 0.5 + ez / n * 0.2, arah: Math.atan2(ex, ez) });
    if(sim.alatDekat()?.id === a.id) lapor(`${a.nama} bisa dipakai dari petak ${x},${z}, padahal itu bukan depannya`);
  }
  for(const a of sim.alat.values()) for(const [x, z] of petakAkses(peta, a.kotak, a.sisi)){
    const [ex, ez] = tepi(a.kotak, { x: x + 0.5, z: z + 0.5 }), n = Math.hypot(ex, ez), arah = Math.atan2(ex, ez);
    // Berdiri menempel di tengah sisi alat.
    Object.assign(p, { x: x + 0.5 + ex / n * 0.2, z: z + 0.5 + ez / n * 0.2, arah });
    if(sim.alatDekat()?.id !== a.id) lapor(`${a.nama} tidak bisa dipakai dari petak ${x},${z} walaupun dihadapi`);
    for(const putar of [Math.PI, Math.PI * 0.7, -Math.PI * 0.7]){ p.arah = arah + putar; if(sim.alatDekat()?.id === a.id) lapor(`${a.nama} masih bisa dipakai dari petak ${x},${z} sambil dibelakangi`); }
  }
  // Barang yang dibawa harus tetap di tangan walaupun tombolnya ditekan jauh dari alat.
  const t = sim.barang[0];
  t.status = 'tangan'; p.pegang = t; p.x = stage.mulai[0] + 0.5; p.z = stage.mulai[1] + 0.5;
  const dekat = [...sim.alat.values()].some(a => Math.hypot(...tepi(a.kotak, p)) < 0.7);
  if(!dekat){ sim.tekan('ambil'); for(let i = 0; i < 30; i++) sim.langkah(1 / 60); if(p.pegang !== t) lapor('barang terlepas padahal karakter jauh dari alat'); }
}

/* ---------- Pemeriksaan ---------- */

export { layoutBagus, layoutAcak, urutanTerbaik };

if(process.argv[1] && process.argv[1].endsWith('periksa-operasi.mjs')){
  const masalah = [], hanya = Number(process.argv[2]) || 0;
  for(const stage of STAGE){
    if(hanya && stage.nomor !== hanya) continue;
    const lapor = (p) => masalah.push(`stage ${stage.nomor} (${stage.id}): ${p}`), idAlat = new Set(stage.alat.map(a => a.id)), [lebar, dalam] = stage.kisi;
    if(!TINGKAT[stage.tingkat]) lapor('level tidak dikenal');
    if(idAlat.size !== stage.alat.length) lapor('ada kode alat kembar');
    for(const a of stage.aktivitas) if(!idAlat.has(a.alat)) lapor(`aktivitas ${a.id} memakai alat yang tidak ada: ${a.alat}`);
    for(const a of stage.alat){
      const dipakai = stage.aktivitas.some(x => x.alat === a.id);
      if(!a.cadangan && !dipakai) lapor(`${a.nama} tidak dipakai aktivitas mana pun, seharusnya ditandai cadangan`);
      if(a.cadangan && dipakai) lapor(`${a.nama} ditandai cadangan padahal dipakai`);
      if(a.butuh && !stage.zona[a.butuh]) lapor(`zona ${a.butuh} untuk ${a.nama} belum ada`);
      if(a.tetap){ const t = alasanTolak(stage, {}, a.id, a.tetap); if(t) lapor(`posisi tetap ${a.nama} tidak sah: ${t}`); }
    }
    for(const z of Object.values(stage.zona)) for(const [x, y] of z) if(x < 0 || y < 0 || x >= lebar || y >= dalam) lapor(`petak zona ${x},${y} di luar lantai`);
    if(!existsSync(`belajar-sambil-main/operasi/gambar/stage-${stage.nomor}.webp`)) lapor('gambarnya belum ada');

    let cpm;
    try{ cpm = hitungCPM(stage.aktivitas); }catch(e){ lapor(e.message); continue; }
    const bagus = layoutBagus(stage), acak5 = [];
    for(let i = 0; i < 24; i++){ const l = layoutAcak(stage); if(l) acak5.push(urutanTerbaik(stage, l, 40).waktu); }
    acak5.sort((a, b) => a - b);
    const tengah = acak5[acak5.length >> 1];
    let nyata = NaN;
    try{ nyata = mainkan(stage, bagus.layout, bagus.langkah).waktu; }catch(e){ lapor('simulasi gagal: ' + e.message); }
    periksaInteraksi(stage, bagus.layout, lapor);
    const sisa = cpm.waktu + BUFFER - nyata, f = (n) => n.toFixed(1).padStart(5);
    console.log(`Stage ${String(stage.nomor).padStart(2)} ${stage.judul.padEnd(18)} CP ${cpm.waktu} (${cpm.jalur.join('')})  terbaik ${f(bagus.waktu)}  dimainkan ${f(nyata)}  sisa ${f(sisa)}  layout acak ${f(acak5[0])} ${f(tengah)} ${f(acak5.at(-1))}  bintang acak ${acak5.map(t => bintangUntuk(t, cpm.waktu)).join('')}`);
    if(process.argv.includes('--rinci')) console.log(JSON.stringify(bagus));
    if(!(sisa >= SISA_MINIMAL)) lapor(`sisa waktu untuk tiga bintang hanya ${sisa.toFixed(1)} detik`);
    if(stage.nomor > 2 && !(tengah > bagus.waktu + 2.5)) lapor('layout acak hampir sama cepatnya dengan layout terbaik');
  }
  if(masalah.length){
    console.error('\nAda ' + masalah.length + ' hal yang perlu diperbaiki:\n');
    masalah.forEach(m => console.error('  - ' + m));
    process.exit(1);
  }
  console.log('\nSeluruh stage Serve Please! sudah benar dan bisa mencapai tiga bintang.');
}
