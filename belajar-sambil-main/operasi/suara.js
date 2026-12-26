/*
  Suara Serve Please!. Semuanya dibuat langsung oleh browser lewat Web Audio,
  jadi tidak ada file audio yang diunduh dan tidak ada urusan lisensi.

  Dua saluran dengan volume sendiri, masing-masing 0 sampai 100:

    sfx       langkah, mengambil barang, memotong, mesin selesai, bintang
    ambiance  suara ruangan dan musik latar

  Browser melarang suara sebelum pengunjung menekan sesuatu, jadi mesinnya baru
  dinyalakan pada klik pertama.
*/
let ctx = null, bus = null, derau = null, ruangan = null, namaRuangan = '';
const volume = { sfx: 70, ambiance: 60 }, PUNCAK = { sfx: 0.9, ambiance: 0.8 };
const kuat = (k) => PUNCAK[k] * Math.pow(volume[k] / 100, 1.5);

// Game hanya berbunyi saat tabnya tampil dan jendelanya sedang dipakai.
const dibuka = () => !document.hidden && document.hasFocus();
let jamHenti = 0, redup = false;
function ikutiJendela(){
  if(!ctx) return;
  clearTimeout(jamHenti);
  if(dibuka()){ ctx.resume(); bus.keran.gain.setTargetAtTime(1, ctx.currentTime, 0.12); }
  else { bus.keran.gain.setTargetAtTime(0, ctx.currentTime, 0.05); jamHenti = setTimeout(() => { if(!dibuka()) ctx.suspend(); }, 1500); }
}
document.addEventListener('visibilitychange', ikutiJendela);
for(const k of ['focus', 'blur', 'pageshow', 'pagehide']) window.addEventListener(k, ikutiJendela);

export function siapkan(){
  if(ctx){ if(ctx.state === 'suspended' && dibuka()) ctx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext;
  if(!A) return;
  try{ ctx = new A(); }catch(e){ return; }
  const batas = ctx.createDynamicsCompressor();
  bus = { keran: ctx.createGain(), redup: ctx.createGain() };
  bus.keran.gain.value = dibuka() ? 1 : 0;
  batas.connect(bus.keran).connect(ctx.destination);
  for(const k of ['sfx', 'ambiance']){ bus[k] = ctx.createGain(); bus[k].gain.value = kuat(k); }
  bus.sfx.connect(batas); bus.ambiance.connect(bus.redup).connect(batas);
  derau = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = derau.getChannelData(0);
  for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function atur(saluran, nilai){
  volume[saluran] = Math.max(0, Math.min(100, Number(nilai) || 0));
  if(ctx) bus[saluran].gain.setTargetAtTime(kuat(saluran), ctx.currentTime, 0.05);
}
// Saat jeda, musiknya dikecilkan dan bukan dimatikan.
export function jeda(ya){ redup = ya; if(ctx) bus.redup.gain.setTargetAtTime(ya ? 0.25 : 1, ctx.currentTime, 0.15); }

/* ---------- Bahan dasar ---------- */
function nada(f, mulai, lama, { jenis = 'sine', keras = 0.3, ke = 0, masuk = 0.005, tuju = 'sfx', saat } = {}){
  const t = (saat ?? ctx.currentTime) + mulai, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis; o.frequency.setValueAtTime(f, t);
  if(ke) o.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + masuk); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(g).connect(bus[tuju]); o.start(t); o.stop(t + lama + 0.03);
}
function desis(mulai, lama, { f = 2000, ke = 0, q = 1, keras = 0.3, jenis = 'bandpass', masuk = 0.005, tuju = 'sfx', saat } = {}){
  if(jenis === 'bandpass') keras *= 3.2;
  const t = (saat ?? ctx.currentTime) + mulai, s = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = derau; p.type = jenis; p.Q.value = q; p.frequency.setValueAtTime(f, t);
  if(ke) p.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + masuk); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  s.connect(p).connect(g).connect(bus[tuju]); s.start(t, Math.random()); s.stop(t + lama + 0.03);
}

