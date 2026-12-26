/*
  Critical Path Method. Dipakai game untuk menentukan target waktu, dan dipakai
  halaman hasil untuk menggambar diagram jaringannya.

  Istilahnya sama dengan halaman materi Critical Path: ES, EF, LS, LF, slack.
*/

// Waktu longgar di atas critical path untuk tiga bintang, dalam detik.
// Dua bintang mendapat dua kalinya.
export const BUFFER = 10;

export function hitungCPM(aktivitas){
  const peta = new Map(aktivitas.map(a => [a.id, a])), urut = [], tanda = new Map();
  const kunjungi = (a) => {
    if(tanda.get(a.id) === 2) return;
    if(tanda.get(a.id) === 1) throw new Error('Syarat aktivitas berputar di ' + a.id);
    tanda.set(a.id, 1);
    for(const s of a.syarat){
      if(!peta.has(s)) throw new Error(`Aktivitas ${a.id} menunjuk syarat ${s} yang tidak ada`);
      kunjungi(peta.get(s));
    }
    tanda.set(a.id, 2); urut.push(a);
  };
  aktivitas.forEach(kunjungi);

  // Hitung maju
  const h = {};
  for(const a of urut){
    const es = Math.max(0, ...a.syarat.map(s => h[s].ef));
    h[a.id] = { es, ef: es + a.detik };
  }
  const waktu = Math.max(...urut.map(a => h[a.id].ef));

  // Hitung mundur
  for(const a of [...urut].reverse()){
    const penerus = aktivitas.filter(b => b.syarat.includes(a.id));
    const lf = penerus.length ? Math.min(...penerus.map(b => h[b.id].ls)) : waktu;
    Object.assign(h[a.id], { lf, ls: lf - a.detik, slack: lf - h[a.id].ef, penerus: penerus.map(b => b.id) });
  }
  for(const a of urut) h[a.id].kritis = h[a.id].slack === 0;

  // Satu critical path dari awal sampai akhir, untuk ditulis sebagai A, B, C.
  const jalur = [];
  let kini = urut.find(a => h[a.id].kritis && !a.syarat.length);
  while(kini){
    jalur.push(kini.id);
    kini = urut.find(b => h[b.id].kritis && b.syarat.includes(kini.id) && h[b.id].es === h[kini.id].ef);
  }
  return { waktu, h, jalur, urut: urut.map(a => a.id) };
}

export const batasBintang = (waktuKritis) => ({ tiga: waktuKritis + BUFFER, dua: waktuKritis + BUFFER * 2 });

export function bintangUntuk(detik, waktuKritis){
  const b = batasBintang(waktuKritis);
  return detik <= b.tiga ? 3 : detik <= b.dua ? 2 : 1;
}
