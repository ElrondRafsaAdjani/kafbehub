/*
  Mesin gambar 3D Serve Please!, langsung memakai WebGL2 tanpa library.

  Semua benda disusun dari empat bentuk dasar: kotak, tabung, bola, dan cincin.
  Tiap bentuk digambar ratusan kali dalam satu perintah (instancing), jadi satu
  bingkai hanya butuh belasan perintah gambar dan tetap ringan di smartphone.

  Model alat dan karakter tidak memanggil WebGL. Mereka memakai Kuas, yang
  mencatat bentuk apa saja yang harus digambar.
*/

/* ---------- Matriks 3x4: tiga baris, kolom keempat adalah posisi ---------- */
const ASAL = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function kali(a, b){
  const h = new Array(12);
  for(let i = 0; i < 12; i += 4){
    const p = a[i], q = a[i + 1], r = a[i + 2];
    h[i] = p * b[0] + q * b[4] + r * b[8];
    h[i + 1] = p * b[1] + q * b[5] + r * b[9];
    h[i + 2] = p * b[2] + q * b[6] + r * b[10];
    h[i + 3] = p * b[3] + q * b[7] + r * b[11] + a[i + 3];
  }
  return h;
}
function susun(m, x, y, z, o){
  m = kali(m, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]);
  if(!o) return m;
  if(o.ry){ const c = Math.cos(o.ry), s = Math.sin(o.ry); m = kali(m, [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  if(o.rx){ const c = Math.cos(o.rx), s = Math.sin(o.rx); m = kali(m, [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  if(o.rz){ const c = Math.cos(o.rz), s = Math.sin(o.rz); m = kali(m, [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  if(o.s !== undefined || o.sx !== undefined || o.sy !== undefined || o.sz !== undefined){
    const s = o.s ?? 1;
    m = kali(m, [s * (o.sx ?? 1), 0, 0, 0, 0, s * (o.sy ?? 1), 0, 0, 0, 0, s * (o.sz ?? 1), 0]);
  }
  return m;
}

/* ---------- Matriks 4x4 untuk kamera ---------- */
function kali4(a, b){
  const h = new Float32Array(16);
  for(let k = 0; k < 4; k++) for(let i = 0; i < 4; i++) h[k * 4 + i] = a[i] * b[k * 4] + a[4 + i] * b[k * 4 + 1] + a[8 + i] * b[k * 4 + 2] + a[12 + i] * b[k * 4 + 3];
  return h;
}
const kurang = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const satuan = (a) => { const p = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / p, a[1] / p, a[2] / p]; };
function lihatKe(mata, sasaran){
  const z = satuan(kurang(mata, sasaran)), x = satuan(silang([0, 1, 0], z)), y = silang(z, x);
  return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -titik(x, mata), -titik(y, mata), -titik(z, mata), 1]), x, y, z };
}
const ortografik = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

const simpananWarna = new Map();
export function rgb(hex){
  let w = simpananWarna.get(hex);
  if(!w){ w = [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2)); simpananWarna.set(hex, w); }
  return w;
}

/* ============================================================
   Bentuk dasar
   Tiap titik menyimpan sudut asal dan arah normal. Posisi akhirnya dihitung
   di kartu grafis, sehingga lengkung sudutnya tetap sama walaupun bentuknya
   ditarik panjang.
   ============================================================ */
function bentukKotak(){
  const t = [], n = [], K = 2, S = K * 2;
  for(let sumbu = 0; sumbu < 3; sumbu++) for(const arah of [-1, 1]){
    const u = (sumbu + 1) % 3, v = (sumbu + 2) % 3, awal = t.length / 6;
    const lengkung = (k) => { const s = k < K ? -1 : 1; return [s, s * ((k < K ? K - 1 - k : k - K) ? 1 : 0)]; };
    for(let j = 0; j < S; j++) for(let i = 0; i < S; i++){
      const [su, nu] = lengkung(i), [sv, nv] = lengkung(j), sudut = [0, 0, 0], normal = [0, 0, 0];
      sudut[sumbu] = arah; sudut[u] = su; sudut[v] = sv;
      normal[sumbu] = arah; normal[u] = nu; normal[v] = nv;
      t.push(...sudut, ...satuan(normal));
    }
    for(let j = 0; j < S - 1; j++) for(let i = 0; i < S - 1; i++){
      const a = awal + j * S + i, b = a + 1, c = a + S, d = c + 1;
      if(arah > 0) n.push(a, b, d, a, d, c); else n.push(a, d, b, a, c, d);
    }
  }
  return { t, n };
}
// Memutar profil [jari, tinggi, normal mendatar, normal tegak] mengelilingi sumbu y.
function bentukPutar(profil, ruas, tutup){
  const t = [], n = [];
  for(let i = 0; i <= ruas; i++){
    const s = i / ruas * Math.PI * 2, c = Math.cos(s), d = Math.sin(s);
    for(const [jari, y, nh, ny] of profil) t.push(c * jari, y, d * jari, c * nh, ny, d * nh);
  }
  const P = profil.length;
  for(let i = 0; i < ruas; i++) for(let j = 0; j < P - 1; j++){
    const a = i * P + j, b = a + 1, c = a + P, d = c + 1;
    n.push(a, b, d, a, d, c);
  }
  if(tutup) for(const [j, balik] of [[0, true], [P - 1, false]]){
    const pusat = t.length / 6;
    t.push(0, profil[j][1], 0, 0, profil[j][3], 0);
    for(let i = 0; i < ruas; i++){ const a = i * P + j, b = (i + 1) * P + j; if(balik) n.push(pusat, a, b); else n.push(pusat, b, a); }
  }
  return { t, n };
}
function bentukTabung(){
  const p = [], q = Math.SQRT1_2;
  p.push([1, -1, 0, -1], [1, -1, q, -q], [1, -1, 1, 0], [1, 1, 1, 0], [1, 1, q, q], [1, 1, 0, 1]);
  return bentukPutar(p, 18, true);
}
function bentukBola(){
  const p = [];
  for(let i = 0; i <= 9; i++){ const s = -Math.PI / 2 + i / 9 * Math.PI; p.push([Math.cos(s), Math.sin(s), Math.cos(s), Math.sin(s)]); }
  return bentukPutar(p, 16, false);
}
function bentukCincin(){
  const t = [], n = [], R = 22, r = 8;
  for(let i = 0; i <= R; i++) for(let j = 0; j <= r; j++){
    const s = i / R * Math.PI * 2, u = j / r * Math.PI * 2, c = Math.cos(s), d = Math.sin(s);
    t.push(c, 0, d, c * Math.cos(u), Math.sin(u), d * Math.cos(u));
  }
  for(let i = 0; i < R; i++) for(let j = 0; j < r; j++){ const a = i * (r + 1) + j, b = a + 1, c = a + r + 1, d = c + 1; n.push(a, b, d, a, d, c); }
  return { t, n };
}

/* ============================================================
   Kuas: mencatat bentuk yang harus digambar
   ============================================================ */
const ISI = 24, BENTUK = ['kotak', 'tabung', 'bola', 'cincin'];
const wadah = () => ({ d: new Float32Array(ISI * 64), n: 0 });
const wadahSemua = () => Object.fromEntries(BENTUK.map(b => [b, wadah()]));

export class Kuas {
  constructor(){ this.padat = wadahSemua(); this.bening = wadahSemua(); this.m = ASAL; this.tumpuk = []; this.pijar = 0; this.pudar = 1; this.warnaPaksa = null; }
  kosongkan(){ for(const b of BENTUK){ this.padat[b].n = 0; this.bening[b].n = 0; } this.m = ASAL; this.tumpuk.length = 0; this.pijar = 0; this.pudar = 1; this.warnaPaksa = null; }

  // Semua bentuk di dalam isi() digambar relatif terhadap posisi ini.
  di(x, y, z, o, isi){
    const lama = this.m;
    this.m = susun(lama, x, y, z, o);
    isi();
    this.m = lama;
  }

  tulis(jenis, m, hx, hy, hz, r, warna, o, bola){
    const alfa = (o?.alfa ?? 1) * this.pudar, w = (alfa < 1 ? this.bening : this.padat)[jenis];
    if(w.n * ISI + ISI > w.d.length){ const b = new Float32Array(w.d.length * 2); b.set(w.d); w.d = b; }
    const c = rgb(this.warnaPaksa || warna), d = w.d, i = w.n++ * ISI;
    for(let k = 0; k < 12; k++) d[i + k] = m[k];
    d[i + 12] = hx; d[i + 13] = hy; d[i + 14] = hz; d[i + 15] = r;
    d[i + 16] = c[0]; d[i + 17] = c[1]; d[i + 18] = c[2]; d[i + 19] = (o?.pijar || 0) + this.pijar;
    d[i + 20] = o?.tirus ?? 1; d[i + 21] = alfa; d[i + 22] = o?.kilap || 0; d[i + 23] = bola ? 1 : 0;
  }

  // Kotak dan tabung diletakkan pada alasnya. Bola dan cincin pada pusatnya.
  kotak(x, y, z, w, h, d, warna, o){ this.tulis('kotak', susun(this.m, x, y + h / 2, z, o), w / 2, h / 2, d / 2, o?.r ?? 0.05, warna, o); }
  tabung(x, y, z, garis, h, warna, o){ this.tulis('tabung', susun(this.m, x, y + h / 2, z, o), garis / 2, h / 2, (o?.d ?? garis) / 2, o?.r ?? 0.03, warna, o); }
  bola(x, y, z, w, h, d, warna, o){ this.tulis('bola', susun(this.m, x, y, z, o), w / 2, h / 2, d / 2, 0, warna, o, true); }
  cincin(x, y, z, garis, tebal, warna, o){ this.tulis('cincin', susun(this.m, x, y, z, o), garis / 2, tebal / 2, garis / 2, tebal / 2, warna, o); }
}

/* ============================================================
   Shader
   ============================================================ */
const VERTEKS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aSudut;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 iA;
layout(location=3) in vec4 iB;
layout(location=4) in vec4 iC;
layout(location=5) in vec4 iUkuran;
layout(location=6) in vec4 iWarna;
layout(location=7) in vec4 iLain;
uniform mat4 uPV, uCahaya;
out vec3 vN, vP; out vec4 vS, vW; out vec2 vL;
void main(){
  vec3 u = iUkuran.xyz, h, n = aNormal;
  if(iLain.w > .5){ h = aNormal * u; n = normalize(aNormal / max(u, vec3(.0001))); }
  else { float r = min(iUkuran.w, min(u.x, min(u.y, u.z))); h = aSudut * (u - r) + aNormal * r; }
  float t = h.y / max(u.y, .0001) * .5 + .5;
  h.xz *= mix(1., iLain.x, t);
  n.y += (1. - iLain.x) * u.x / max(2. * u.y, .0001) * length(n.xz);
  vec4 q = vec4(h, 1.);
  vP = vec3(dot(iA, q), dot(iB, q), dot(iC, q));
  vN = vec3(dot(iA.xyz, n), dot(iB.xyz, n), dot(iC.xyz, n));
  vW = iWarna; vL = iLain.yz; vS = uCahaya * vec4(vP, 1.);
  gl_Position = uPV * vec4(vP, 1.);
}`;
/*
  Pencahayaan bergaya kartun: peralihan terang dan gelapnya dibuat singkat,
  bayangannya berwarna, dan tepi benda diberi garis cahaya tipis.
*/
const FRAGMEN = `#version 300 es
precision highp float;
in vec3 vN, vP; in vec4 vS, vW; in vec2 vL; out vec4 keluar;
uniform vec3 uArah, uSurya, uLangit, uTanah, uMata, uKabut;
uniform vec2 uJarak;
uniform float uTexel, uBayangan;
uniform highp sampler2DShadow uPeta;
void main(){
  vec3 n = normalize(vN), v = normalize(uMata - vP);
  float nl = dot(n, uArah), terang = 1.;
  if(uBayangan > .5){
    vec3 s = vS.xyz / vS.w * .5 + .5;
    if(s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1. && s.z < 1.){
      terang = 0.;
      for(int x = -1; x <= 1; x++) for(int y = -1; y <= 1; y++) terang += texture(uPeta, vec3(s.xy + vec2(x, y) * uTexel * 1.25, s.z - .0012 - .0022 * (1. - max(nl, 0.))));
      terang /= 9.;
    }
  }
  float jalur = smoothstep(-.08, .42, nl) * .82 + smoothstep(.42, .95, nl) * .18;
  vec3 c = mix(uTanah, uLangit, n.y * .5 + .5);
  c *= mix(.74, 1., smoothstep(-.1, .75, vP.y));
  c += uSurya * jalur * terang;
  float tepi = pow(1. - max(dot(n, v), 0.), 3.) * (.35 + .65 * max(n.y, 0.));
  vec3 w = vW.rgb * (c * .7 + vW.a) + uLangit * tepi * .1;
  float kilat = pow(max(dot(n, normalize(uArah + v)), 0.), 42.) * vL.y * mix(.35, 1., terang);
  w += uSurya * kilat * .8;
  w = mix(w, uKabut, smoothstep(uJarak.x, uJarak.y, length(vP.xz - uMata.xz)));
  w = w * (1. + w * .22) / (1. + w * .36);
  keluar = vec4(pow(w, vec3(1. / 2.2)), vL.x);
}`;
const FRAGMEN_KOSONG = `#version 300 es
precision mediump float; void main(){}`;

const LUAS_BAYANG = 2048;

export class Kanvas3D {
  constructor(kanvas){
    this.kanvas = kanvas;
    const gl = this.gl = kanvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if(!gl) throw new Error('WebGL2 tidak tersedia');
    this.pUtama = this.program(VERTEKS, FRAGMEN);
    this.pBayang = this.program(VERTEKS, FRAGMEN_KOSONG);
    this.bentuk = {};
    for(const [nama, b] of Object.entries({ kotak: bentukKotak(), tabung: bentukTabung(), bola: bentukBola(), cincin: bentukCincin() })) this.bentuk[nama] = this.siapkanBentuk(b);

    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, LUAS_BAYANG, LUAS_BAYANG);
    for(const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.tetap = new Kuas(); this.gerak = new Kuas();
    this.skala = 1; this.bayangan = true;
    this.lebar = 1; this.tinggi = 1;
  }

  program(v, f){
    const gl = this.gl, p = gl.createProgram();
    for(const [jenis, isi] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]){
      const s = gl.createShader(jenis);
      gl.shaderSource(s, isi); gl.compileShader(s);
      if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader gagal: ' + gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program gagal: ' + gl.getProgramInfoLog(p));
    const u = {};
    for(let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++){ const nama = gl.getActiveUniform(p, i).name; u[nama] = gl.getUniformLocation(p, nama); }
    return { p, u };
  }

  // Dua susunan data per bentuk: satu untuk benda diam, satu untuk yang berubah.
  siapkanBentuk({ t, n }){
    const gl = this.gl, bt = gl.createBuffer(), bn = gl.createBuffer(), h = { banyak: n.length };
    gl.bindBuffer(gl.ARRAY_BUFFER, bt); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(t), gl.STATIC_DRAW);
    for(const jenis of ['tetap', 'gerak', 'beningTetap', 'beningGerak']){
      const vao = gl.createVertexArray(), buf = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bt);
      for(const i of [0, 1]){ gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bn);
      if(jenis === 'tetap') gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(n), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      for(let i = 0; i < 6; i++){ gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, ISI * 4, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
      h[jenis] = { vao, buf, n: 0 };
    }
    gl.bindVertexArray(null);
    return h;
  }

  unggah(kuas, padat, bening, cara){
    const gl = this.gl;
    for(const b of BENTUK) for(const [nama, w] of [[padat, kuas.padat[b]], [bening, kuas.bening[b]]]){
      const tuju = this.bentuk[b][nama];
      tuju.n = w.n;
      if(!w.n) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, tuju.buf);
      gl.bufferData(gl.ARRAY_BUFFER, w.d.subarray(0, w.n * ISI), cara);
    }
  }
  simpanTetap(){ this.unggah(this.tetap, 'tetap', 'beningTetap', this.gl.STATIC_DRAW); }

  gambarSemua(jenis){
    const gl = this.gl;
    for(const j of jenis) for(const b of BENTUK){
      const g = this.bentuk[b][j];
      if(!g.n) continue;
      gl.bindVertexArray(g.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, this.bentuk[b].banyak, gl.UNSIGNED_SHORT, 0, g.n);
    }
  }

  /* ---------- Kamera ---------- */

  ukuran(){
    const k = this.kanvas, dpr = Math.min(window.devicePixelRatio || 1, 2) * this.skala;
    this.lebar = k.clientWidth || 1; this.tinggi = k.clientHeight || 1;
    const w = Math.max(2, Math.round(this.lebar * dpr)), h = Math.max(2, Math.round(this.tinggi * dpr));
    if(k.width !== w || k.height !== h){ k.width = w; k.height = h; }
  }

  /*
    kamera: { pusat, jarak, tunduk, putar, fov, geser }
    geser menggeser gambar di layar tanpa mengubah sudut pandang. Dipakai supaya
    lantai kerja tetap di tengah walaupun ada panel di sisi layar.
  */
  hitungKamera(k, rasio = this.lebar / this.tinggi){
    const ct = Math.cos(k.tunduk), st = Math.sin(k.tunduk), arah = [Math.sin(k.putar) * ct, st, Math.cos(k.putar) * ct];
    const mata = k.pusat.map((v, i) => v + arah[i] * k.jarak), l = lihatKe(mata, k.pusat), t = 1 / Math.tan(k.fov / 2), n = Math.max(0.5, k.jarak - 40), f = k.jarak + 60;
    const [gx, gy] = k.geser || [0, 0];
    const p = new Float32Array([t / rasio, 0, 0, 0, 0, t, 0, 0, -gx, -gy, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
    return { pv: kali4(p, l.m), mata, sumbu: l, t, rasio, geser: [gx, gy] };
  }
  keNdc(kam, x, y, z){
    const m = kam.pv, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w];
  }
  keLayar(kam, x, y, z){ const [a, b] = this.keNdc(kam, x, y, z); return [(a * 0.5 + 0.5) * this.lebar, (0.5 - b * 0.5) * this.tinggi]; }
  // Titik di lantai yang berada di bawah kursor atau jari.
  keLantai(kam, px, py, y = 0){
    const a = (px / this.lebar * 2 - 1 - kam.geser[0]) * kam.rasio / kam.t, b = (1 - py / this.tinggi * 2 - kam.geser[1]) / kam.t, s = kam.sumbu;
    const d = [0, 1, 2].map(i => s.x[i] * a + s.y[i] * b - s.z[i]);
    if(d[1] >= -0.001) return null;
    const j = (y - kam.mata[1]) / d[1];
    return [kam.mata[0] + d[0] * j, kam.mata[2] + d[2] * j];
  }

  /* ---------- Menggambar satu bingkai ---------- */

  cahaya(prog, S, kam, pvCahaya){
    const gl = this.gl, u = prog.u;
    gl.useProgram(prog.p);
    gl.uniformMatrix4fv(u.uPV, false, kam.pv);
    gl.uniformMatrix4fv(u.uCahaya, false, pvCahaya);
    gl.uniform3fv(u.uArah, satuan(S.arah)); gl.uniform3fv(u.uSurya, S.surya); gl.uniform3fv(u.uLangit, S.langit); gl.uniform3fv(u.uTanah, S.tanah);
    gl.uniform3fv(u.uMata, kam.mata); gl.uniform3fv(u.uKabut, rgb(S.latar)); gl.uniform2fv(u.uJarak, S.kabut || [900, 1000]);
    gl.uniform1f(u.uTexel, 1 / LUAS_BAYANG); gl.uniform1f(u.uBayangan, this.bayangan ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(u.uPeta, 0);
  }

  bingkai(kamera, S, target = null){
    const gl = this.gl;
    if(gl.isContextLost()) return null;
    if(!target) this.ukuran();
    const kam = this.hitungKamera(kamera, target ? 1 : undefined);
    this.unggah(this.gerak, 'gerak', 'beningGerak', gl.DYNAMIC_DRAW);
    const arah = satuan(S.arah), pusat = S.pusatBayang || kamera.pusat, luas = S.luasBayang || 9;
    const pvCahaya = kali4(ortografik(luas, 1, 60), lihatKe(arah.map((v, i) => v * 30 + pusat[i]), pusat).m);
    const isi = target ? ['gerak'] : ['tetap', 'gerak'], bening = target ? ['beningGerak'] : ['beningTetap', 'beningGerak'];

    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    if(this.bayangan){
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      gl.viewport(0, 0, LUAS_BAYANG, LUAS_BAYANG);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.pBayang.p);
      gl.uniformMatrix4fv(this.pBayang.u.uPV, false, pvCahaya);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      this.gambarSemua(isi);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
    gl.viewport(0, 0, target ? target.luas : this.kanvas.width, target ? target.luas : this.kanvas.height);
    const c = rgb(S.latar).map(v => Math.pow(v * (1 + v * 0.22) / (1 + v * 0.36), 1 / 2.2));
    gl.clearColor(c[0], c[1], c[2], target ? 0 : 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.cahaya(this.pUtama, S, kam, pvCahaya);
    this.gambarSemua(isi);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    this.gambarSemua(bening);
    gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    this.gerak.kosongkan();
    return kam;
  }

  /*
    Potret satu model untuk dijadikan ikon di panel. Modelnya digambar di luar
    layar dengan ukuran tiga kali lipat, lalu diperkecil supaya tepinya halus.
  */
  potret(gambar, { luas = 96, tinggi = 1, lebar = 1.5, putar = 0.55, tunduk = 0.5, rapat = false } = {}){
    const gl = this.gl, L = luas * 3, tex = gl.createTexture(), dalam = gl.createRenderbuffer(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, L, L);
    gl.bindRenderbuffer(gl.RENDERBUFFER, dalam); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, L, L);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dalam);
    this.gerak.kosongkan();
    gambar(this.gerak);
    this.bingkai({ pusat: [0, tinggi / 2, 0], jarak: lebar / Math.tan(0.24) / 2 * 1.16, tunduk, putar, fov: 0.48 }, { arah: [0.5, 1, 0.65], surya: [0.95, 0.9, 0.82], langit: [0.72, 0.76, 0.84], tanah: [0.5, 0.48, 0.5], latar: '#ffffff', luasBayang: 2.4, pusatBayang: [0, 0, 0] }, { fbo, luas: L });
    const data = new Uint8Array(L * L * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.readPixels(0, 0, L, L, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fbo); gl.deleteTexture(tex); gl.deleteRenderbuffer(dalam);
    const a = document.createElement('canvas'), b = document.createElement('canvas');
    a.width = a.height = L; b.width = b.height = luas * 2;
    const g = a.getContext('2d'), gambarnya = g.createImageData(L, L);
    for(let y = 0; y < L; y++) gambarnya.data.set(data.subarray((L - 1 - y) * L * 4, (L - y) * L * 4), y * L * 4);
    g.putImageData(gambarnya, 0, 0);
    const h = b.getContext('2d');
    h.imageSmoothingQuality = 'high';
    // Barang kecil dipotong pas di tepinya, supaya tetap terbaca di gelembung.
    let [kx, ky, s] = [0, 0, L];
    if(rapat){
      let x0 = L, y0 = L, x1 = 0, y1 = 0;
      for(let y = 0; y < L; y++) for(let x = 0; x < L; x++) if(gambarnya.data[(y * L + x) * 4 + 3] > 10){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if(x1 > x0){ s = Math.max(x1 - x0, y1 - y0) * 1.06; kx = (x0 + x1 - s) / 2; ky = (y0 + y1 - s) / 2; }
    }
    h.drawImage(a, kx, ky, s, s, 0, 0, luas * 2, luas * 2);
    return b.toDataURL('image/png');
  }
}