const BUNYI = {
  klik: () => nada(560, 0, 0.07, { jenis: 'triangle', keras: 0.24, ke: 420 }),
  angkat: () => nada(300, 0, 0.1, { jenis: 'triangle', keras: 0.26, ke: 520 }),
  pasang: () => { nada(170, 0, 0.13, { keras: 0.6, ke: 80 }); desis(0, 0.05, { f: 900, keras: 0.12, q: 0.8 }); },
  tolak: () => { nada(190, 0, 0.1, { jenis: 'square', keras: 0.09, ke: 150 }); nada(150, 0.1, 0.14, { jenis: 'square', keras: 0.09, ke: 110 }); },
  ambil: () => { nada(420, 0, 0.09, { jenis: 'triangle', keras: 0.3, ke: 760 }); },
  taruh: () => { nada(230, 0, 0.1, { keras: 0.5, ke: 120 }); desis(0, 0.04, { f: 1300, keras: 0.1 }); },
  gagal: () => { nada(170, 0, 0.09, { jenis: 'square', keras: 0.07 }); nada(140, 0.09, 0.12, { jenis: 'square', keras: 0.07 }); },
  langkah: () => desis(0, 0.045, { f: 420 + Math.random() * 160, keras: 0.05, q: 1.2 }),
  mesin: () => { nada(110, 0, 0.35, { jenis: 'sawtooth', keras: 0.07, ke: 190 }); nada(660, 0.02, 0.09, { jenis: 'triangle', keras: 0.18 }); },
  // Bel meja, dua ketukan. Dipakai saat ada barang jadi yang harus diambil.
  bel: () => { for(const t of [0, 0.17]){ for(const [k, v, l] of [[1, 0.34, 0.9], [2.76, 0.13, 0.5], [5.4, 0.06, 0.25]]) nada(1568 * k, t, l, { keras: v, masuk: 0.002 }); desis(t, 0.02, { f: 5200, keras: 0.1, q: 1 }); } },
  usai: () => { nada(988, 0, 0.35, { keras: 0.26 }); nada(1319, 0.09, 0.5, { keras: 0.24 }); },
  siap: () => nada(784, 0, 0.16, { jenis: 'triangle', keras: 0.1 }),
  pisau: () => { desis(0, 0.035, { f: 2100, keras: 0.12, q: 1.4 }); nada(240, 0, 0.05, { keras: 0.3, ke: 140 }); },
  palu: () => { nada(330, 0, 0.07, { jenis: 'triangle', keras: 0.32, ke: 170 }); desis(0, 0.03, { f: 1700, keras: 0.1 }); },
  kunci: () => { for(let i = 0; i < 3; i++) desis(i * 0.045, 0.02, { f: 3300, keras: 0.07, q: 4 }); },
  ketik: () => desis(0, 0.025, { f: 2600 + Math.random() * 1000, keras: 0.07, q: 1.6 }),
  lap: () => desis(0, 0.16, { f: 1500, ke: 2700, keras: 0.045, q: 1, masuk: 0.05 }),
  hitung: () => nada(523, 0, 0.16, { jenis: 'triangle', keras: 0.35 }),
  mulai: () => { nada(784, 0, 0.45, { jenis: 'triangle', keras: 0.38 }); nada(1047, 0, 0.45, { jenis: 'triangle', keras: 0.22 }); },
  lewat: () => { nada(440, 0, 0.18, { jenis: 'triangle', keras: 0.2, ke: 330 }); },
  tamat: () => { [523, 659, 784, 1047].forEach((f, i) => nada(f, i * 0.1, 0.5, { jenis: 'triangle', keras: 0.26 })); [523, 659, 784].forEach(f => nada(f, 0.42, 1.1, { keras: 0.13 })); },
  bintang: (i = 0) => { const f = [659, 784, 1047][i] || 1047; nada(f, 0, 0.5, { jenis: 'triangle', keras: 0.32 }); nada(f * 1.5, 0.05, 0.6, { keras: 0.14 }); desis(0, 0.3, { f: 5200, keras: 0.05, q: 0.8 }); },
};
export function bunyi(nama, isi){ if(ctx && dibuka() && volume.sfx > 0 && BUNYI[nama]) BUNYI[nama](isi); }

