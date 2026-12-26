/*
  Aturan layout: petak mana yang boleh ditempati, jarak aman antar alat, dan
  jalan yang masih terbuka. Tidak menyentuh tampilan sama sekali, jadi bisa
  dipakai game maupun skrip pemeriksa.

  Layout disimpan sebagai { idAlat: [x, z, putar] }. Putar menyatakan arah depan
  alat menurut lantai: 0 bawah, 1 kiri, 2 atas, 3 kanan. Alat hanya bisa dipakai
  dari sisi depannya.
*/

// Banyaknya petak kosong minimal di antara dua alat yang tidak boleh berdekatan.
export const JARAK_AMAN = 2;
export const NAMA_ZONA = { air: 'keran air', listrik: 'panel listrik' };

export const alatStage = (stage, id) => stage.alat.find(a => a.id === id);

// Kotak petak yang ditempati alat, dalam satuan petak.
export function tapak(alat, letak){
  const [x, z, putar = 0] = alat.tetap || letak;
  return putar % 2 ? { x, z, w: alat.d, d: alat.w } : { x, z, w: alat.w, d: alat.d };
}
export function isiPetak(k){
  const petak = [];
  for(let i = 0; i < k.w; i++) for(let j = 0; j < k.d; j++) petak.push([k.x + i, k.z + j]);
  return petak;
}
const tumpang = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.z < b.z + b.d && b.z < a.z + a.d;
export function jarakKotak(a, b){
  return Math.max(Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w)), Math.max(a.z - (b.z + b.d), b.z - (a.z + a.d)), 0);
}

export function kotakTerpasang(stage, layout){
  const h = new Map();
  for(const a of stage.alat) if(a.tetap || layout[a.id]) h.set(a.id, tapak(a, layout[a.id]));
  return h;
}

/*
  Memeriksa satu alat di satu posisi. Mengembalikan '' jika boleh, atau alasan
  penolakannya dalam kalimat yang bisa langsung ditampilkan.
*/
export function alasanTolak(stage, layout, id, letak){
  const alat = alatStage(stage, id), k = tapak(alat, letak), [lebar, dalam] = stage.kisi;
  if(k.x < 0 || k.z < 0 || k.x + k.w > lebar || k.z + k.d > dalam) return 'Posisinya keluar dari lantai kerja.';
  const petak = isiPetak(k);
  if(petak.some(([x, z]) => stage.rintang.some(r => r[0] === x && r[1] === z))) return 'Ada tiang di petak itu.';
  if(petak.some(([x, z]) => x === stage.mulai[0] && z === stage.mulai[1])) return 'Petak itu tempat Anda mulai berjalan.';
  for(const b of stage.alat){
    if(b.id === id || !(b.tetap || layout[b.id])) continue;
    const kb = tapak(b, layout[b.id]);
    if(tumpang(k, kb)) return `Petak itu sudah ditempati ${b.nama}.`;
    if(((alat.jauhi || []).includes(b.id) || (b.jauhi || []).includes(id)) && jarakKotak(k, kb) < JARAK_AMAN) return `Terlalu dekat dengan ${b.nama}. Sisakan minimal ${JARAK_AMAN} petak.`;
  }
  if(alat.butuh && !petak.some(([x, z]) => stage.zona[alat.butuh].some(p => p[0] === x && p[1] === z))) return `${alat.nama} harus menempel pada petak ${NAMA_ZONA[alat.butuh]}.`;
  return '';
}

/* ---------- Jalan ---------- */

export function petaJalan(stage, layout){
  const [lebar, dalam] = stage.kisi, tutup = new Uint8Array(lebar * dalam);
  for(const [x, z] of stage.rintang) tutup[z * lebar + x] = 1;
  for(const k of kotakTerpasang(stage, layout).values()) for(const [x, z] of isiPetak(k)) tutup[z * lebar + x] = 1;
  return { lebar, dalam, tutup, buka: (x, z) => x >= 0 && z >= 0 && x < lebar && z < dalam && !tutup[z * lebar + x] };
}

// Arah keempat sisi, dengan urutan yang sama seperti nilai putar.
export const ARAH = [[0, 1], [-1, 0], [0, -1], [1, 0]];
export const sisiDepan = (alat, letak) => alat.depan || [((alat.tetap || letak)[2] || 0)];

// Petak di depan satu sisi alat, termasuk yang tertutup atau di luar lantai.
export function petakSisi(k, sisi){
  const h = [], [dx, dz] = ARAH[sisi];
  if(dz) for(let i = 0; i < k.w; i++) h.push([k.x + i, dz > 0 ? k.z + k.d : k.z - 1]);
  else for(let j = 0; j < k.d; j++) h.push([dx > 0 ? k.x + k.w : k.x - 1, k.z + j]);
  return h;
}
// Petak tempat karakter bisa berdiri untuk memakai alat.
export const petakAkses = (peta, k, sisi) => sisi.flatMap(s => petakSisi(k, s)).filter(([x, z]) => peta.buka(x, z));

