/*
  Seluruh suara dibuat langsung oleh peramban lewat Web Audio. Tidak ada berkas
  audio yang diunduh, jadi tidak ada urusan lisensi maupun kuota.

  Peramban melarang suara sebelum pengunjung menekan sesuatu. Karena itu
  mesinnya baru dinyalakan pada klik pertama.
*/
let ctx = null, bus = null, derau = null;
let latarKini = null, namaLatar = '';

/*
  Tiga saluran dengan volume sendiri, masing-masing 0 sampai 100:

    ambiance  suara latar di meja audit, misalnya hujan
    sfx       klik, kertas, highlight, dan suara aksi lain
    scene     semua suara selama scene animasi, termasuk hujannya

  Scene dipisah supaya pemain yang membisukan meja audit tetap mendengar
  ceritanya. Saluran yang dipakai mengikuti modus.
*/
let volume = { ambiance: 70, sfx: 70, scene: 70 }, modus = 'meja';
const PUNCAK = { ambiance: 0.85, sfx: 0.94, scene: 0.94 };
const kuat = (k) => PUNCAK[k] * Math.pow(volume[k] / 100, 1.5);

/*
  Game hanya boleh berbunyi saat tabnya tampil dan jendelanya sedang dipakai.
  Begitu pemain pindah ke tab atau aplikasi lain, suaranya dipudarkan dan suara
  baru tidak dibuat sama sekali. Tanpa syarat kedua itu, suara yang terlewat
  menumpuk lalu keluar bersamaan saat pemain kembali.
*/
const dibuka = () => !document.hidden && document.hasFocus();
let jamHenti = 0;
function ikutiJendela(){
  if(!ctx) return;
  clearTimeout(jamHenti);
  if(dibuka()){
    ctx.resume();
    bus.keran.gain.setTargetAtTime(1, ctx.currentTime, 0.12);
  } else {
    bus.keran.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    // Mesinnya baru dihentikan setelah sisa suara yang panjang habis dalam
    // senyap, supaya potongannya tidak terdengar lagi nanti.
    jamHenti = setTimeout(() => { if(!dibuka()) ctx.suspend(); }, 5000);
  }
}
document.addEventListener('visibilitychange', ikutiJendela);
for(const k of ['focus', 'blur', 'pageshow', 'pagehide']) window.addEventListener(k, ikutiJendela);

export function siapkan(){
  if(ctx){ if(ctx.state === 'suspended') ctx.resume(); return true; }
  const A = window.AudioContext || window.webkitAudioContext;
  if(!A) return false;
  try{ ctx = new A(); }catch(e){ return false; }
  const batas = ctx.createDynamicsCompressor();
  bus = {};
  // Keran terakhir sebelum speaker. Ditutup saat game sedang tidak dibuka.
  bus.keran = ctx.createGain(); bus.keran.gain.value = dibuka() ? 1 : 0;
  batas.connect(bus.keran).connect(ctx.destination);
  for(const k of Object.keys(volume)){ bus[k] = ctx.createGain(); bus[k].gain.value = kuat(k); bus[k].connect(batas); }
  bus.latarScene = ctx.createGain(); bus.latarScene.gain.value = 0.9; bus.latarScene.connect(bus.scene);
  derau = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = derau.getChannelData(0);
  for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
export function atur(saluran, nilai){
  volume[saluran] = Math.max(0, Math.min(100, Number(nilai) || 0));
  if(ctx) bus[saluran].gain.setTargetAtTime(kuat(saluran), ctx.currentTime, 0.05);
}
export function aturModus(m){ modus = m; }
const saluranAksi = () => modus === 'scene' ? 'scene' : 'sfx';
const terdengar = () => ctx && dibuka() && volume[saluranAksi()] > 0;

/* ---------- Bahan dasar ---------- */
function nada(f, mulai, lama, { jenis = 'sine', keras = 0.3, ke = 0, masuk = 0.005 } = {}){
  const t = ctx.currentTime + mulai, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis; o.frequency.setValueAtTime(f, t);
  if(ke) o.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + masuk); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(g).connect(bus[saluranAksi()]); o.start(t); o.stop(t + lama + 0.03);
}
function desis(mulai, lama, { f = 2000, ke = 0, q = 1, keras = 0.3, jenis = 'bandpass', masuk = 0.005 } = {}){
  // Penyaring sempit membuang sebagian besar tenaga desis, jadi dikuatkan dulu.
  if(jenis === 'bandpass') keras *= 3.6;
  const t = ctx.currentTime + mulai, s = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = derau; p.type = jenis; p.Q.value = q; p.frequency.setValueAtTime(f, t);
  if(ke) p.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + masuk); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  s.connect(p).connect(g).connect(bus[saluranAksi()]); s.start(t, Math.random()); s.stop(t + lama + 0.03);
}