/* ---------- Suara ruangan ---------- */
function lapisan(keluaran, { f, q = 0.6, jenis = 'lowpass', keras, goyang = 0, laju = 0.2 }){
  const s = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain(), hidup = [s];
  s.buffer = derau; s.loop = true; p.type = jenis; p.frequency.value = f; p.Q.value = q; g.gain.value = keras;
  s.connect(p).connect(g).connect(keluaran); s.start(0, Math.random());
  if(goyang){ const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = laju; k.gain.value = goyang; o.connect(k).connect(g.gain); o.start(); hidup.push(o); }
  return hidup;
}
const dapur = (k) => [...lapisan(k, { f: 4200, q: 0.5, jenis: 'highpass', keras: 0.016, goyang: 0.008, laju: 0.7 }), ...lapisan(k, { f: 460, q: 1.3, jenis: 'bandpass', keras: 0.1, goyang: 0.04, laju: 0.5 })];
const pabrik = (k) => [...lapisan(k, { f: 150, keras: 0.26, goyang: 0.06, laju: 1.6 }), ...lapisan(k, { f: 1300, q: 4, jenis: 'bandpass', keras: 0.022, goyang: 0.018, laju: 1.1 })];
const RUANGAN = {
  dapur, roti: dapur, sablon: pabrik, mebel: pabrik, mobil: pabrik,
  laundry: (k) => [...lapisan(k, { f: 340, keras: 0.18, goyang: 0.08, laju: 0.9 }), ...lapisan(k, { f: 1500, q: 1.5, jenis: 'bandpass', keras: 0.03, goyang: 0.025, laju: 0.45 })],
  gudang: (k) => lapisan(k, { f: 170, keras: 0.24 }),
  pitstop: (k) => [...lapisan(k, { f: 620, q: 1.2, jenis: 'bandpass', keras: 0.1, goyang: 0.06, laju: 0.3 }), ...lapisan(k, { f: 190, q: 3, jenis: 'bandpass', keras: 0.24, goyang: 0.2, laju: 0.14 })],
  ponsel: (k) => lapisan(k, { f: 240, keras: 0.13 }),
  roket: (k) => lapisan(k, { f: 300, keras: 0.2, goyang: 0.12, laju: 0.17 }),
};

/* ---------- Musik latar ----------
   Empat akor yang berulang, dengan melodi yang dipilih acak dari nada akornya.
   Iramanya lebih cepat selama bekerja dan makin rapat setelah target tiga
   bintang lewat. */
const AKOR = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 220, 262, 349], [196, 247, 294, 392]], TEMPO = { menu: 92, susun: 96, main: 122, desak: 146 };
let tempo = 'susun', jamMusik = 0, ketuk = 0, berikut = 0;
function putarMusik(){
  if(!ctx || ctx.state !== 'running' || volume.ambiance <= 0) return;
  if(berikut < ctx.currentTime) berikut = ctx.currentTime + 0.05;
  while(berikut < ctx.currentTime + 0.25){
    const lama = 60 / TEMPO[tempo] / 2, a = AKOR[Math.floor(ketuk / 8) % 4], k = ketuk % 8, o = { tuju: 'ambiance', saat: berikut }, ramai = tempo !== 'susun' && tempo !== 'menu';
    if(k === 0 || k === 3 || ramai && k === 6) nada(a[0] / 2, 0, lama * 1.7, { ...o, jenis: 'triangle', keras: 0.2 });
    if(k % 2 === 1 || ramai && k === 4) for(const f of a.slice(1, 3)) nada(f, 0, lama * 0.7, { ...o, jenis: 'triangle', keras: 0.045 });
    if(Math.random() < (ramai ? 0.62 : 0.36)) nada(a[Math.floor(Math.random() * 4)] * (Math.random() < 0.3 ? 4 : 2), 0, lama * 1.3, { ...o, keras: 0.085 });
    if(ramai && !redup) desis(0, 0.04, { ...o, f: 7000, jenis: 'highpass', keras: k % 2 ? 0.035 : 0.016 });
    berikut += lama; ketuk++;
  }
}
export function musik(nama){ tempo = nama; }

export function suasana(nama){
  if(!ctx || nama === namaRuangan) return;
  namaRuangan = nama;
  if(ruangan){ const l = ruangan; l.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3); setTimeout(() => { l.s.forEach(x => x.stop()); l.g.disconnect(); }, 1500); ruangan = null; }
  clearInterval(jamMusik);
  if(!nama || !RUANGAN[nama]) return;
  const g = ctx.createGain(); g.gain.value = 0; g.connect(bus.ambiance); g.gain.setTargetAtTime(1, ctx.currentTime, 0.5);
  ruangan = { g, s: RUANGAN[nama](g) };
  ketuk = 0; jamMusik = setInterval(putarMusik, 90);
}
