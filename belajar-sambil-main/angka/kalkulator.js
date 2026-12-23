/*
  Kalkulator meja audit. Rumusnya diurai sendiri karena situs ini melarang
  eval. Angka memakai kebiasaan Indonesia: titik untuk ribuan, koma untuk
  desimal, dan kurung bisa berarti angka negatif saat dikirim dari dokumen.
*/
export function hitung(teks){
  const bersih = teks.replace(/\s/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if(!bersih) return null;
  const potong = bersih.match(/\d[\d.]*(?:,\d+)?|[-+*/()%]/g);
  if(!potong || potong.join('') !== bersih) return NaN;
  let i = 0;
  const jumlah = () => { let a = kali(); while(potong[i] === '+' || potong[i] === '-') a = potong[i++] === '+' ? a + kali() : a - kali(); return a; };
  const kali = () => { let a = satu(); while(potong[i] === '*' || potong[i] === '/') a = potong[i++] === '*' ? a * satu() : a / satu(); return a; };
  const satu = () => {
    const p = potong[i++];
    if(p === '-') return -satu();
    if(p === '+') return satu();
    let a;
    if(p === '('){ a = jumlah(); if(potong[i++] !== ')') return NaN; }
    else a = p === undefined || /[^\d.,]/.test(p) ? NaN : Number(p.replace(/\./g, '').replace(',', '.'));
    while(potong[i] === '%'){ a /= 100; i++; }
    return a;
  };
  const h = jumlah();
  return i === potong.length ? h : NaN;
}
export const tulis = (n) => n.toLocaleString('id-ID', { maximumFractionDigits: 4 }).replace('-', '−');