// Jarak terpendek dari satu petak ke semua petak lain. Jalan miring boleh
// selama tidak memotong sudut alat.
export function jarakDari(peta, dari){
  const { lebar, dalam } = peta, jarak = new Float64Array(lebar * dalam).fill(Infinity), asal = new Int32Array(lebar * dalam).fill(-1), antre = [];
  for(const [x, z] of dari){ jarak[z * lebar + x] = 0; antre.push([0, x, z]); }
  while(antre.length){
    let m = 0;
    for(let i = 1; i < antre.length; i++) if(antre[i][0] < antre[m][0]) m = i;
    const [j, x, z] = antre.splice(m, 1)[0];
    if(j > jarak[z * lebar + x]) continue;
    for(let dx = -1; dx <= 1; dx++) for(let dz = -1; dz <= 1; dz++){
      if(!dx && !dz || !peta.buka(x + dx, z + dz)) continue;
      if(dx && dz && !(peta.buka(x + dx, z) && peta.buka(x, z + dz))) continue;
      const baru = j + (dx && dz ? Math.SQRT2 : 1), n = (z + dz) * lebar + x + dx;
      if(baru < jarak[n] - 1e-9){ jarak[n] = baru; asal[n] = z * lebar + x; antre.push([baru, x + dx, z + dz]); }
    }
  }
  return { jarak, asal, ke: (x, z) => jarak[z * lebar + x] };
}

/* ---------- Barang yang harus diantar ---------- */

/*
  Satu barang untuk setiap pasangan aktivitas asal dan alat tujuan. Kalau dua
  aktivitas di alat yang sama membutuhkan barang yang sama, cukup diantar sekali.
  Tidak ada barang jika aktivitas berikutnya memakai alat yang sama.
*/
export function daftarBarang(stage){
  const h = [];
  for(const a of stage.aktivitas){
    if(!a.hasil) continue;
    for(const b of stage.aktivitas){
      if(!b.syarat.includes(a.id) || b.alat === a.alat) continue;
      const ada = h.find(t => t.asal === a.id && t.ke === b.alat);
      if(ada) ada.untuk.push(b.id); else h.push({ id: a.id + '-' + b.alat, asal: a.id, dari: a.alat, ke: b.alat, untuk: [b.id], barang: a.hasil });
    }
  }
  return h;
}

/*
  Kenapa sisi depan sebuah alat tidak bisa didatangi, dalam kalimat yang bisa
  langsung ditampilkan. Kosong berarti alatnya bisa dipakai.
*/
export function masalahDepan(stage, layout, id, siap){
  const { peta, dariMulai, kotak } = siap || siapkanJalan(stage, layout), alat = alatStage(stage, id), sisi = sisiDepan(alat, layout[id]), k = kotak.get(id);
  const buka = petakAkses(peta, k, sisi);
  if(buka.some(([x, z]) => dariMulai.ke(x, z) < Infinity)) return '';
  if(buka.length) return 'Jalan ke depannya tertutup';
  const petak = sisi.flatMap(s => petakSisi(k, s)), dalam = petak.filter(([x, z]) => x >= 0 && z >= 0 && x < peta.lebar && z < peta.dalam);
  if(!dalam.length) return stage.terbuka ? 'Menghadap ke luar lantai' : 'Menghadap tembok';
  for(const [x, z] of dalam) for(const [lain, q] of kotak) if(x >= q.x && x < q.x + q.w && z >= q.z && z < q.z + q.d) return `Depannya tertutup ${alatStage(stage, lain).nama}`;
  return 'Depannya tertutup tiang';
}
function siapkanJalan(stage, layout){ const peta = petaJalan(stage, layout); return { peta, dariMulai: jarakDari(peta, [stage.mulai]), kotak: kotakTerpasang(stage, layout) }; }

// Keadaan layout untuk ditampilkan dan untuk memutuskan boleh mulai atau belum.
export function periksaLayout(stage, layout){
  const wajib = stage.alat.filter(a => !a.tetap && !a.cadangan), belum = wajib.filter(a => !layout[a.id]);
  const siap = siapkanJalan(stage, layout), { peta, kotak } = siap, akses = (id) => petakAkses(peta, kotak.get(id), sisiDepan(alatStage(stage, id), layout[id]));
  // Alat cadangan ikut diperingatkan, tetapi tidak menghalangi permainan dimulai.
  const masalah = new Map();
  for(const a of stage.alat) if(kotak.has(a.id)){ const m = masalahDepan(stage, layout, a.id, siap); if(m) masalah.set(a.id, m); }
  const buntu = stage.alat.filter(a => masalah.has(a.id) && !a.cadangan);
  let angkut = 0;
  const aliran = [];
  for(const t of daftarBarang(stage)){
    if(!kotak.has(t.dari) || !kotak.has(t.ke)) continue;
    const j = jarakDari(peta, akses(t.dari)), d = Math.min(Infinity, ...akses(t.ke).map(([x, z]) => j.ke(x, z)));
    aliran.push({ ...t, jarak: d });
    if(d < Infinity) angkut += d;
  }
  return { belum, buntu, masalah, siap: !belum.length && !buntu.length, angkut, aliran, cadanganTerpasang: stage.alat.filter(a => a.cadangan && layout[a.id]) };
}

// Membuang isi simpanan yang tidak lagi cocok, misalnya setelah stage diubah.
export function rapikanLayout(stage, mentah){
  const h = {};
  for(const a of stage.alat){
    const l = mentah && mentah[a.id];
    if(a.tetap || !Array.isArray(l) || l.length < 2 || !l.every(Number.isInteger)) continue;
    const letak = [l[0], l[1], ((l[2] || 0) % 4 + 4) % 4];
    if(!alasanTolak(stage, h, a.id, letak)) h[a.id] = letak;
  }
  return h;
}
