/*
  Panggung 3D untuk scene animasi.

  Seluruh dunia disusun dari kotak bersudut tumpul, jadi satu bentuk saja cukup
  untuk digambar ratusan kali dalam sekali perintah (instancing). Itu alasan
  scene ini bisa berjalan tanpa library 3D dan tanpa mengunduh model apa pun.

  Yang dikirim ke kartu grafis tiap bingkai:
    1. Peta bayangan, dilihat dari arah cahaya utama.
    2. Semua kotak.
    3. Gambar tempel: wajah, baju, layar, dan papan nama. Digambar di kanvas 2D
       lalu disimpan, jadi tiap gambar hanya dibuat sekali.

  Jika peramban tidak mendukung WebGL2, pembuatannya gagal dan game beralih ke
  mode simple.
*/

/* ---------- Matriks 3x4: tiga baris, kolom keempat adalah posisi ---------- */
export const ASAL = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export function kali(a, b){
  const h = new Array(12);
  for(let i = 0; i < 3; i++){
    const p = a[i * 4], q = a[i * 4 + 1], r = a[i * 4 + 2];
    for(let k = 0; k < 4; k++) h[i * 4 + k] = p * b[k] + q * b[4 + k] + r * b[8 + k] + (k === 3 ? a[i * 4 + 3] : 0);
  }
  return h;
}
export const geser = (m, x, y, z) => kali(m, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]);
export const putarX = (m, a) => { const c = Math.cos(a), s = Math.sin(a); return kali(m, [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); };
export const putarY = (m, a) => { const c = Math.cos(a), s = Math.sin(a); return kali(m, [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); };
export const putarZ = (m, a) => { const c = Math.cos(a), s = Math.sin(a); return kali(m, [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); };

/* ---------- Matriks 4x4 untuk kamera, urutan kolom sesuai WebGL ---------- */
function kali4(a, b){
  const h = new Float32Array(16);
  for(let k = 0; k < 4; k++) for(let i = 0; i < 4; i++) h[k * 4 + i] = a[i] * b[k * 4] + a[4 + i] * b[k * 4 + 1] + a[8 + i] * b[k * 4 + 2] + a[12 + i] * b[k * 4 + 3];
  return h;
}
function perspektif(fov, rasio, n, f){
  const t = 1 / Math.tan(fov / 2);
  return new Float32Array([t / rasio, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
}
const ortografik = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
const kurang = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const satuan = (a) => { const p = Math.hypot(...a) || 1; return a.map(v => v / p); };
function lihatKe(mata, sasaran){
  const z = satuan(kurang(mata, sasaran)), x = satuan(silang([0, 1, 0], z)), y = silang(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -titik(x, mata), -titik(y, mata), -titik(z, mata), 1]);
}

const simpananWarna = new Map();
export function rgb(hex){
  let w = simpananWarna.get(hex);
  if(!w){
    w = [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
    simpananWarna.set(hex, w);
  }
  return w;
}

/*
  Kotak bersudut tumpul. Tiap titik menyimpan sudut asalnya dan arah normalnya,
  sehingga jari-jari lengkungnya tetap sama walaupun kotaknya ditarik panjang.
*/
function bentukKotak(){
  const K = 3, S = K * 2, titikTitik = [], indeks = [];
  for(let sumbu = 0; sumbu < 3; sumbu++) for(const arah of [-1, 1]){
    const u = (sumbu + 1) % 3, v = (sumbu + 2) % 3, awal = titikTitik.length / 6;
    for(let j = 0; j < S; j++) for(let i = 0; i < S; i++){
      const lengkung = (k) => { const s = k < K ? -1 : 1; return [s, s * Math.tan((k < K ? K - 1 - k : k - K) / (K - 1) * Math.PI / 4)]; };
      const [su, nu] = lengkung(i), [sv, nv] = lengkung(j);
      const sudut = [0, 0, 0], normal = [0, 0, 0];
      sudut[sumbu] = arah; sudut[u] = su; sudut[v] = sv;
      normal[sumbu] = arah; normal[u] = nu; normal[v] = nv;
      titikTitik.push(...sudut, ...satuan(normal));
    }
    for(let j = 0; j < S - 1; j++) for(let i = 0; i < S - 1; i++){
      const a = awal + j * S + i, b = a + 1, c = a + S, d = c + 1;
      if(arah > 0) indeks.push(a, b, d, a, d, c); else indeks.push(a, d, b, a, c, d);
    }
  }
  return { titik: new Float32Array(titikTitik), indeks: new Uint16Array(indeks) };
}

const CAHAYA = `
uniform vec3 uMatahari, uWarnaMatahari, uLangit, uTanah, uKabut, uMata;
uniform vec2 uJarakKabut;
uniform vec4 uLampu[4];
uniform vec3 uWarnaLampu[4];
uniform highp sampler2DShadow uBayang;
uniform float uPakaiBayang;
vec3 terangi(vec3 n, vec3 p, vec4 ps){
  float arah = max(dot(n, uMatahari), 0.), terang = 1.;
  if(uPakaiBayang > .5 && arah > 0.){
    vec3 s = ps.xyz / ps.w * .5 + .5;
    if(s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1. && s.z < 1.){
      terang = 0.;
      for(int x = -1; x <= 1; x++) for(int y = -1; y <= 1; y++) terang += texture(uBayang, vec3(s.xy + vec2(x, y) / 1536., s.z - .0022));
      terang /= 9.;
    }
  }
  vec3 c = mix(uTanah, uLangit, n.y * .5 + .5) + uWarnaMatahari * arah * terang;
  for(int i = 0; i < 4; i++){
    vec3 l = uLampu[i].xyz - p; float j = length(l);
    float a = max(0., 1. - j / max(uLampu[i].w, .001));
    c += uWarnaLampu[i] * a * a * (.35 + .65 * max(dot(n, l / max(j, .001)), 0.));
  }
  return c;
}
vec3 akhiri(vec3 c, vec3 p){
  float j = distance(p, uMata);
  c = mix(c, uKabut, smoothstep(uJarakKabut.x, uJarakKabut.y, j));
  c = c * (1. + c * .12) / (1. + c * .55);
  return pow(c * 1.28, vec3(1. / 2.2));
}`;

const VERTEKS_KOTAK = `#version 300 es
precision highp float;
layout(location=0) in vec3 aSudut;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 iA;
layout(location=3) in vec4 iB;
layout(location=4) in vec4 iC;
layout(location=5) in vec4 iUkuran;
layout(location=6) in vec4 iWarna;
uniform mat4 uPV, uPVCahaya;
out vec3 vN, vP; out vec4 vS, vW;
void main(){
  float r = min(iUkuran.w, min(iUkuran.x, min(iUkuran.y, iUkuran.z)));
  vec4 h = vec4(aSudut * (iUkuran.xyz - r) + aNormal * r, 1.);
  vP = vec3(dot(iA, h), dot(iB, h), dot(iC, h));
  vN = vec3(dot(iA.xyz, aNormal), dot(iB.xyz, aNormal), dot(iC.xyz, aNormal));
  vW = iWarna; vS = uPVCahaya * vec4(vP, 1.);
  gl_Position = uPV * vec4(vP, 1.);
}`;
const FRAGMEN_KOTAK = `#version 300 es
precision highp float;
in vec3 vN, vP; in vec4 vS, vW; out vec4 keluar;
${CAHAYA}
void main(){ keluar = vec4(akhiri(vW.rgb * (terangi(normalize(vN), vP, vS) + vW.a), vP), 1.); }`;
const FRAGMEN_KOSONG = `#version 300 es
precision mediump float; void main(){}`;
const VERTEKS_TEMPEL = `#version 300 es
precision highp float;
layout(location=0) in vec2 aSudut;
uniform vec4 uA, uB, uC; uniform vec2 uUkuran; uniform mat4 uPV, uPVCahaya;
out vec2 vT; out vec3 vN, vP; out vec4 vS;
void main(){
  vec4 h = vec4(aSudut * uUkuran * .5, 0., 1.);
  vP = vec3(dot(uA, h), dot(uB, h), dot(uC, h)); vN = vec3(uA.z, uB.z, uC.z);
  vT = vec2(aSudut.x * .5 + .5, .5 - aSudut.y * .5); vS = uPVCahaya * vec4(vP, 1.);
  gl_Position = uPV * vec4(vP, 1.);
}`;
const FRAGMEN_TEMPEL = `#version 300 es
precision highp float;
in vec2 vT; in vec3 vN, vP; in vec4 vS; out vec4 keluar;
uniform sampler2D uGambar; uniform float uPijar;
${CAHAYA}
void main(){
  vec4 g = texture(uGambar, vT); if(g.a < .02) discard;
  vec3 c = pow(g.rgb / max(g.a, .001), vec3(2.2));
  keluar = vec4(akhiri(c * (terangi(normalize(vN), vP, vS) * (1. - min(uPijar, 1.) * .7) + uPijar), vP), g.a);
}`;

const ISI_KOTAK = 20;

export class Panggung {
  constructor(kanvas){
    this.kanvas = kanvas;
    const gl = this.gl = kanvas.getContext('webgl2', { antialias: true, alpha: false });
    if(!gl) throw new Error('WebGL2 tidak tersedia');
    this.pKotak = this.program(VERTEKS_KOTAK, FRAGMEN_KOTAK);
    this.pBayang = this.program(VERTEKS_KOTAK, FRAGMEN_KOSONG);
    this.pTempel = this.program(VERTEKS_TEMPEL, FRAGMEN_TEMPEL);

    const bentuk = bentukKotak();
    this.banyakIndeks = bentuk.indeks.length;
    this.vaoKotak = gl.createVertexArray();
    gl.bindVertexArray(this.vaoKotak);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, bentuk.titik, gl.STATIC_DRAW);
    [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, bentuk.indeks, gl.STATIC_DRAW);
    this.bufKotak = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufKotak);
    for(let i = 0; i < 5; i++){ gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, ISI_KOTAK * 4, i * 16); gl.vertexAttribDivisor(2 + i, 1); }

    this.vaoTempel = gl.createVertexArray();
    gl.bindVertexArray(this.vaoTempel);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    this.UKURAN_BAYANG = 1536;
    this.texBayang = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texBayang);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.UKURAN_BAYANG, this.UKURAN_BAYANG);
    for(const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fboBayang = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBayang);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.texBayang, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.gambarGambar = new Map();
    this.skala = 1;
    this.pakaiBayang = true;
    this.kosongkan();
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
    for(let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++){
      const nama = gl.getActiveUniform(p, i).name.replace('[0]', '');
      u[nama] = gl.getUniformLocation(p, nama);
    }
    return { p, u };
  }

  /* ---------- Menyusun isi panggung ---------- */

  kosongkan(){ this.tetap = []; this.tempelTetap = []; this.gerak = []; this.tempelGerak = []; this.lampu = []; this.merekamTetap = false; }

  // Kotak dengan titik tengah di pusat matriks m.
  kotakM(m, w, h, d, warna, { r = 0.05, pijar = 0 } = {}){
    const c = rgb(warna), tujuan = this.merekamTetap ? this.tetap : this.gerak;
    tujuan.push(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], w / 2, h / 2, d / 2, r, c[0], c[1], c[2], pijar);
  }
  // Kotak yang diletakkan di lantai: y adalah alasnya.
  kotak(x, y, z, w, h, d, warna, opsi = {}){
    let m = geser(ASAL, x, y + h / 2, z);
    if(opsi.ry) m = putarY(m, opsi.ry);
    if(opsi.rz) m = putarZ(m, opsi.rz);
    this.kotakM(m, w, h, d, warna, opsi);
  }
  tempelM(m, w, h, gambar, pijar = 0){ (this.merekamTetap ? this.tempelTetap : this.tempelGerak).push({ m, w, h, gambar, pijar }); }
  tempel(x, y, z, w, h, gambar, { ry = 0, rx = 0, pijar = 0 } = {}){
    let m = geser(ASAL, x, y, z);
    if(ry) m = putarY(m, ry);
    if(rx) m = putarX(m, rx);
    this.tempelM(m, w, h, gambar, pijar);
  }

  // Gambar tempel dibuat sekali per nama, lalu dipakai ulang.
  gambar2D(nama, w, h, isi){
    let t = this.gambarGambar.get(nama);
    if(t) return t;
    const gl = this.gl, k = document.createElement('canvas');
    k.width = w; k.height = h;
    isi(k.getContext('2d'), w, h);
    t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.gambarGambar.set(nama, t);
    return t;
  }

  /* ---------- Menggambar satu bingkai ---------- */

  ukuran(){
    const k = this.kanvas, dpr = Math.min(window.devicePixelRatio || 1, 1.75) * this.skala;
    const w = Math.max(2, Math.round(k.clientWidth * dpr)), h = Math.max(2, Math.round(k.clientHeight * dpr));
    if(k.width !== w || k.height !== h){ k.width = w; k.height = h; }
    return w / h;
  }

  pasangCahaya(prog, suasana, kamera, pvCahaya){
    const gl = this.gl, u = prog.u, S = suasana;
    gl.uniform3fv(u.uMatahari, satuan(S.arah));
    gl.uniform3fv(u.uWarnaMatahari, S.matahari);
    gl.uniform3fv(u.uLangit, S.langit);
    gl.uniform3fv(u.uTanah, S.tanah);
    gl.uniform3fv(u.uKabut, rgb(S.latar));
    gl.uniform3fv(u.uMata, kamera.mata);
    gl.uniform2fv(u.uJarakKabut, S.kabut || [40, 90]);
    const posisi = new Float32Array(16), warna = new Float32Array(12);
    this.lampu.slice(0, 4).forEach((l, i) => { posisi.set([l.x, l.y, l.z, l.jauh], i * 4); warna.set(l.warna, i * 3); });
    gl.uniform4fv(u.uLampu, posisi);
    gl.uniform3fv(u.uWarnaLampu, warna);
    gl.uniform1f(u.uPakaiBayang, this.pakaiBayang ? 1 : 0);
    gl.uniformMatrix4fv(u.uPVCahaya, false, pvCahaya);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texBayang); gl.uniform1i(u.uBayang, 0);
  }

  bingkai(kamera, suasana){
    const gl = this.gl, rasio = this.ukuran();
    if(gl.isContextLost()) return;
    const semua = new Float32Array(this.tetap.length + this.gerak.length);
    semua.set(this.tetap); semua.set(this.gerak, this.tetap.length);
    const banyak = semua.length / ISI_KOTAK;

    // Layar tegak membuat bidang pandang menyempit, jadi sudutnya dilebarkan.
    const sudut = 2 * Math.atan(Math.tan(kamera.fov / 2) * Math.max(1, Math.min(2.1, 1.45 / rasio)));
    const pv = kali4(perspektif(sudut, rasio, 0.2, 140), lihatKe(kamera.mata, kamera.sasaran));
    const arah = satuan(suasana.arah);
    const pvCahaya = kali4(ortografik(15, 1, 60), lihatKe(arah.map((v, i) => v * 30 + [0, 1, 0][i]), [0, 1, 0]));

    gl.bindVertexArray(this.vaoKotak);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufKotak);
    gl.bufferData(gl.ARRAY_BUFFER, semua, gl.DYNAMIC_DRAW);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);

    if(this.pakaiBayang){
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboBayang);
      gl.viewport(0, 0, this.UKURAN_BAYANG, this.UKURAN_BAYANG);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.pBayang.p);
      gl.uniformMatrix4fv(this.pBayang.u.uPV, false, pvCahaya);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3);
      gl.drawElementsInstanced(gl.TRIANGLES, this.banyakIndeks, gl.UNSIGNED_SHORT, 0, banyak);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    gl.viewport(0, 0, this.kanvas.width, this.kanvas.height);
    const c = rgb(suasana.latar).map(v => Math.pow(v * (1 + v * .12) / (1 + v * .55) * 1.28, 1 / 2.2));
    gl.clearColor(c[0], c[1], c[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.pKotak.p);
    gl.uniformMatrix4fv(this.pKotak.u.uPV, false, pv);
    this.pasangCahaya(this.pKotak, suasana, kamera, pvCahaya);
    gl.drawElementsInstanced(gl.TRIANGLES, this.banyakIndeks, gl.UNSIGNED_SHORT, 0, banyak);

    gl.bindVertexArray(this.vaoTempel);
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.useProgram(this.pTempel.p);
    const u = this.pTempel.u;
    gl.uniformMatrix4fv(u.uPV, false, pv);
    this.pasangCahaya(this.pTempel, suasana, kamera, pvCahaya);
    gl.activeTexture(gl.TEXTURE1); gl.uniform1i(u.uGambar, 1);
    for(const t of [...this.tempelTetap, ...this.tempelGerak]){
      const m = t.m;
      gl.bindTexture(gl.TEXTURE_2D, t.gambar);
      gl.uniform4f(u.uA, m[0], m[1], m[2], m[3]); gl.uniform4f(u.uB, m[4], m[5], m[6], m[7]); gl.uniform4f(u.uC, m[8], m[9], m[10], m[11]);
      gl.uniform2f(u.uUkuran, t.w, t.h); gl.uniform1f(u.uPijar, t.pijar);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.depthMask(true);
    gl.bindVertexArray(null);
    this.gerak = []; this.tempelGerak = [];
  }
}
