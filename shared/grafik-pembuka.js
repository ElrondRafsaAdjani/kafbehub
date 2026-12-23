/*
  Grafik pembuka di beranda.

  Kurva permintaan dan penawaran sungguhan, bukan gambar hiasan. Pengunjung
  menggeser kurva permintaannya, lalu harga dan jumlah keseimbangan dihitung
  ulang saat itu juga. Isi hub ini jadi terlihat sejak layar pertama.

  Persamaan yang digunakan, dengan jumlah dalam ratusan unit dan harga dalam
  ribuan rupiah:

      Permintaan  P = 10 + g - Q
      Penawaran   P = 2 + Q

  Keduanya sama besar pada Q = (8 + g) / 2, dan g adalah nilai penggesernya.
  Nilai g dibatasi antara -4 dan 4 oleh kotak penggeser, lalu diperiksa lagi
  di sini sebelum dihitung.

  Jika berkas ini gagal dimuat, wadahnya tetap tersembunyi dan bagian sambutan
  tampil tanpa grafik.
*/
(function(){
  'use strict';

  var wadah  = document.getElementById('grafikPembuka');
  var kanvas = document.getElementById('gpKanvas');
  var geser  = document.getElementById('gpGeser');
  var narasi = document.getElementById('gpNarasi');
  if(!wadah || !kanvas || !geser || !narasi) return;

  // Bidang gambar di dalam viewBox 560 x 340.
  var KIRI = 100, KANAN = 540, ATAS = 22, BAWAH = 290;
  var Q_MAKS = 9, P_MAKS = 13;

  function x(q){ return KIRI + q / Q_MAKS * (KANAN - KIRI); }
  function y(p){ return BAWAH - p / P_MAKS * (BAWAH - ATAS); }

  function pilih(id, en){
    return window.KafbeBahasa ? window.KafbeBahasa.pilih(id, en) : id;
  }
  function garis(kelas, q1, p1, q2, p2){
    return '<line class="' + kelas + '" x1="' + x(q1) + '" y1="' + y(p1)
         + '" x2="' + x(q2) + '" y2="' + y(p2) + '"/>';
  }
  function teks(kelas, px, py, isi, jangkar){
    return '<text class="' + kelas + '" x="' + px + '" y="' + py + '"'
         + (jangkar ? ' text-anchor="' + jangkar + '"' : '') + '>' + isi + '</text>';
  }
  function rupiah(ribuan){ return 'Rp' + Math.round(ribuan * 1000).toLocaleString('id-ID'); }

  function gambar(){
    var g = Number(geser.value);
    if(!isFinite(g)) g = 0;
    g = Math.max(-4, Math.min(4, g));

    var q = (8 + g) / 2, p = 2 + q;
    var s = '';

    for(var i = 1; i <= Q_MAKS; i++) s += garis('gp-kisi', i, 0, i, P_MAKS);
    for(var j = 2; j <= P_MAKS; j += 2) s += garis('gp-kisi', 0, j, Q_MAKS, j);
    s += '<path class="gp-sumbu" d="M' + KIRI + ' ' + ATAS + 'V' + BAWAH + 'H' + KANAN + '"/>';

    // Kurva awal ditinggalkan sebagai garis putus supaya pergeserannya terbaca.
    if(g !== 0) s += garis('gp-asal', 0.6, 9.4, 7.6, 2.4);
    s += garis('gp-penawaran', 0.6, 2.6, 8, 10);

    // Ujung kurva permintaan dipotong di tepi bidang gambar.
    var qa = Math.max(0.6, 10 + g - (P_MAKS - 0.6)), qb = Math.min(8, 10 + g - 0.8);
    s += garis('gp-permintaan', qa, 10 + g - qa, qb, 10 + g - qb);

    s += garis('gp-bantu', 0, p, q, p) + garis('gp-bantu', q, 0, q, p);
    s += '<circle class="gp-titik" cx="' + x(q) + '" cy="' + y(p) + '" r="7"/>';

    s += teks('gp-nama-s', x(8) + 8, y(10) + 4, 'S');
    s += teks('gp-nama-d', x(qb) + 9, y(10 + g - qb) + 5, 'D');
    s += teks('gp-nilai', KIRI - 8, y(p) + 5, rupiah(p), 'end');
    s += teks('gp-nilai', x(q), BAWAH + 20, Math.round(q * 100) + ' unit', 'middle');
    s += teks('', KIRI - 8, ATAS + 6, pilih('Harga', 'Price'), 'end');
    s += teks('', KANAN, BAWAH + 40, pilih('Jumlah', 'Quantity'), 'end');

    kanvas.innerHTML = s;

    narasi.textContent = g === 0
      ? pilih('Harga pasar terbentuk di titik temu kedua kurva. Coba geser permintaannya.',
              'The market price forms where the two curves meet. Try shifting demand.')
      : g > 0
      ? pilih('Permintaan naik, kurvanya bergeser ke kanan. Harga dan jumlahnya ikut naik.',
              'Demand rises and the curve shifts right. Price and quantity both go up.')
      : pilih('Permintaan turun, kurvanya bergeser ke kiri. Harga dan jumlahnya ikut turun.',
              'Demand falls and the curve shifts left. Price and quantity both go down.');
  }

  geser.addEventListener('input', gambar);
  document.addEventListener('bahasaberubah', gambar);
  gambar();
  wadah.hidden = false;
})();