const BUNYI = {
  klik: () => nada(620, 0, 0.06, { jenis: 'triangle', keras: 0.3, ke: 480 }),
  kertas: () => { desis(0, 0.13, { f: 3200, ke: 1500, keras: 0.16, q: 0.7 }); desis(0.09, 0.12, { f: 2400, ke: 4200, keras: 0.1, q: 0.8 }); },
  sorot: () => { desis(0, 0.26, { f: 1400, ke: 3400, keras: 0.42, q: 2.2, masuk: 0.03 }); nada(190, 0, 0.18, { jenis: 'sawtooth', keras: 0.012, ke: 260 }); },
  hapus: () => { for(let i = 0; i < 3; i++) desis(i * 0.07, 0.07, { f: 1100 + i * 160, keras: 0.12, q: 1.2 }); },
  cek: () => { desis(0, 0.05, { f: 2600, keras: 0.12, q: 2 }); desis(0.06, 0.1, { f: 1700, ke: 3600, keras: 0.15, q: 2 }); },
  stempel: () => { nada(150, 0, 0.24, { keras: 0.95, ke: 58 }); desis(0, 0.09, { f: 700, keras: 0.35, q: 0.6 }); },
  ketik: () => desis(0, 0.035, { f: 2500 + Math.random() * 900, keras: 0.1, q: 1.6 }),
  petunjuk: () => { [880, 1175].forEach((f, i) => nada(f, i * 0.11, 0.3, { keras: 0.14 })); },
  telepon: () => { for(let k = 0; k < 2; k++) for(let i = 0; i < 8; i++) nada(i % 2 ? 1180 : 960, k * 0.75 + i * 0.05, 0.06, { jenis: 'square', keras: 0.1 }); },
  benar: () => [523, 659, 784].forEach((f, i) => nada(f, i * 0.09, 0.32, { jenis: 'triangle', keras: 0.2 })),
  sukses: () => { [392, 523, 659, 784, 1047].forEach((f, i) => nada(f, i * 0.12, 0.6, { jenis: 'triangle', keras: 0.22 })); [523, 659, 784].forEach(f => nada(f, 0.62, 1.3, { keras: 0.12 })); },
  gagal: () => { [392, 349, 311, 233].forEach((f, i) => nada(f, i * 0.22, 0.5, { jenis: 'triangle', keras: 0.2 })); nada(82, 0.88, 1.2, { jenis: 'sawtooth', keras: 0.07 }); },
  buka: () => { nada(330, 0, 0.12, { jenis: 'triangle', keras: 0.15 }); nada(494, 0.1, 0.24, { jenis: 'triangle', keras: 0.18 }); },
  tirai: () => desis(0, 0.7, { f: 240, ke: 900, keras: 0.12, q: 0.7, masuk: 0.25 }),
  gong: () => { [98, 147, 233, 311, 466].forEach((f, i) => nada(f, 0, 4.2 - i * 0.55, { keras: 0.42 / (i + 1), masuk: 0.012 })); desis(0, 0.3, { f: 900, keras: 0.2, q: 0.6 }); },
  palu: () => [0, 0.32, 0.64].forEach(t => { nada(210, t, 0.12, { keras: 0.6, ke: 90 }); desis(t, 0.06, { f: 1500, keras: 0.14, q: 0.8 }); }),
  tepuk: () => { for(let i = 0; i < 90; i++) desis(Math.random() * 2.6, 0.035, { f: 900 + Math.random() * 1400, keras: 0.03 + Math.random() * 0.06, q: 1.1 }); },
  petir: () => { desis(0, 0.25, { f: 1800, keras: 0.25, q: 0.4, jenis: 'lowpass' }); desis(0.12, 2.6, { f: 260, ke: 60, keras: 0.65, q: 0.5, jenis: 'lowpass', masuk: 0.08 }); },
  sirine: () => { for(let i = 0; i < 4; i++){ nada(620, i * 0.8, 0.42, { keras: 0.09, ke: 930, masuk: 0.04 }); nada(930, i * 0.8 + 0.4, 0.42, { keras: 0.09, ke: 620, masuk: 0.04 }); } },
};
export function bunyi(nama){ if(terdengar() && BUNYI[nama]) BUNYI[nama](); }

