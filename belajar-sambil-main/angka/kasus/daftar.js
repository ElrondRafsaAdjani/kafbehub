/*
  Daftar seluruh stage. Stage tanpa "kasus" tampil sebagai Segera hadir dan
  dilewati saat menentukan stage berikutnya.

  MENAMBAH STAGE BARU: tulis kasusnya di folder ini dengan bentuk yang sama
  seperti roti.js, isi "kasus" di bawah, lalu jalankan
  node scripts/periksa-kasus.mjs untuk memastikan angkanya seimbang.
*/
import tutorial from './tutorial.js';
import roti from './roti.js';
import elektro from './elektro.js';
import farma from './farma.js';

export const TINGKAT = {
  tutorial: { nama: 'Tutorial', jabatan: 'Latihan', beritahuJumlah: true },
  intern: { nama: 'Mudah', jabatan: 'Audit Intern', beritahuJumlah: true },
  junior: { nama: 'Menengah', jabatan: 'Junior Auditor', beritahuJumlah: false },
  senior: { nama: 'Sulit', jabatan: 'Senior Auditor', beritahuJumlah: false },
};

export const STAGE = [
  { nomor: 0, tingkat: 'tutorial', kasus: tutorial },
  { nomor: 1, tingkat: 'intern', kasus: roti },
  { nomor: 2, tingkat: 'intern' },
  { nomor: 3, tingkat: 'intern' },
  { nomor: 4, tingkat: 'junior', kasus: elektro },
  { nomor: 5, tingkat: 'junior' },
  { nomor: 6, tingkat: 'junior' },
  { nomor: 7, tingkat: 'junior' },
  { nomor: 8, tingkat: 'senior', kasus: farma },
  { nomor: 9, tingkat: 'senior' },
  { nomor: 10, tingkat: 'senior' },
];

export const STAGE_SIAP = STAGE.filter(s => s.kasus);
