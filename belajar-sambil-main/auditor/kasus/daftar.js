/*
  Daftar seluruh stage. Stage tanpa "kasus" tampil sebagai Segera hadir dan
  dilewati saat menentukan stage berikutnya.

  Gambar tiap stage ada di folder ../gambar dengan nama stage-0.webp sampai
  stage-10.webp, berukuran 640 x 360.

  MENAMBAH STAGE BARU: tulis kasusnya di folder ini dengan bentuk yang sama
  seperti roti.js, isi "kasus" di bawah, lalu jalankan
  node scripts/periksa-kasus.mjs untuk memastikan angkanya seimbang.
*/
import tutorial from './tutorial.js';
import roti from './roti.js';
import kardus from './kardus.js';
import fajar from './fajar.js';
import elektro from './elektro.js';
import beton from './beton.js';
import lompat from './lompat.js';
import tekstil from './tekstil.js';
import farma from './farma.js';
import tambang from './tambang.js';
import lentera from './lentera.js';

/*
  hint: banyaknya clue yang boleh diminta dalam satu kali main. Mulai level
  Medium pemain bekerja sendiri.
*/
export const TINGKAT = {
  tutorial: { nama: 'Tutorial', jabatan: 'Latihan', lencana: 'Tutorial', beritahuJumlah: true, hint: 2 },
  intern: { nama: 'Easy', jabatan: 'Audit Intern', lencana: 'Easy (Intern)', beritahuJumlah: true, hint: 2 },
  junior: { nama: 'Medium', jabatan: 'Junior Auditor', lencana: 'Medium (Junior)', beritahuJumlah: false, hint: 0 },
  senior: { nama: 'Hard', jabatan: 'Senior Auditor', lencana: 'Hard (Senior)', beritahuJumlah: false, hint: 0 },
};

export const STAGE = [
  { nomor: 0, tingkat: 'tutorial', kasus: tutorial },
  { nomor: 1, tingkat: 'intern', kasus: roti },
  { nomor: 2, tingkat: 'intern', kasus: kardus },
  { nomor: 3, tingkat: 'intern', kasus: fajar },
  { nomor: 4, tingkat: 'junior', kasus: elektro },
  { nomor: 5, tingkat: 'junior', kasus: beton },
  { nomor: 6, tingkat: 'junior', kasus: lompat },
  { nomor: 7, tingkat: 'junior', kasus: tekstil },
  { nomor: 8, tingkat: 'senior', kasus: farma },
  { nomor: 9, tingkat: 'senior', kasus: tambang },
  { nomor: 10, tingkat: 'senior', kasus: lentera },
];

export const STAGE_SIAP = STAGE.filter(s => s.kasus);
