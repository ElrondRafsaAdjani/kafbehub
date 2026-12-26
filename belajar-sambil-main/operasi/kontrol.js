/*
  Kontrol karakter: keyboard dan joystick di layar.

  PILIHAN DI PENGATURAN

    otomatis  mengikuti alat yang terakhir dipakai. Menyentuh layar menampilkan
              joystick, menekan WASD menyembunyikannya
    keyboard  joystick selalu disembunyikan, misalnya untuk tablet yang
              dipasangi keyboard
    joystick  joystick selalu tampil

  Keyboard tetap berfungsi pada semua pilihan.
*/
const ARAH = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const TOMBOL = { Space: 'ambil', KeyE: 'kerja' };
const JARI = 46;

export class Kontrol {
  // saat: { ambil, kerja, jeda, berubah }
  constructor({ area, stik, kepala, tombol, saat }){
    this.area = area; this.stik = stik; this.kepala = kepala; this.saat = saat;
    this.tekan = new Set(); this.sentuh = null; this.vektor = { x: 0, z: 0 }; this.aktif = false;
    this.pilihan = 'otomatis'; this.memakaiJoystick = matchMedia('(pointer: coarse)').matches;

    window.addEventListener('keydown', (e) => {
      if(!this.aktif || e.ctrlKey || e.metaKey || e.altKey) return;
      if(e.code === 'Escape' || e.code === 'KeyP'){ e.preventDefault(); if(!e.repeat) saat.jeda(); return; }
      if(!ARAH[e.code] && !TOMBOL[e.code]) return;
      e.preventDefault();
      if(this.memakaiJoystick && this.pilihan === 'otomatis') this.ganti(false);
      if(ARAH[e.code]) this.tekan.add(e.code); else if(!e.repeat) saat[TOMBOL[e.code]]();
    });
    window.addEventListener('keyup', (e) => this.tekan.delete(e.code));
    window.addEventListener('blur', () => this.lepas());

    // Joystick muncul di tempat jempol menyentuh, jadi tidak perlu dicari.
    area.addEventListener('pointerdown', (e) => {
      if(!this.aktif || this.sentuh !== null) return;
      if(e.pointerType !== 'mouse' && this.pilihan === 'otomatis') this.ganti(true);
      if(!this.memakaiJoystick) return;
      const b = area.getBoundingClientRect();
      if(e.clientX - b.left > b.width * 0.55) return;
      e.preventDefault();
      this.sentuh = e.pointerId; area.setPointerCapture(e.pointerId);
      this.pusat = [Math.max(JARI + 14, e.clientX - b.left), Math.min(b.height - JARI - 14, e.clientY - b.top)];
      stik.style.left = this.pusat[0] + 'px'; stik.style.top = this.pusat[1] + 'px'; stik.style.bottom = 'auto'; stik.classList.add('pegang');
      this.geser(e);
    });
    area.addEventListener('pointermove', (e) => { if(e.pointerId === this.sentuh) this.geser(e); });
    for(const j of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(j, (e) => { if(e.pointerId === this.sentuh) this.lepasStik(); });

    for(const [nama, b] of Object.entries(tombol)) b.addEventListener('pointerdown', (e) => { e.preventDefault(); if(!this.aktif) return; b.classList.add('tekan'); saat[nama](); setTimeout(() => b.classList.remove('tekan'), 120); });
  }

  geser(e){
    const b = this.area.getBoundingClientRect(), dx = e.clientX - b.left - this.pusat[0], dy = e.clientY - b.top - this.pusat[1], n = Math.hypot(dx, dy), m = Math.min(n, JARI);
    const x = n ? dx / n * m : 0, y = n ? dy / n * m : 0;
    this.kepala.style.transform = `translate(${x}px, ${y}px)`;
    // Dorongan kecil sudah cukup untuk berlari penuh, supaya jempol tidak lelah.
    const k = Math.min(1, m / JARI * 1.35);
    this.vektor = n > 5 ? { x: dx / n * k, z: dy / n * k } : { x: 0, z: 0 };
  }
  lepasStik(){ this.sentuh = null; this.vektor = { x: 0, z: 0 }; this.kepala.style.transform = ''; this.stik.classList.remove('pegang'); this.stik.style.left = this.stik.style.top = this.stik.style.bottom = ''; }
  lepas(){ this.tekan.clear(); if(this.sentuh !== null) this.lepasStik(); }

  ganti(joystick){ if(this.memakaiJoystick !== joystick){ this.memakaiJoystick = joystick; this.saat.berubah(); } }
  atur(pilihan){
    this.pilihan = pilihan;
    this.lepas();
    this.memakaiJoystick = pilihan === 'joystick' || pilihan === 'otomatis' && matchMedia('(pointer: coarse)').matches;
    this.saat.berubah();
  }
  nyalakan(ya){ this.aktif = ya; if(!ya) this.lepas(); }

  // Arah gerak menurut layar: x ke kanan, z ke bawah.
  arah(){
    if(this.vektor.x || this.vektor.z) return this.vektor;
    let x = 0, z = 0;
    for(const t of this.tekan){ x += ARAH[t][0]; z += ARAH[t][1]; }
    const n = Math.hypot(x, z);
    return n ? { x: x / n, z: z / n } : { x: 0, z: 0 };
  }
}