// Gumaman pendek saat tokoh berbicara. Tinggi nadanya berbeda tiap tokoh.
export function gumam(f){ if(terdengar()) nada(f * (0.92 + Math.random() * 0.2), 0, 0.07, { jenis: 'triangle', keras: 0.15, ke: f * 0.86 }); }

/* ---------- Suara latar ---------- */
function lapisan(keluaran, { f, q = 0.6, jenis = 'lowpass', keras, goyang = 0, lajuGoyang = 0.2 }){
  const s = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = derau; s.loop = true; p.type = jenis; p.frequency.value = f; p.Q.value = q; g.gain.value = keras;
  s.connect(p).connect(g).connect(keluaran); s.start(0, Math.random());
  const hidup = [s];
  if(goyang){ const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = lajuGoyang; k.gain.value = goyang; o.connect(k).connect(g.gain); o.start(); hidup.push(o); }
  return hidup;
}
const SUASANA = {
  hujan: k => [...lapisan(k, { f: 5200, q: 0.4, jenis: 'highpass', keras: 0.1, goyang: 0.02, lajuGoyang: 0.13 }), ...lapisan(k, { f: 900, keras: 0.2, goyang: 0.05, lajuGoyang: 0.21 })],
  kantor: k => lapisan(k, { f: 210, keras: 0.16 }),
  gudang: k => [...lapisan(k, { f: 150, keras: 0.3 }), ...lapisan(k, { f: 1200, q: 3, jenis: 'bandpass', keras: 0.012 })],
  proyek: k => [...lapisan(k, { f: 190, keras: 0.26, goyang: 0.08, lajuGoyang: 2.4 }), ...lapisan(k, { f: 1500, q: 5, jenis: 'bandpass', keras: 0.05, goyang: 0.05, lajuGoyang: 1.7 })],
  ramai: k => [...lapisan(k, { f: 480, q: 1.4, jenis: 'bandpass', keras: 0.15, goyang: 0.06, lajuGoyang: 0.7 }), ...lapisan(k, { f: 820, q: 2, jenis: 'bandpass', keras: 0.06, goyang: 0.04, lajuGoyang: 1.3 })],
  malam: k => [...lapisan(k, { f: 180, keras: 0.14 }), ...lapisan(k, { f: 4300, q: 18, jenis: 'bandpass', keras: 0.05, goyang: 0.04, lajuGoyang: 3 })],
  ruang: k => lapisan(k, { f: 260, keras: 0.1 }),
};
export function suasana(nama){
  const kunci = nama ? modus + ':' + nama : '';
  if(!ctx || kunci === namaLatar) return;
  namaLatar = kunci;
  if(latarKini){ const l = latarKini; l.g.gain.setTargetAtTime(0, ctx.currentTime, 0.35); setTimeout(() => { l.s.forEach(x => x.stop()); l.g.disconnect(); }, 1800); latarKini = null; }
  if(!nama || !SUASANA[nama]) return;
  const g = ctx.createGain(); g.gain.value = 0; g.connect(modus === 'scene' ? bus.latarScene : bus.ambiance); g.gain.setTargetAtTime(1, ctx.currentTime, 0.5);
  latarKini = { g, s: SUASANA[nama](g) };
}
