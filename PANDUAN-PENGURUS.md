# Panduan Pengurus KAFBE Hub

Panduan untuk yang mengelola kafbehub.vercel.app. Tidak perlu bisa coding.

Ada tiga wewenang pengurus yang terpisah, dan satu halaman pendaftaran yang
belum punya wewenang apa pun:

| Halaman | Untuk apa | Daftar wewenang |
|---|---|---|
| `/operasional` | Jadwal, perubahan sementara, pengajar, pengumuman | koleksi `admins` |
| `/pengajar` | Naskah materi kuliah, dibatasi per mata kuliah | koleksi `pengajarakun` |
| `/pengajar-daftar` | Pendaftaran akun pengajar, menunggu persetujuan | belum punya wewenang |
| `/adminkafbe` | Naskah situs, status fitur, status situs, catatan versi | koleksi `adminutama` |

Ketiga wewenang itu tidak saling mewarisi. Akun operasional tidak bisa membuka
`/adminkafbe` maupun `/pengajar`. Semua halaman di atas juga tidak ditautkan
dari mana pun di situs, kecuali `/pengajar-daftar` yang memang ditautkan dari
`/pengajar` supaya pengajar baru bisa menemukannya.

---

## Bagian 1 - Pemasangan pertama kali

Bagian ini **hanya dikerjakan sekali**, saat sistem baru dipasang. Kalau
halaman operasional sudah bisa dipakai, lompat ke Bagian 2.

Semua langkah di bawah butuh akses ke
[Firebase Console](https://console.firebase.google.com) proyek **kafbe-hub**.

> **Menunya susah dicari?** Tata letak Firebase Console cukup sering berubah,
> jadi lebih aman memakai alamat langsung berikut:
>
> | Untuk langkah | Alamat |
> |---|---|
> | 1.1 Metode masuk | <https://console.firebase.google.com/project/kafbe-hub/authentication/providers> |
> | 1.2 Daftar akun | <https://console.firebase.google.com/project/kafbe-hub/authentication/users> |
> | 1.3 Isi database | <https://console.firebase.google.com/project/kafbe-hub/firestore/databases/-default-/data> |
> | 1.4 Aturan keamanan | <https://console.firebase.google.com/project/kafbe-hub/firestore/databases/-default-/rules> |
>
> Halaman Firestore punya beberapa tab berjajar di atas panel utama, kira-kira
> **Data · Rules · Indexes · Usage**. Kalau yang tampil justru grafik Reads dan
> Writes, berarti Anda sedang berada di tab **Usage**, bukan **Data**.

### 1.1 Aktifkan metode masuk

1. Firebase Console → **Authentication** → **Get started**
2. Tab **Sign-in method** → pilih **Email/Password** → **Enable** → **Save**

Jangan aktifkan metode lain kalau tidak dibutuhkan.

### 1.2 Buat akun admin pertama

1. Tab **Users** → **Add user**
2. Isi email dan password

Pakai **email yang benar-benar Anda miliki**. Kalau memakai alamat karangan,
fitur "lupa password" tidak akan bisa dipakai dan satu-satunya jalan
memulihkan akun adalah lewat Firebase Console.

Password minimal 6 karakter, tapi pakailah yang jauh lebih panjang. Akun ini
bisa mengubah seluruh jadwal yang dilihat semua mahasiswa.

### 1.3 Daftarkan akun itu sebagai admin

Punya akun saja **belum cukup**. Wewenangnya ditentukan di sini.

1. Salin **User UID** akun tadi dari tab Users
2. **Firestore Database** → **Data** → **Start collection**
   - Collection ID: `admins`
   - Document ID: tempel **User UID** tadi
   - Field: `nama` (type: string), isi nama orangnya
3. **Save**

### 1.4 Pasang aturan keamanan

1. **Firestore Database** → tab **Rules**
2. Hapus seluruh isinya
3. Buka file [`firestore.rules`](firestore.rules) di repo ini, salin seluruh isinya, tempel
4. **Publish**

> Langkah ini **wajib**. Tanpa aturan itu, halaman operasional tidak bisa
> menyimpan apa pun, dan yang lebih berbahaya, data bisa saja terbuka untuk
> siapa pun. Setiap kali `firestore.rules` di repo diubah, isinya harus
> ditempel ulang ke sini, karena Firebase tidak membacanya dari GitHub.

### 1.5 Isi data pertama kali

1. Buka <https://kafbehub.vercel.app/operasional>
2. Masuk dengan akun tadi
3. Tab **Upload dan Download** → upload file Informasi Kelas Asistensi semester berjalan

Cara kerjanya dijelaskan di bagian **Upload dan Download** di bawah. Perubahan sementara
tidak ada di file itu, jadi masukkan manual lewat tabnya sendiri.

---

## Bagian 2 - Pemakaian sehari-hari

Alamatnya: **<https://kafbehub.vercel.app/operasional>**

Halaman ini **sengaja tidak ditautkan** dari mana pun di situs. Simpan
alamatnya sebagai bookmark.

### Mata Kuliah

Daftar acuan kode dan nama. **Isi tab ini dulu sebelum membuat jadwal**, karena
jadwal hanya boleh memakai kode yang terdaftar di sini. Itu yang menjaga agar
satu mata kuliah tidak ditulis dengan nama berbeda-beda.

Mengubah kode di sini otomatis memperbarui semua jadwal yang memakainya.
Menghapus mata kuliah yang masih dipakai jadwal akan ditolak.


**Grup mata kuliah.** Pengurus bisa membuat grup sendiri di kotak **Grup
mata kuliah**, misalnya "Mahasiswa baru" dan "Mahasiswa lama": tambah, ganti
nama, atau hapus (menghapus grup tidak menghapus mata kuliahnya, hanya
membuatnya tanpa grup). Tiap mata kuliah dimasukkan ke satu grup lewat kolom
**Grup** di tabel atau di formulir, dan tabelnya punya filter per grup.

Grup dipakai di **Buat banyak sekaligus** (tab Perubahan Sementara): pilih
**Grup mata kuliah**, lalu **Tampilkan kelas** hanya menampilkan kelas grup
itu. Misalnya, saat mahasiswa lama UTS dan kelas mahasiswa baru dijadikan
online, pilih grup "Mahasiswa baru" dan jenis "online".

Grup **hanya dipakai di halaman operasional**: tidak tampil ke mahasiswa,
tidak ikut ke file Excel hasil download, dan tidak berubah saat upload
Excel. Grupnya disimpan di koleksi Firestore `grupmatkul`.
### Jadwal Permanen

Jadwal mingguan yang berulang. Sistem menolak menyimpan bila:

- kode mata kuliahnya belum terdaftar
- jam selesai tidak lebih akhir daripada jam mulai
- kombinasi kode dan KP yang sama sudah ada
- **ruangannya bentrok**, yaitu ruang yang sama pada hari yang sama dengan jam
  yang saling menimpa

Ada juga peringatan kuning yang tidak menghalangi, misalnya satu mata kuliah
punya dua KP di jam beririsan. Kalau memang benar, tekan Simpan sekali lagi.

### Perubahan Sementara

Berlaku hanya pada satu tanggal. Tiga jenisnya:

| Jenis | Untuk apa |
|---|---|
| Kelas ditiadakan | Tanggal merah atau acara kampus, tanpa kelas pengganti |
| Kelas jadi online | Jam tetap, kelas berlangsung online. Di halaman jadwal ruangnya berubah jadi label **Online** |
| Dipindah ke tanggal lain | Kelas diganti di hari lain, sekalian atur jam dan ruangnya |
| **Dipindah, jadwalnya menyusul** | Perpindahannya sudah pasti, tapi belum tentu kapan dan di mana |
| Pindah ruangan saja | Jam tetap, hanya ruangnya berubah hari itu |

#### Dipindah, jadwalnya menyusul

Dipakai kalau sudah pasti kelasnya tidak jadi berlangsung pada tanggal itu dan
akan diganti, tapi tanggal, jam, atau ruang penggantinya belum ditentukan.

Kotak tanggal pengganti, jam, dan ruang **boleh dikosongkan**. Yang dikosongkan
tampil ke mahasiswa sebagai **menyusul**, jadi bisa diisi sebagian:

- Semua kosong: "Penggantinya tanggal dan jam menyusul, di ruang menyusul."
- Tanggal dan jam sudah ada, ruang belum: kelas penggantinya ikut tampil pada
  tanggal itu, dengan kolom ruang tertulis **Menyusul**.

Yang tetap ditolak adalah pengisian setengah jalan, misalnya jam mulai diisi
tapi jam selesai tidak, atau tanggal diisi tapi jamnya tidak. Keadaan seperti
itu biasanya bukan "belum ditentukan" melainkan lupa mengisi, dan kalau
diteruskan akan tampil ke mahasiswa sebagai jam yang tidak masuk akal.

Di halaman jadwal, kelas ini diberi label kuning **Jadwal menyusul**, bukan
merah seperti "Ditiadakan". Warnanya sengaja dibedakan karena kelasnya bukan
hilang, hanya belum jelas kapan dan di mana.

Begitu tanggal dan jamnya sudah pasti, ubah jenisnya menjadi **Dipindah ke
tanggal lain** supaya tampil sebagai kelas pengganti yang utuh.

#### Ditiadakan dan diganti bukan hal yang sama

Di halaman jadwal, kelas yang tidak berlangsung dibedakan menjadi tiga label
dengan warna berbeda:

| Label | Warna | Artinya |
|---|---|---|
| **Ditiadakan** | merah | Tidak ada kelas penggantinya |
| **Diganti** | biru | Ada penggantinya, dan sudah ditentukan kapan serta di mana |
| **Jadwal menyusul** | kuning | Ada penggantinya, tapi belum ditentukan |

Untuk yang **Diganti** dan **Jadwal menyusul**, mahasiswa langsung membaca
keterangan seperti *"Diganti pada Rabu, 26 Agustus 2026, pukul 18.30 - 20.10,
di ruang EA 02.05."* Bagian yang belum ditentukan tertulis *menyusul*, bukan
dikosongkan.

Perbedaan ini muncul sendiri dari jenis perubahan yang dipilih, jadi tidak ada
yang perlu diatur khusus.

Sistem memeriksa bahwa tanggal yang dipilih memang jatuh pada hari kelas itu
berlangsung. Pemeriksaan ini berjalan **seketika** begitu kelas dan tanggalnya
terisi, jadi tidak perlu menunggu tombol Simpan ditekan. Untuk kelas yang dipindah, ruang tujuannya juga diperiksa agar
tidak menabrak kelas rutin maupun kelas pengganti lain.

Perubahan yang tanggalnya sudah lewat tidak mengganggu tampilan dan otomatis
hilang sendiri dari halaman publik. Rapikan sekali-sekali agar daftarnya enak
dibaca.

#### Membuat banyak sekaligus

Untuk kejadian yang menyentuh puluhan kelas, misalnya sepekan kuliah online
saat orientasi, jangan memasukkannya satu per satu. Buka **"Buat banyak
sekaligus"** di tab yang sama.

1. Pilih jenisnya: **online** atau **ditiadakan**
2. Isi **dari tanggal** dan **sampai tanggal**, misalnya Senin sampai Jumat
3. Tekan **Tampilkan kelas**

Semua kelas yang jatuh pada rentang itu muncul sebagai daftar centang, sudah
tercentang semua. **Hapus centang** pada kelas yang tidak terdampak, lalu tekan
**Buat sekaligus**.

**Catatan umum** dipakai semua kelas. Bila satu kelas butuh catatan lain,
isi **catatan khusus** di baris kelas itu; catatan khusus menggantikan
catatan umum untuk kelas tersebut saja.

Story Instagram untuk perubahan massal **tidak digabung**: tiap kelas dibuat
story-nya sendiri lewat tombol **Story IG** di barisnya pada tabel
perubahan.

Beberapa hal yang otomatis dijaga:

- Kelas yang **sudah punya perubahan sendiri** pada tanggal itu dilewati, tidak
  ditimpa, karena entri manual lebih spesifik daripada pembuatan massal
- Rentang lebih dari 31 hari ditolak, sebagai pengaman dari salah ketik tanggal

**Membatalkan.** Tiap pembuatan massal diberi penanda kelompok dan muncul di
kotak **"Hasil pembuatan massal"**. Satu tombol di situ menghapus seluruh
anggotanya sekaligus. Tanpa itu, membatalkan berarti menghapus puluhan baris
satu per satu, yaitu persoalan yang justru ingin dihindari.

#### Story Instagram

Perubahan jadwal bisa langsung dijadikan story pengumuman untuk Instagram
KAFBE. Teks pengumumannya ditempelkan ke **template hasil upload tim** di tab
**PR**, jadi story baru bisa dibuat setelah upload template periode itu. Daftar kelas yang berubah ditulis langsung di story, jadi tidak
perlu lagi menempelkan tangkapan layar tabel Excel. Situs ini tidak
upload apa pun ke Instagram. Gambarnya perlu Anda download atau salin,
lalu upload sendiri.

**Perubahan sementara.** Centang perubahan yang ingin diumumkan, lalu tekan
**Buat story Instagram**. Kotak centang di kepala tabel mencentang semua
perubahan yang belum lewat. Bisa juga langsung menekan **Story IG** di satu
baris. Perubahan hasil pembuatan massal juga punya tombol ini di tiap
barisnya, jadi story-nya dibuat per kelas.

**Perpindahan permanen.** Setelah mengubah hari, jam, atau ruang sebuah
kelas di tab Jadwal Permanen, muncul tombol **Buat story perpindahan
permanen** yang sudah memuat jadwal lama dan jadwal barunya. Tombol
**Story IG** di tiap baris tabel juga bisa dipakai, tetapi tanpa jadwal lama.

**Jendela story bekerja seperti Canva.** Ada empat elemen terpisah: header
(judul), body (kalimat pembuka), daftar kelas, dan footer (misalnya TERIMA
KASIH):

- Tulisan keempatnya bisa disunting di kotak isian sebelah kiri. Isinya
  sudah disusun otomatis dari data jadwal
- Di preview, drag elemennya untuk memindahkan, drag pegangan kiri/kanan
  untuk mengubah lebar, dan pegangan bawah daftar kelas untuk mengubah
  tingginya. Mengeklik elemen di preview langsung membuka isian tulisannya
- Kata yang diapit tanda bintang, misalnya `*PERMANEN*`, memakai warna
  sekunder. Yang diapit dua bintang, misalnya `**TF 02.02**`, ditulis tegas:
  tebal, dengan warna isi dan warna garis tepi teks perpindahan dari tab PR. Jadwal semula
  dan jadwal baru di daftar kelas otomatis ditulis tegas. Di daftar kelas,
  baris kosong memisahkan kelas
- Posisi yang digeser di sini hanya berlaku untuk story itu. **Kembalikan
  posisi awal** memakai lagi posisi dari tab PR

Lalu tekan **Download** atau **Salin**. Di smartphone, **Bagikan** membuka menu
bagikan, jadi gambarnya bisa langsung dikirim ke Instagram. Bila daftar
kelasnya terlalu panjang untuk satu story, story dibagi otomatis dan diberi
nomor.

**Tab PR.** Tab ini punya empat sub-tab, satu untuk tiap jenis pengumuman:
**Perpindahan jadwal sementara**, **Perpindahan jadwal permanen**,
**Perpindahan ruangan sementara**, dan **Kelas online**. Tiap sub-tab punya
template dan pengaturannya sendiri. Pengumuman kelas ditiadakan dan
campuran beberapa jenis memakai template perpindahan jadwal sementara.
Jenis yang belum punya gambar template sendiri meminjam gambar template itu
(tetap dengan teks dan pengaturan milik jenisnya), dan
**Salin template dan pengaturan dari** menyalin template beserta seluruh
pengaturan dari jenis lain supaya tidak perlu diatur dari nol.

Upload template cukup **sekali per periode kepengurusan**, lalu dipakai untuk
semua story selama periode itu. Periode berikutnya cukup upload template
baru; template lama otomatis tergantikan (ada konfirmasi dulu sebelum
menimpa).
konfirmasi dulu sebelum menimpa).

- **Teks** header, body, daftar kelas, dan footer tiap jenis bisa diubah.
  Penanda dalam kurung kurawal diisi otomatis dari data jadwal saat story
  dibuat, misalnya `{kelas}`, `{tanggal}`, `{semula}`, dan `{menjadi}`;
  daftar lengkapnya ada di bagian **Penanda yang bisa dipakai**. Teks daftar
  kelas dipakai untuk tiap kelas, dan baris yang semua penandanya kosong
  (misalnya `{catatan}` tanpa catatan) dihilangkan. Mengeklik elemen di
  preview langsung membuka isian teksnya. Pengumuman kelas ditiadakan dan
  campuran beberapa jenis tetap disusun otomatis
- Template berukuran 1080 × 1920 (PNG atau JPG) dan sudah memuat semua
  hiasan: batik, logo, PENGUMUMAN, kartu putih, ornamen, dan slogan. Situs
  hanya menulis teks (judul, kalimat pembuka, daftar kelas, dan footer bila
  diisi), jadi bagian itu dikosongkan di template
- **Font** dipilih dari daftar seluruh Google Fonts, lengkap dengan contoh
  tulisannya. Font primer untuk header dan footer, font sekunder untuk body
  dan daftar kelas.
  Saat ini: Lilita One dan Fredoka
- **Ukuran dan spasi** tiap elemen memakai satuan yang sama dengan Canva,
  jadi angkanya bisa disalin langsung dari desain Canva:
  - *Ukuran* dalam pt. Pada desain 1080 × 1920, 1 pt = 1,33 px, jadi ukuran
    60 di Canva tergambar 80 px. (Dulu ukuran di sini dalam px, sehingga
    angka yang sama tampak jauh lebih kecil daripada di Canva. Pengaturan
    lama sudah diubah otomatis ke pt.)
  - *Spasi baris* seperti Line spacing di Canva, misalnya 1.4
  - *Spasi huruf* seperti Letter spacing di Canva, per seribu em, misalnya
    0 atau 50
  - *Ketebalan*; bila tidak tersedia pada font itu, dipakai yang terdekat
    (Lilita One hanya punya 400)
  - *Garis tepi* (outline) dalam piksel pada gambar 1080 × 1920, dengan
    warnanya sendiri. Isi 0 bila tanpa garis tepi
  - Header, body, daftar kelas, dan footer masing-masing punya pengaturan
    sendiri
  - Bila daftar kelas lebih panjang dari kotaknya, hurufnya diperkecil
    otomatis. Kalau tulisannya tampak lebih kecil dari angka yang diisi,
    tarik pegangan bawah daftar kelas supaya kotaknya lebih tinggi
- **Teks footer bawaan**, misalnya TERIMA KASIH, tetap bisa diubah di tiap
  story. Kosongkan bila tulisan itu sudah ada di gambar template
- **Warna** primer untuk seluruh teks biasa, sekunder untuk kata yang
  diapit `*...*`. **Teks perpindahan** (jadwal yang berubah, `**...**`)
  punya dua warna sendiri, warna isi dan warna garis tepi, serta tebal garis
  tepinya (0 berarti tanpa garis). Awalnya sama dengan warna sekunder dan
  primer, dengan garis 3 px. Kode hex bisa diketik langsung
- **Posisi** keempat elemen diatur dengan drag di preview, sama
  seperti di jendela story. Yang disimpan di sini menjadi posisi awal semua
  story
- Tekan **Simpan pengaturan** setelah semuanya pas. Cukup diatur sekali
  setiap kali template diganti
- **Download template** mengambil template yang sedang dipakai, misalnya
  untuk disunting desainer periode berikutnya

Template disimpan di koleksi Firestore `templateig`. Aturan aksesnya ada di
`firestore.rules`, jadi setelah pembaruan ini isi file itu perlu ditempel
ulang di Firebase Console (langkah 1.4).

### Pengajar

Nama dan NRP pengajar untuk tiap KP. Mata kuliahnya dipilih dari daftar **Mata
Kuliah**, jadi kode yang belum terdaftar di sana tidak bisa dipakai.

Satu KP boleh punya lebih dari satu pengajar. Kolom KP menampilkan saran
berdasarkan jadwal mata kuliah yang sedang dipilih.

Sistem menolak menyimpan bila:

- NRP yang sama didaftarkan dua kali pada KP yang sama
- NRP yang sama mengajar kelas lain yang **jamnya beririsan**, karena satu orang
  tidak mungkin berada di dua ruang pada waktu bersamaan

Kelas yang bersambung, misalnya 08.00–10.00 lalu 10.00–12.00, tidak dianggap
bentrok.

> **Data ini tidak tampil ke mahasiswa.** Hanya halaman operasional yang
> memakainya, dan isinya tidak ikut ditulis ke dokumen yang dibaca pengunjung.

### Upload dan Download

Tab ini menjembatani file **Informasi Kelas Asistensi** yang tiap semester
disusun pengurus dengan data yang dipakai situs.

**Download.** Menyusun file Excel dari data yang sedang tersimpan. Karena
file ini disusun ulang tiap kali download, Excel lama tidak perlu ikut disunting
setiap ada perubahan jadwal. Ubah di halaman ini, lalu download ketika file itu
dibutuhkan untuk dibagikan.

Bentuknya dibuat semirip file yang biasa diedarkan: kepala tabel berwarna
merah dengan tulisan putih, seluruh sel bergaris, kolom kode dan nama mata
kuliah digabung ke bawah untuk semua KP-nya, dan baris kepalanya dibekukan
supaya tetap terlihat saat scroll. Pada lembar Tim Pengajar, kolom KP ikut
digabung untuk pengajar yang mengampu kelas yang sama. Lembar Contact Koor dan
Tim Pengajar juga diberi baris judul seperti aslinya.

**Upload.** Membaca file Excel dan memasukkan isinya ke database. Empat
lembar dibaca:

| Lembar | Mengisi |
| --- | --- |
| Jadwal + Ruang Kelas | Mata Kuliah dan Jadwal Permanen |
| Tim Pengajar | Pengajar |
| google classroom | Kode Google Classroom |
| Contact Koor | Koordinator Mata Kuliah |

Lembar **Rekap Jumlah Ngajar** sengaja tidak dibaca dan tidak ikut ditulis,
karena isinya hitungan yang bisa diturunkan sendiri dari lembar Tim Pengajar.

File tidak langsung disimpan. Tombol **Bandingkan dengan data di web**
membaca file itu, lalu menampilkan perbedaannya baris per baris. Tidak ada
satu pun mata kuliah, jadwal, ruang, atau pengajar yang berubah sampai tombol
**Simpan perubahan** ditekan.

Tiap baris diberi tanda, dengan warna sekaligus kata supaya tetap terbaca kalau
halamannya dicetak hitam putih:

| Tanda | Warna | Artinya |
| --- | --- | --- |
| Baru | hijau | ada di file, belum ada di web |
| Berubah | kuning | ada di keduanya, isinya berbeda |
| Dihapus | merah | ada di web, tidak ada di file, dan akan dibuang |
| Dibiarkan | biru muda | ada di web, tidak ada di file, tapi tidak disentuh |

Pada baris yang berubah, nilai lamanya ditampilkan dicoret di sebelah kiri dan
nilai barunya ditebalkan di sebelah kanan, jadi arah perubahannya kelihatan
tanpa membuka tab lain. Yang isinya sudah sama tidak ditulis ulang, dan
jumlahnya disebut di kepingan hitungan paling atas.

Tiap baris bisa diperlakukan sendiri-sendiri lewat tiga tindakan:

| Tindakan | Gunanya |
| --- | --- |
| Kotak centang di kolom Simpan | menentukan baris itu ikut tersimpan atau tidak. Baris yang centangnya dilepas berubah menjadi abu-abu berlabel "Tidak disimpan" dan tetap tinggal di daftar |
| Tombol **Ubah** | menyunting nilai yang akan disimpan, misalnya membetulkan ruang atau jam yang salah ketik di Excel. Kode dan KP kelas yang sudah ada di web dikunci, karena keduanya penanda yang menghubungkan baris itu dengan data yang tersimpan |
| Tanda silang | membuang baris itu dari daftar sama sekali. Kalau ternyata masih dibutuhkan, tekan tombol bandingkan sekali lagi |

Suntingan pada satu baris diperiksa saat tombol **Simpan baris** ditekan. Jam
yang terbalik dan kolom wajib yang dikosongkan ditolak di tempat, jadi tidak
sampai tersimpan. Yang disimpan nanti persis yang terlihat di layar, termasuk
hasil suntingan itu.

Angka pada tombol simpan dan pada tiap judul bagian mengikuti pilihan Anda,
misalnya "2 dari 3 disimpan". Kalau tidak ada satu pun baris yang dicentang,
tombol simpannya mati sendiri.

Baris yang tidak bisa dibaca, misalnya jam yang formatnya kacau, masuk ke
bagian **Baris yang dilewati** beserta nomor barisnya di Excel.

Bentuk lembarnya boleh seperti file aslinya, dengan sel kode dan nama mata
kuliah yang digabung ke bawah, tiap KP memakan dua baris, dan baris kosong
penyekat. Catatan kerja yang biasa ditulis di kolom jauh, seperti "ganti
jadwal" dan "Y", tidak mengganggu pembacaan. Jam ditulis seperti
`13.00 - 14.40`. File hasil download juga bisa dipakai lagi untuk upload apa adanya.

Centang **Hapus data yang tidak ada di file** menentukan keadaan awal baris
merahnya. Tanpa centang itu, semua baris yang ada di web tapi tidak ada di
file tampil sebagai "Dibiarkan" dan tidak akan disentuh. Dengan centang itu,
semuanya langsung tercentang sebagai "Dihapus". Apa pun pilihannya, tiap baris
tetap bisa diatur satu per satu sesudahnya, jadi menghapus satu kelas saja pun
bisa tanpa ikut membuang yang lain.

Kelas yang dihapus menyeret perubahan sementara yang menunjuknya, supaya tidak
ada perubahan yatim yang menunjuk kelas yang sudah tidak ada.

Mengubah centang itu setelah perbandingan tersusun akan membatalkan
ringkasannya, karena isinya sudah tidak lagi menggambarkan apa yang akan
terjadi. Tekan tombol bandingkan sekali lagi.

**Koordinator Mata Kuliah** dikelola di tab ini juga, sedangkan **kode Google
Classroom** punya tab sendiri, **Google Classroom**. Keduanya tetap ikut terisi
saat upload file Excel di sini. Keduanya hanya dipakai pengurus,
tidak ditampilkan ke mahasiswa, dan tidak bisa dibaca pengunjung sama sekali.
Kode kelas adalah kunci masuk Google Classroom, dan daftar kontak koordinator berisi
nomor pribadi, jadi keduanya ditutup di aturan keamanan.

> Kode di lembar **Contact Koor** kerap berbeda dari kode di lembar jadwal,
> karena mengikuti kurikulum yang lain. Karena itu kolom kodenya tidak dipaksa
> cocok dengan daftar Mata Kuliah, dan barisnya tetap tersimpan apa adanya.

### Akun Operasional

Antrean calon pengurus yang mendaftar sendiri lewat link **Daftar akun
baru** di halaman masuk `/operasional`. Pendaftar mengisi nama, NRP, email,
dan password. Sampai diterima, akunnya bisa masuk tetapi hanya melihat
keterangan bahwa pengajuannya masih menunggu.

Tiap baris punya tiga tindakan:

- **Terima.** Orang itu langsung menjadi admin operasional: bisa mengubah semua
  jadwal, menerima pendaftar berikutnya, dan mencabut admin operasional lain
  termasuk Anda. Karena itu tombolnya minta ditekan dua kali, dan pastikan
  Anda mengenal orangnya.
- **Tolak.** Wajib disertai alasan, yang akan dibaca pendaftar saat mencoba
  masuk. Barisnya tetap ada, sehingga orang yang sama tidak bisa mendaftar
  lagi dengan email itu.
- **Hapus.** Membuang baris yang belum diangkat, dan justru itulah yang
  membuka kesempatan mendaftar ulang.

Di bawah antreannya ada daftar **Pengurus aktif**: semua akun yang saat ini
bisa membuka halaman ini, beserta tingkatnya, siapa yang mengangkatnya, dan
kapan. Akun yang dibuat langsung lewat Firebase Console tercatat diangkat oleh
"Firebase Console".

#### Dua tingkat pengurus

| Tingkat | Siapa | Bisa dicabut dari web? |
|---|---|---|
| **Admin operasional** | Anggota operasional yang mendaftar dan diterima, biasanya memakai email UBAYA dengan NRP | Ya, oleh pengurus lain |
| **Admin absolut** | Pemegang tetap, saat ini akun pemilik situs | Tidak, oleh siapa pun |

Wewenang keduanya di halaman ini sama. Bedanya hanya satu: admin absolut tidak
bisa dicabut lewat web. Ia adalah pembatas terakhir. Akun admin operasional yang
diambil alih bisa mencabut admin operasional lain, tetapi tidak pernah bisa
menyingkirkan admin absolut, sehingga admin absolut selalu bisa membereskannya.

Tanda absolut **hanya bisa dipasang lewat Firebase Console**, tidak dari web:
buka koleksi `admins`, buka dokumen pengurusnya, lalu tambahkan field
`absolut` bertipe boolean dengan nilai `true`. Aturan Firestore menolak dokumen
yang membawa kolom itu saat dibuat dari web, dan menolak semua pengubahan dari
web, jadi tidak ada jalan mengangkat diri sendiri menjadi absolut.

#### Mencabut admin operasional

Tekan **Cabut** pada barisnya di daftar Pengurus aktif. Pencabutannya diminta
dikonfirmasi dua kali: pertama kotak peringatan, kedua mengetik ulang nama
orangnya. Yang kedua sengaja bukan sekadar tombol OK lagi, karena tombol OK
kedua terlalu mudah ditekan sambil lalu.

Akibatnya langsung. Orang itu tidak bisa lagi membuka halaman operasional,
bahkan jika halamannya sedang terbuka di browser, dan saat mencoba masuk ia
membaca keterangan bahwa wewenangnya sudah dicabut. Baris pengajuannya berubah
menjadi **Dicabut** dan tetap ada, jadi kalau pencabutannya keliru, wewenangnya
bisa diberikan lagi lewat tombol **Putuskan** pada baris itu.

Anda tidak bisa mencabut diri sendiri. Kalau memang ingin berhenti, minta
pengurus lain yang mencabut.

### Pengumuman

Tampil di halaman utama. Centang **Sematkan** untuk menaruhnya paling atas.
Kosongkan tanggal mulai dan selesai kalau ingin tampil terus.

### Log

Catatan setiap penambahan, perubahan, dan penghapusan yang dilakukan di halaman
operasional, lengkap dengan waktu dan pelakunya. Yang tercatat mencakup mata
kuliah, jadwal permanen beserta ruangnya, perubahan sementara, pengajar,
pengumuman, kode Google Classroom, koordinator, pembuatan massal, dan
penyimpanan dari file Excel.

Catatan aksi **Ubah** menyebut apa persisnya yang berubah, kolom per kolom,
misalnya "ruang SGFBE menjadi EC 04.04" atau "hari Kamis menjadi Jumat; jam
15.45 - 17.20 menjadi 13.00 - 14.40". Kolom yang tidak berubah tidak ikut
disebut. Perubahan sementara ditulis sebagai satu kalimat utuh, misalnya
"Statistika II KP A dipindah dari Kamis, 10 September 2026 15.45 - 17.20 di
SGFBE ke Jumat, 11 September 2026 13.00 - 14.40 di EA 02.05".

Waktunya diambil dari server, bukan dari jam komputer yang dipakai, dan
ditampilkan dalam waktu Jakarta. Jadi catatannya tetap benar walau ada yang jam
komputernya meleset atau membukanya dari zona waktu lain.

Tersedia kotak pencarian, filter aksi, jenis data, pelaku, dan rentang
tanggal, serta pilihan urutan. Filter bekerja pada catatan yang sedang
termuat, yaitu 200 catatan terbaru. Tombol **Muat catatan yang lebih lama**
menambah 200 berikutnya, dan **Refresh** mengambil yang paling baru.

Baris pada tab lain diberi warna berbeda menurut aksinya: hijau untuk
penambahan, kuning untuk perubahan, merah untuk penghapusan, biru untuk
pembuatan massal, dan abu-abu untuk penyimpanan dari Excel.

> **Catatan tidak bisa dihapus dari web, oleh siapa pun.** Aturan Firestore
> hanya mengizinkan menambah. Itu memang inti gunanya: catatan yang bisa
> dirapikan sendiri oleh pelakunya tidak bisa dipakai menelusuri apa pun.
> Kalau suatu saat catatannya sudah terlalu banyak dan ingin dipangkas, itu
> hanya bisa dikerjakan lewat Firebase Console, pada koleksi `log`.

Upload Excel dicatat sebagai satu baris berisi hitungan, bukan satu baris per
data. Satu file bisa berisi ratusan baris, dan mencatatnya satu per satu akan
menenggelamkan catatan lain yang justru dicari orang.

---

## Bagian 2B - Halaman Admin Situs (`/adminkafbe`)

Halaman terpisah dari `/operasional`, dengan daftar wewenang sendiri. Di sini
diatur **tampilan** situs: naskah judul dan keterangan, status tiap fitur, dan
status seluruh situs.

Yang **tidak** diatur di sini: isi materi, isi jadwal, dan isi permainan.
Semua itu tetap lewat `/operasional` atau lewat file materinya.

### Kenapa akun operasional tidak bisa masuk

Wewenangnya ditentukan koleksi `adminutama`, bukan `admins`. Keduanya terpisah
dan tidak saling mewarisi. Pengurus operasional berganti tiap kepengurusan dan
jumlahnya banyak, sedangkan yang boleh menutup situs sebaiknya sedikit.

Cara memberi akses admin utama ada di **Bagian 3**.

### Aturan yang paling sering bikin bingung

**Naskah dan status fitur hanya bisa diubah saat situs berstatus
maintenance.** Selama situs aktif, semua kotak isian mati dan tombol
simpannya menolak bekerja.

Ini bukan sekadar tombol yang dimatikan di halaman. Aturan Firestore menolak
penyimpanannya di server, jadi tidak bisa dilewati dengan cara apa pun.

Urutan kerjanya:

1. Buka tab **Status Situs**, pilih **Maintenance**, tekan **Terapkan status**.
   Mulai saat ini pengunjung melihat layar pemberitahuan.
2. Kerjakan perubahannya di tab **Tampilan Situs**, lalu tekan
   **Simpan perubahan**.
3. Kembali ke **Status Situs**, pilih **Aktif**, tekan **Terapkan status**.

Palang berwarna di bagian atas halaman selalu menunjukkan keadaan yang sedang
berlaku, lengkap dengan tombol pintas untuk berpindah status.

### Tab Dashboard

Catatan kunjungan halaman publik. Halaman `/adminkafbe` dan `/operasional`
sengaja tidak ikut dihitung, supaya angkanya tidak naik sendiri tiap kali
dashboard ini dibuka.

Rentangnya dipilih lewat tombol **1 hari, 1 minggu, 1 bulan, 3 bulan, 6 bulan**.
Pada rentang 1 hari grafiknya berisi 24 batang per jam, selebihnya satu batang
per hari. Arahkan mouse ke sebuah batang untuk melihat angka persisnya.

Yang ditampilkan: halaman dibuka hari ini, bulan ini, dan pada rentang terpilih;
jumlah device berbeda; rata-rata lama membuka halaman; jam paling ramai;
serta daftar halaman yang paling sering dibuka.

> **Pencatatan dimulai sejak fitur ini dipasang.** Hari-hari sebelumnya tidak
> punya data dan memang akan kosong. Grafik enam bulan baru benar-benar penuh
> setelah situs berjalan enam bulan.

**Tiga hal yang perlu diingat saat membaca angkanya:**

Lama kunjungan dicatat pada saat halaman ditinggalkan, dan browser tidak
menjamin ada waktu untuk mengirimnya. Kunjungan yang sangat singkat atau tab
yang ditutup paksa bisa tidak terhitung, jadi rata-ratanya perkiraan.

Device dihitung dari penanda acak yang disimpan browser. Satu orang yang
memakai smartphone dan laptop terhitung dua, dan orang yang membersihkan data
browser akan terhitung sebagai device baru.

Angkanya ditulis langsung dari browser pengunjung, jadi secara teknis bisa
dinaikkan orang yang memang berniat begitu. Bacalah sebagai gambaran ramai
sepinya kunjungan, bukan hitungan yang bisa dipertanggungjawabkan.

### Tab Tampilan Situs

Isinya **halaman publik yang digambar ulang apa adanya**, bukan daftar kotak
isian. Kartu yang Anda lihat di sini sama persis dengan yang dilihat mahasiswa,
lengkap dengan warna, lencana, dan tombolnya.

Tab ini terbagi dua. Di atas ada **Elemen Bersama**, yaitu tiga bagian yang
muncul di semua halaman sekaligus. Di bawahnya ada **Isi Tiap Halaman**, yaitu
cerminan tadi.

#### Elemen Bersama

| Saklar | Kalau dimatikan |
|---|---|
| Kepala navigasi | Navigation bar di atas halaman hilang dari seluruh situs |
| Penutup halaman | Bagian paling bawah, berisi kalimat penutup dan nomor versi, ikut hilang |
| Saklar bahasa ID dan EN | Tombol pengganti bahasa hilang dan situs tampil dalam bahasa Indonesia saja |

Ketiganya berlaku untuk seluruh situs, bukan satu halaman saja. Sama seperti
naskah, saklarnya hanya bisa digeser saat situs berstatus maintenance, dan
baru berlaku setelah **Simpan perubahan** ditekan.

Pengunjung yang terakhir kali memilih bahasa Inggris akan dikembalikan ke
bahasa Indonesia begitu saklar bahasa dimatikan. Tanpa itu halamannya akan
terkunci berbahasa Inggris tanpa satu pun tombol untuk kembali.

#### Memilih satu halaman

Daftar **Halaman yang ditampilkan** menyaring cermin supaya hanya satu halaman
yang tampil. Ini yang dipakai kalau Anda sedang mengerjakan satu mata kuliah
saja. Pilih **Semua halaman** untuk melihat seluruh situs sekaligus seperti
sebelumnya. Kotak **Cari isi** di sebelahnya tetap bekerja atas naskah yang
sedang berlaku, bukan atas nama kuncinya saja.

Tiap kartu punya dua alat di pojok kanan atas:

| Alat | Gunanya |
|---|---|
| **Ubah** | Membuka jendela penyuntingan: status fitur, judul, keterangan, dan tombol, dalam dua bahasa |
| Pegangan **⠿** | Drag untuk menukar urutan kartu |

Naskah yang bukan milik kartu, misalnya judul bagian dan kalimat pembuka,
diubah lewat tombol **Ubah teks bagian** di kepala tiap bingkai.

Semua perubahan baru tercatat di layar. Yang membuatnya berlaku di situs publik
tetap tombol **Simpan perubahan** di atas.

#### Palang perubahan yang belum disimpan

Naskah, status fitur, dan urutan kartu diubah dulu di layar lalu baru ditulis
saat Simpan ditekan. Status situs bekerja sebaliknya: begitu diterapkan, saat
itu juga tersimpan.

Perbedaan itu mudah menjebak. Karena itu, begitu ada yang belum disimpan,
muncul palang kuning di atas halaman yang menyebutkan berapa banyak yang
menunggu. Palang itu terlihat dari tab mana pun, termasuk dari tab Status Situs.

Menyalakan situs sambil membawa perubahan yang belum disimpan akan ditanya
lebih dulu. Kalau diteruskan, perubahan itu **tidak bisa disimpan lagi** sampai
situs ditutup untuk maintenance sekali lagi, sebab saat aktif isinya terkunci.

Mengubah sesuatu lalu mengembalikannya seperti semula membuat palang itu hilang
sendiri. Yang dibandingkan isinya, bukan sekadar apakah sesuatu pernah disentuh.

#### Dua tanda pada kartu, dan bedanya

| Tanda | Warna | Artinya |
|---|---|---|
| **Diubah** | kuning | Sudah tersimpan dan sedang tayang untuk pengunjung |
| **Belum disimpan** | merah, dengan garis putus-putus di sekeliling kartu | Baru ada di layar ini. Pengunjung masih melihat yang lama |

Tanda merah menunjuk kartu yang mana, bukan cuma menyebut jumlahnya. Selama
tanda itu masih ada, apa pun yang Anda ubah **belum berlaku di situs publik**.

> **Kalau sebuah fitur sudah dikunci tapi masih bisa dibuka pengunjung**,
> hampir pasti perubahannya belum tersimpan. Buka tab Tampilan Situs dan cari
> tanda merah. Kalau ada, situsnya harus ditutup untuk maintenance dulu, lalu
> tekan **Simpan perubahan**.

#### Memindahkan urutan kartu

Drag kartu ke kiri atau ke kanan untuk menukar posisinya dengan kartu lain.
Urutannya langsung tercatat begitu kartu dilepas.

**Yang bisa dipindah hanya urutan.** Tidak ada pengaturan posisi bebas,
kemiringan, atau ukuran, dan itu disengaja. Tata letak situs diatur `styles.css`
supaya menyesuaikan diri dari layar smartphone sampai layar lebar. Kartu yang
ditaruh di titik bebas akan berantakan begitu lebar layarnya berubah, dan
kerusakan itu baru ketahuan di device orang lain, bukan di layar Anda.

Tombol **Kembalikan urutan** di atas mengembalikan semua kartu ke urutan
bawaan halaman sekaligus.

Kartu yang tidak berada di dalam kelompok yang bisa diurutkan tidak punya
pegangan drag. Itu bukan kerusakan, memang tidak ada kartu lain untuk ditukar.

**Status fitur** punya tiga pilihan:

| Status | Yang dilihat pengunjung |
|---|---|
| Aktif | Lencana hijau, tombolnya bisa ditekan |
| Dalam Pengembangan | Lencana kuning, tombolnya disembunyikan, kartunya diredupkan |
| Maintenance | Lencana merah, tombolnya disembunyikan, kartunya diredupkan |

Mematikan sebuah fitur juga menutup halamannya. Misalnya, menyetel
**Statistika 2** ke Maintenance membuat `/materi/stat2` dan seluruh halaman
visualisasinya menampilkan pemberitahuan, bukan isinya. Menu di navigation bar
yang menuju fitur itu ikut diredupkan.

**Tiap topik materi punya statusnya sendiri.** Di dalam halaman mata kuliah,
kartu seperti Crashing atau Valuasi Saham bisa disetel terpisah. Menyetel satu
topik ke Dalam Pengembangan menyembunyikan tombolnya di daftar topik dan
menutup halaman visualisasinya, sedangkan topik lain di mata kuliah yang sama
tetap terbuka. Inilah cara menahan materi yang belum siap ditampilkan tanpa
perlu menutup satu mata kuliah penuh.

Kalau mata kuliahnya dimatikan, seluruh topik di dalamnya ikut tertutup meski
statusnya sendiri masih Aktif. Yang dipakai selalu status yang paling
membatasi.

**Naskah** diisi dalam dua bahasa berdampingan. Kotak yang dikosongkan berarti
"pakai naskah bawaan halaman", bukan "kosongkan tulisannya".

Penebalan dan miring boleh dipakai dengan `<b>`, `<i>`, `<em>`, `<strong>`, dan
`<br>`. Tag lain di luar itu akan tampil sebagai tulisan biasa, bukan sebagai
format.

Butir yang sedang menimpa naskah bawaan diberi tanda **Diubah**, dan punya
link **Kembalikan ke bawaan** untuk melepasnya.

> **Yang disimpan hanya selisihnya.** Kolom yang isinya sama dengan naskah asli
> di HTML tidak ikut tersimpan. Jadi kalau suatu hari naskah di file HTML
> diperbaiki, perbaikan itu tetap sampai ke pengunjung selama kolomnya belum
> pernah ditimpa lewat halaman ini.

### Tab Status Situs

Selain saklar aktif dan maintenance, di sini juga diatur naskah yang dibaca
pengunjung selama situs ditutup. Dikosongkan berarti memakai kalimat bawaan.

Halaman `/adminkafbe` dan `/operasional` tetap bisa dibuka selama maintenance.

### Tab Catatan Versi

Rekaman perubahan: nomor versi, tanggal, daftar perubahan (satu baris per
perubahan), dan centang halaman atau tab mana saja yang tersentuh.

Nomor versi yang sudah pernah dipakai akan ditolak, supaya riwayatnya tetap
bisa dipercaya.

Berbeda dari naskah dan status fitur, catatan versi **bisa ditulis kapan saja**,
termasuk saat situs sedang aktif. Catatan ini merekam pekerjaan yang sudah
selesai, dan biasanya baru sempat ditulis setelah situs dinyalakan kembali.

Nomor versi yang tampil di kaki halaman publik tidak diambil dari sini. Itu
naskah biasa bernama `penutup.versi` di tab **Tampilan Situs**, jadi ubah di
sana kalau ingin ikut berganti.

### Tab Kunci Jawaban

Jawaban game **Menjadi Auditor** untuk semua stage: anomalinya, semua bukti yang
diterima, pengecoh yang sebenarnya wajar, dan baris terkait yang tidak dinilai.
Isinya dibaca langsung dari file kasus, jadi tidak perlu diperbarui terpisah.

Saklar **Buka semua stage di browser ini** dipakai untuk menguji stage mana pun
tanpa menyelesaikan stage sebelumnya. Saklar ini hanya berlaku di browser yang
menyalakannya. Selama menyala, menu game menampilkan pemberitahuan beserta
tombol **Matikan**. Skor tetap dicatat di browser itu seperti biasa.

Tab ini bisa dibuka kapan saja, termasuk saat situs sedang aktif.

---

## Bagian 2C - Halaman Pengajar (`/pengajar`)

Halaman untuk asisten dan pengajar yang mengampu mata kuliah. Di sini diubah
**naskah materi**: kalimat penjelasan pada halaman visualisasi, kalimat tiap
langkah cerita, dan nama tiap bagian.

Yang **tidak** diubah di sini: grafik, bagan, angka contoh soal, dan cara
halaman menggambar. Semua itu tetap milik file materinya dan hanya bisa
diubah lewat kode. Jadi kalimatnya boleh dirapikan sesering apa pun tanpa
risiko merusak gambarnya.

### Cara pengajar mendapat akun

Pengajar mendaftar sendiri. Pengurus operasional yang menyetujui. Tidak ada
langkah di Firebase Console sama sekali.

1. Pengajar membuka `/pengajar`, menekan **Buat akun pengajar** sehingga
   berpindah ke `/pengajar-daftar`, lalu mengisi nama lengkap, NRP, email
   student UBAYA, dan password barunya dalam satu halaman.
2. Akunnya langsung jadi, tapi belum bisa mengubah apa pun. Yang dia lihat
   adalah layar **Pengajuan sedang ditinjau**.
3. Pengurus operasional membuka `/operasional` tab **Akun Pengajar**, menilai
   pengajuannya, lalu menerima atau menolak. Kalau diterima, pengurus sekaligus
   memilih mata kuliah mana saja yang boleh diubah.
4. Pengajar masuk lagi, dan sekarang halamannya terbuka.

Email yang diterima hanya email student UBAYA berbentuk
`s130223203@student.ubaya.ac.id`. Bentuk lain ditolak, dan penolakannya
dikerjakan aturan Firestore di server, bukan cuma oleh halamannya.

Halaman pendaftaran sengaja berdiri sendiri dan tidak memuat formulir masuk
sama sekali. Selama keduanya berada di satu halaman, pengelola password
membaca keduanya, menyimpulkan itu halaman masuk, lalu mengisi kotak email
dengan alamat pribadi yang tersimpan, bahkan kadang mengirimkannya sendiri.
Menyembunyikan formulir tidak menghapusnya dari dokumen, jadi memisahkan
halamannya adalah satu-satunya cara menghentikan tebakan itu.

### Wewenangnya dibatasi per mata kuliah

Akun pengajar disimpan di koleksi `pengajarakun`, terpisah dari `admins` maupun
`adminutama`. Dokumennya menyebut mata kuliah mana saja yang boleh disentuh,
dan pembatasan itu ditegakkan aturan Firestore di server, bukan sekadar dengan
menyembunyikan daftarnya di halaman.

Pendaftar hanya boleh membuat baris pengajuan atas namanya sendiri, dengan
status menunggu dan tanpa satu pun kolom wewenang. Jadi tidak ada cara
menyetujui diri sendiri, bahkan lewat Console browser.

### Cara memakainya

1. Buka `/pengajar`, masuk dengan email dan password akun pengajar.
2. Pilih topiknya di daftar sebelah kiri. Halaman materinya dibuka diam-diam
   di latar belakang untuk diambil naskah aslinya, jadi tunggu sebentar.
3. Ubah kalimatnya di kotak isian. Kotak **Preview** di bawahnya menunjukkan
   hasil akhirnya, termasuk penebalan dan miring.
4. Tekan **Simpan perubahan**. Mahasiswa yang membuka halaman materinya
   sesudah itu langsung membaca naskah yang baru.

Kotak yang isinya sudah berbeda dari naskah asli diberi bingkai kuning dan
lencana **Diubah**. Tombol **Kembalikan ke naskah asli** mengembalikan satu
kotak ke naskah bawaan halaman, dan perubahan itu baru berlaku setelah
disimpan.

### Markup yang boleh dipakai

Naskah boleh memuat HTML sederhana, misalnya `<strong>tebal</strong>`,
`<em>miring</em>`, `<br>`, daftar `<ul><li>`, dan link `<a href="...">`.

Yang tidak boleh akan dibuang sendiri saat naskahnya ditampilkan, termasuk
`<script>`, `<style>`, dan link berskema `javascript:`. Ini bukan untuk
membatasi pengajar, melainkan supaya akun pengajar yang suatu hari diambil
alih tidak bisa dipakai menanam apa pun di halaman yang dibaca mahasiswa.

Kelas CSS boleh ditulis dan tetap berlaku, sehingga potongan rumus yang sudah
ada di halaman bisa dipindah atau disalin tanpa kehilangan bentuknya.

### Teks contoh di Time Value of Money

Kalimat contoh di halaman ini memuat kata dalam kurung kurawal, misalnya
`{uang}` atau `{tahun}`. Kata itu diisi angka yang sedang dipilih mahasiswa,
jadi biarkan bentuknya dan ubah kalimat di sekitarnya saja.

| Penanda | Diisi dengan |
|---|---|
| `{uang}` | jumlah uang yang diisi |
| `{pv}` | nilainya jika ditarik ke hari ini |
| `{fv}` | nilainya jika dibungakan sampai akhir |
| `{sisa}` | selisih `{uang}` dan `{pv}` |
| `{tambahan}` | selisih `{fv}` dan `{uang}` |
| `{bunga}`, `{tahun}`, `{n}` | misalnya 6%, 5 tahun, dan 5 |

### Naskah yang belum ada di daftar

Panel pengajar hanya menampilkan naskah yang sudah ditandai di file
materinya. Kalau ada kalimat di halaman materi yang tidak muncul di panel,
kalimat itu belum ditandai, dan penandaannya harus dikerjakan lewat kode.
Caranya dijelaskan di komentar bagian atas `shared/materi.js`.

Naskah pengantar di halaman daftar mata kuliah, misalnya `/materi/pemi`, tidak
diatur di sini melainkan di `/adminkafbe` tab **Tampilan Situs**.

### Tab Akun Pengajar di `/operasional`

Di sinilah pengurus operasional memutuskan pengajuan yang masuk. Tabelnya
memuat nama, NRP, email, status, dan satu kolom **Hasil pencocokan**.

Kolom pencocokan itu membandingkan NRP dan nama pendaftar dengan isi tab
**Pengajar**, lalu melaporkan tiga hal:

| Warna | Artinya |
| --- | --- |
| Hijau | Nama dan NRP cocok dengan data pengajar |
| Merah | NRP tidak ada di data pengajar, namanya berbeda, atau emailnya tidak sesuai NRP |
| Kuning | Perlu dilirik, misalnya NRP-nya tidak ketemu tapi ada nama yang sama |

Email student UBAYA dibentuk dari NRP-nya. NRP 130223001 memakai email
`s130223001@student.ubaya.ac.id`. Kalau keduanya tidak cocok, salah satunya
pasti keliru, dan keduanya sama-sama menentukan: NRP dipakai mencocokkan dengan
data pengajar, email dipakai masuk. Karena itu ketidakcocokan ini dihitung
merah, dan peringatannya sekaligus menyebutkan email yang seharusnya.

Peringatan ini **tidak** menghalangi apa pun. Data pengajar diisi manusia dan
sering tertinggal di awal semester, jadi penolakan otomatis akan menghambat
asisten yang sah hanya karena barisnya belum sempat dimasukkan. Yang memutuskan
tetap pengurus. Kalau ada peringatan merah dan pengurus tetap menerimanya,
tombol simpannya minta ditekan dua kali supaya keputusan itu benar-benar
disengaja.

Menerima sekaligus memilih mata kuliahnya. Pengajuan yang diterima tanpa satu
pun mata kuliah tidak bisa mengubah apa pun, jadi hal itu ditolak formulirnya.

Menolak harus disertai alasan, karena alasannya ditampilkan ke pendaftar di
halaman `/pengajar`. Kalau orangnya perlu mendaftar ulang, misalnya karena NRP
yang diisi salah ketik, hapus barisnya lebih dulu. Selama barisnya masih ada,
pendaftaran ulang dengan akun yang sama akan ditolak.

Semua keputusan di tab ini ikut tercatat di tab **Log** dengan jenis
**Akun pengajar**.

---

## Bagian 2D - Game Agenda Tersembunyi

Game misteri multiplayer untuk ice breaking kelas, terutama materi Critical
Thinking, Problem Solving, dan Decision Making. Halamannya ada di
`/game-santai/agenda-tersembunyi`, dan kartunya tampil di bagian Game Santai
pada beranda.

### Pemasangan sekali saja

Tanpa dua langkah ini, halaman game akan menampilkan pesan bahwa login tamu
belum diaktifkan.

1. **Nyalakan Anonymous Auth.** Firebase Console, Authentication, tab
   Sign-in method, Add new provider, pilih **Anonymous**, lalu Enable. Pemain
   tidak membuat akun. Halaman game masuk diam-diam sebagai tamu supaya setiap
   pemain punya UID yang bisa diperiksa aturan Firestore.
2. **Tempel ulang `firestore.rules`** seperti biasa (lihat Bagian 1). Aturan
   barunya ada di bagian "Game Agenda Tersembunyi".

Akun tamu tidak membuka akses lain. Semua aturan lama memeriksa email, koleksi
`admins`, atau koleksi `pengajarakun`, dan akun tamu tidak memiliki satu pun.

### Ruang

| Ruang | Siapa yang bisa masuk | Kapan bubar |
|---|---|---|
| Ruang Publik 1 sampai 3 | Siapa pun. Orang pertama yang masuk menjadi host. | Otomatis jika permainan belum dimulai dalam 10 menit, atau 5 menit setelah permainan selesai jika host tidak kembali ke lobi. |
| Ruang Terkunci 1 sampai 3 | Hanya yang memegang kode akses dari asisten. | Saat asisten menutupnya lewat `/agenda-asisten`. Lobinya juga dikosongkan otomatis 5 menit setelah permainan selesai. |

Setiap ruang menampung paling banyak 90 orang. Host bisa memindahkan
perannya kepada pemain lain. Jika host menutup tab, pemain yang paling awal
masuk otomatis mengambil alih dalam waktu sekitar satu menit.

### Membuka ruang terkunci

Halaman `/agenda-asisten` (link halaman ini juga ada di kepala halaman `/pengajar`)
memakai akun pengajar yang sama. Akun pengajar yang sudah diterima dan pengurus
operasional bisa membuka, mengganti kode, mengosongkan lobi, dan menutup
ruang terkunci. Kode akses disimpan di koleksi `agendakunci` yang tidak bisa
dibaca pemain.

### Hal yang perlu diketahui

- **Rahasia kubu dijaga tampilan, bukan server.** Pemain yang membuka Console
  browser bisa mengintip isi permainan. Untuk ice breaking hal ini wajar dan
  disengaja, karena situs ini tidak punya server sendiri.
- **Kuota Firestore.** Satu permainan dengan 90 pemain bisa memakai puluhan
  ribu pembacaan. Paket gratis (Spark) membatasi 50.000 pembacaan per hari,
  jadi dua atau tiga kelas besar dalam sehari bisa menghabiskannya. Jika itu
  terjadi, beralih ke paket Blaze biayanya sangat kecil untuk pemakaian
  seperti ini.
- **Naskah skenario** ada di `game-santai/agenda/skenario.js`, aturan
  permainan di `game-santai/agenda/mesin.js`.

---

## Bagian 2E - Game Menjadi Auditor

Game cerita tentang audit dan due diligence. Halamannya ada di
`/belajar-sambil-main/menjadi-auditor`, dan kartunya tampil di bagian Belajar
Sambil Bermain pada beranda. Tidak ada yang perlu dipasang: skor dan progres
disimpan di device masing-masing pemain, dan tidak ada data yang dikirim ke
Firestore.

| Stage | Level | Kasus | Jumlah anomali diberitahukan |
|---|---|---|---|
| Tutorial | Tutorial | Kedai Kopi Senja | Ya |
| 1 | Easy (Intern) | PT Roti Awan Pagi, pengajuan kredit bank | Ya |
| 2 | Easy (Intern) | PT Kardus Rapi Sentosa, audit laporan keuangan | Ya |
| 3 | Easy (Intern) | PT Kopi Fajar Abadi, penggabungan usaha | Ya |
| 4 | Medium (Junior) | PT Kilat Elektro Raya, menjelang IPO | Tidak |
| 5 | Medium (Junior) | PT Beton Cakra Persada, syarat tender jembatan | Tidak |
| 6 | Medium (Junior) | PT Lompat Belajar Digital, pendanaan startup | Tidak |
| 7 | Medium (Junior) | PT Samudra Tekstil Abadi, saham dihentikan bursa | Tidak |
| 8 | Hard (Senior) | PT Lumbung Farma Sentosa, akuisisi | Tidak |
| 9 | Hard (Senior) | PT Tambang Arunika Sejahtera, merger | Tidak |
| 10 | Hard (Senior) | Grup Lentera, audit investigatif untuk pengadilan | Tidak |

Skor minimal 60 membuka stage berikutnya. Skor 60 mendapat satu bintang, 80 dua
bintang, dan 100 tiga bintang. Stage yang pernah dimainkan tidak akan terkunci
lagi walaupun ada stage baru yang disisipkan sebelumnya.

### Hint, tutorial, dan suara

- **Hint** hanya ada di Tutorial dan level Easy, paling banyak 2 dalam satu
  kali main. Isinya clue untuk anomali yang belum ditemukan, bukan jawaban.
  Batasnya diatur di `daftar.js`, dan clue-nya ditulis di tiap anomali.
- **Tombol Tutorial** di meja audit membuka penjelasan semua alat, dengan
  tombol Lanjut dan Kembali. Di stage Tutorial penjelasan itu terbuka sendiri.
- **Volume** dibagi tiga: ambiance (hujan), SFX (klik dan kertas), dan scene.
  Ketiganya terpisah, jadi membisukan meja audit tidak membisukan scene.
- **Surat Tugas** hanya untuk dibaca dan tidak bisa ditandai. Dokumen lain bisa
  dibuat serupa dengan menambahkan `hanyaBaca: true` di file kasusnya.

### Anomali dan bukti

Satu anomali boleh didukung satu bukti atau lebih. Bukti adalah satu baris di
dokumen. Pemain sendiri yang menggabungkan beberapa bukti menjadi satu anomali,
lewat menu yang muncul saat sebuah baris diklik atau tombol **Tambah bukti**.

- Satu bukti yang tepat sudah cukup. Bukti tambahan yang benar tidak mengubah
  skor.
- Masalah yang sama tetapi dicatat sebagai dua anomali tetap dihitung satu.
  Halaman hasil menjelaskannya kepada pemain.
- Bukti yang keliru mengurangi skor.

### Mengubah atau menambah kasus

Setiap kasus adalah satu file di `belajar-sambil-main/auditor/kasus/`. Isinya
dokumen, kunci jawaban, petunjuk, dan naskah scene. Daftar stage ada di
`daftar.js` pada folder yang sama.

Gambar tiap stage ada di `belajar-sambil-main/auditor/gambar/`, dengan nama
`stage-0.webp` sampai `stage-10.webp` dan ukuran 640 x 360 piksel.

Setelah mengubah kasus, jalankan pemeriksanya:

```
node scripts/periksa-kasus.mjs
```

Pemeriksa itu memastikan neraca seimbang, laba cocok dengan arus kas, dan
kunci jawaban menunjuk baris yang benar-benar ada. Angka yang tidak seimbang
akan dikira pemain sebagai anomali.

Kunci jawaban yang mudah dibaca ada di `/adminkafbe`, tab **Kunci Jawaban**.

**Kunci jawaban ikut terkirim ke browser.** Pemain yang membuka Console bisa
melihatnya. Karena itu skor game ini jangan dipakai sebagai nilai tugas.

---

## Bagian 3 - Mengelola admin

### Menambah admin operasional baru

Calon pengurus mendaftar sendiri lewat link **Daftar akun baru** di halaman
masuk `/operasional`, lalu pengurus yang sudah ada menerimanya di tab **Akun
Operasional**. Tidak perlu membuka Firebase Console.

Langkah **1.2** dan **1.3** lewat Console tetap bisa dipakai untuk keadaan
darurat, misalnya saat belum ada satu pun pengurus yang bisa menyetujui.
Keduanya harus dikerjakan; melewatkan 1.3 membuat akun itu bisa masuk tapi
tidak bisa mengubah apa pun.

### Menambah admin utama (akses `/adminkafbe`)

Sama seperti di atas, tapi pada langkah 1.3 pakai koleksi **`adminutama`**,
bukan `admins`.

Satu akun boleh terdaftar di kedua koleksi kalau memang perlu membuka kedua
halaman. Terdaftar di salah satunya saja tidak memberi akses ke yang lain.

### Menambah akun pengajar (akses `/pengajar`)

**Tidak lewat Firebase Console.** Pengajar mendaftar sendiri di `/pengajar`,
lalu pengurus operasional menerimanya di tab **Akun Pengajar**. Langkahnya ada
di Bagian 2C.

Menambah lewat Console tetap mungkin untuk keadaan darurat, misalnya saat belum
ada satu pun pengurus operasional yang bisa menyetujui. Buat akunnya seperti
langkah **1.2**, lalu tambahkan dokumen di koleksi **`pengajarakun`** dengan
Document ID sama dengan User UID, berisi:

| Kolom | Jenis | Isi |
| --- | --- | --- |
| `nama` | string | Nama pengajarnya, dipakai pada catatan log |
| `nrp` | string | NRP-nya |
| `email` | string | Email akun Firebase-nya |
| `status` | string | Isi `diterima` |
| `mk` | array | Kode mata kuliah yang boleh diubah |
| `semua` | boolean | Isi `true` kalau boleh mengubah semua mata kuliah |

Kolom `mk` diisi kode materi, bukan nama panjangnya dan bukan kode mata kuliah
di tab Mata Kuliah. Kode yang berlaku sekarang: `pemi`, `mki`, `mo`, `stat2`,
dan `si`. Daftar lengkapnya beserta topiknya ada di `shared/materi-daftar.js`.

Kolom `semua` boleh tidak ditulis sama sekali. Kalau ditulis `true`, kolom `mk`
tidak lagi dipakai dan akun itu boleh mengubah naskah mata kuliah mana pun.
Isian ini disediakan untuk koordinator, supaya daftarnya tidak perlu ditambah
tiap kali ada mata kuliah baru.

### Mencabut akses

Untuk pengurus operasional biasa, buka `/operasional` tab **Akun
Operasional**, daftar Pengurus aktif, tombol **Cabut**. Lewat Firebase Console
juga bisa, dengan menghapus dokumennya dari koleksi `admins`. Admin absolut
hanya bisa dicabut lewat Console. Untuk admin situs, hapus dokumennya dari
koleksi `adminutama`. Efeknya langsung.

Untuk pengajar, buka `/operasional` tab **Akun Pengajar**. Ada tiga pilihan
dengan akibat yang berbeda:

- **Tolak.** Wewenangnya hilang, barisnya tetap ada, dan orangnya melihat
  alasan penolakan saat mencoba masuk. Dipakai kalau memang tidak berhak.
- **Ubah wewenangnya.** Buang centang mata kuliah yang tidak lagi diampu.
  Dipakai saat kepengurusan berganti sebagian.
- **Hapus.** Barisnya hilang sama sekali, dan orangnya bisa mendaftar ulang.
  Dipakai kalau data pengajuannya keliru dan perlu diisi ulang.

Menghapus baris tidak menghapus akun Firebase-nya. Akun itu masih bisa masuk,
tapi tidak punya wewenang apa pun dan hanya melihat layar pengajuan. Kalau
akunnya memang harus dimatikan sekalian, nonaktifkan lewat Firebase Console
pada menu Authentication.

Saat kepengurusan berganti, **cabut akses pengurus lama** dan buatkan akun baru
untuk penggantinya. Jangan mewariskan akun beserta password akun itu.

---

## Bagian 4 - Kalau ada masalah

**"Akun ini berhasil masuk, tapi belum terdaftar sebagai admin"**
Langkah 1.3 belum dikerjakan untuk akun itu, atau Document ID-nya salah ketik.
Document ID harus **persis** sama dengan User UID.

**"Metode masuk email dan password belum diaktifkan"**
Langkah 1.1 belum dikerjakan.

**Tombol Simpan menampilkan "Missing or insufficient permissions"**
Aturan di langkah 1.4 belum terpasang atau tertimpa.

**Halaman jadwal menampilkan "Jadwal terkini sedang tidak bisa diambil"**
Situs gagal membaca data dari Firestore dan sedang menampilkan salinan
cadangan yang mungkin usang. Periksa status Firebase dan aturan di langkah 1.4.

**Data tersimpan tapi halaman publik tidak berubah**
Refresh halaman publik dengan Ctrl+F5. Kalau tetap, buka halaman
operasional lalu simpan ulang salah satu data untuk memicu penerbitan ulang.

**Di `/adminkafbe`, semua kotak isian mati dan tidak bisa diketik**
Situsnya sedang berstatus aktif. Masuk ke maintenance dulu lewat tab
**Status Situs**, atau lewat tombol pintas di palang atas halaman.

**Di `/pengajar`, layarnya berhenti di "Pengajuan sedang ditinjau"**
Memang begitu sampai pengurus operasional memutuskannya. Buka `/operasional`
tab **Akun Pengajar**, lalu terima atau tolak barisnya.

**Di `/pengajar`, tiba-tiba keluar sendiri saat sedang mengetik**
Naskah yang sedang diketik tidak hilang. Masuk lagi, buka topik yang sama, dan
naskahnya dipasang kembali beserta pemberitahuan. Periksa isinya, lalu simpan.

Dulu ini terjadi karena ketiga halaman pengurus berbagi satu sesi untuk seluruh
situs. Membuka `/operasional` di tab lain membuat halaman itu menemukan dirinya
masuk sebagai akun pengajar, lalu mengeluarkannya karena bukan admin, dan tab
pengajar yang sedang dipakai ikut terlempar. Sekarang tiap halaman punya
sesinya sendiri, jadi satu orang bisa masuk sebagai pengurus di satu tab dan
sebagai pengajar di tab lain tanpa saling menjatuhkan.

Kalau masih terjadi, sebabnya sesi Firebase yang benar-benar berakhir, biasanya
karena jaringan mati cukup lama sehingga pembaruan token gagal. Layar masuk
akan menjelaskannya, dan naskahnya tetap bisa dipulihkan dengan cara di atas.

**Masuk ke `/pengajar` malah dilempar ke halaman pendaftaran**
Akun Firebase-nya sudah jadi tapi baris pengajuannya belum tersimpan, biasanya
karena jaringan putus saat mendaftar, atau karena mendaftar sebelum aturan
Firestore sempat dipasang. Formulirnya muncul dengan email yang sudah terkunci
dan tanpa kotak password, jadi tinggal mengisi nama dan NRP lalu mengirim.
Tidak perlu membuat akun baru.

**Saat mendaftar muncul "Email ini sudah punya akun"**
Email itu pernah dipakai mendaftar. Masuk saja memakai password lama. Kalau
lupa password, minta pengurus mengatur ulang lewat Firebase Console pada
menu Authentication.

**Saat mendaftar muncul "Pendaftaran akun baru sedang dimatikan"**
Di Firebase Console, menu Authentication, pembuatan akun baru sedang ditutup.
Nyalakan lagi kalau pendaftaran pengajar memang sedang dibuka.

**Pendaftar tidak bisa mendaftar ulang setelah ditolak**
Barisnya masih ada, dan satu akun hanya boleh punya satu baris pengajuan. Hapus
barisnya di tab **Akun Pengajar**, baru dia bisa mendaftar lagi.

**Di `/pengajar`, daftar mata kuliahnya kosong padahal sudah diterima**
Saat menerima, mata kuliahnya belum dicentang. Buka barisnya lagi di tab
**Akun Pengajar**, tekan **Ubah**, lalu centang mata kuliahnya.

**Di `/pengajar`, "halaman materinya belum memuat shared/materi.js"**
Halaman materi itu belum dipasangi penerap naskah. Jalankan
`node scripts/periksa-halaman.mjs` untuk tahu halaman mana saja yang kurang.

**Naskah tersimpan di `/pengajar`, tapi halaman materinya masih naskah lama**
Refresh halaman materinya dengan Ctrl+F5. Halaman menyimpan salinan naskah
di browser supaya tidak berkedip saat dibuka, dan salinan itu baru diperbarui
setelah jawaban Firestore yang baru diterima.

**"Akun ini bukan admin utama"**
Akun itu belum didaftarkan di koleksi `adminutama`. Terdaftar di `admins` saja
tidak cukup, karena `/operasional` dan `/adminkafbe` memakai daftar terpisah.
Lihat Bagian 3.

**Menyimpan di `/adminkafbe` ditolak padahal statusnya sudah maintenance**
Layarnya mungkin memegang keadaan lama. Tekan **Refresh dari situs**, lalu
periksa lagi warna palang di atas halaman.

**Situs publik terlanjur tertutup dan lupa cara membukanya**
Buka `/adminkafbe`, masuk, lalu tekan **Nyalakan situs** di palang atas.
Halaman `/adminkafbe` dan `/operasional` tidak pernah ikut tertutup.

**Situs tidak bisa dibuka dari wifi kampus, tapi bisa dari koneksi lain**

Pesannya `ERR_CONNECTION_RESET` atau "This site can't be reached". Kalau di
tempat yang sama situsnya bisa dibuka lewat koneksi lain, berarti situsnya
sehat dan yang memutus sambungannya adalah jaringan kampus.

Penyebab yang paling mungkin: jaringan kampus memblokir seluruh domain
`vercel.app`, bukan situs ini secara khusus. Domain itu dipakai bersama oleh
siapa pun yang menumpang layanan gratis Vercel, jadi sering masuk daftar
blokir lembaga secara borongan.

Cara memastikannya, dari wifi kampus:

1. Buka situs `*.vercel.app` lain, misalnya <https://vercel.app>. Kalau ikut
   gagal, berarti yang diblokir seluruh domainnya.
2. Buka <https://vercel.com>. Kalau ini berhasil, dugaan di atas menguat,
   sebab domainnya berbeda meski perusahaannya sama.
3. Buka `chrome://flags/#enable-quic`, setel **Disabled**, mulai ulang
   browser, lalu coba lagi. Kalau tiba-tiba bisa, penyebabnya bukan blokir
   domain melainkan penyaringan protokol QUIC.

Jalan keluarnya, berurutan dari yang paling menyelesaikan masalah:

| Cara | Biaya | Catatan |
|---|---|---|
| Minta subdomain resmi UBAYA, misalnya `kafbehub.ubaya.ac.id` | gratis | Paling ideal. Jaringan kampus tidak memblokir domainnya sendiri |
| Beli domain sendiri lalu arahkan ke Vercel | sekitar Rp150 ribu per tahun | Berlaku di jaringan mana pun, dan situs tetap bisa pindah penyedia kapan saja |
| Minta tim TI kampus membuka blokir `kafbehub.vercel.app` | gratis | Rapuh: sekali daftar blokirnya diperbarui, bisa tertutup lagi |

Menyuruh mahasiswa memakai kuota atau VPN bukan jalan keluar. Situs ini justru
paling dibutuhkan saat sedang di kampus.

**Cara memasang domain sendiri di Vercel:** buka proyek di Vercel, masuk
**Settings** lalu **Domains**, tambahkan nama domainnya, lalu salin data DNS
yang ditampilkan Vercel ke tempat domain itu dibeli. Sertifikat HTTPS-nya
diurus Vercel sendiri.

**Semua halaman publik menampilkan layar maintenance padahal statusnya aktif**
Browser menyimpan status kunjungan sebelumnya untuk menghindari kedipan.
Refresh dengan Ctrl+F5. Status tersimpan itu selalu ditimpa jawaban dari
Firestore, jadi keadaannya akan menyesuaikan sendiri.

---

## Bagian 5 - Catatan teknis

Bagian ini untuk yang membaca kodenya. Pemakai biasa boleh melewatkannya.

### Aliran data

```
Pengurus  →  /operasional  →  koleksi matakuliah, jadwal, perubahan,
                              pengumuman
                                    ↓ dirangkum otomatis tiap menyimpan
Mahasiswa →  halaman publik  ←  satu dokumen  publik/terkini
```

Koleksi `log` juga berdiri di luar aliran itu. Isinya ditambah tiap kali ada
yang disimpan atau dihapus, tidak pernah ikut dirangkum ke `publik/terkini`,
dan aturannya hanya mengizinkan menambah, tidak mengubah maupun menghapus.

Dua koleksi lain juga di luar aliran itu, yaitu `classroom` dan `koordinator`.
Keduanya diisi lewat tab Upload dan Download, tidak pernah ikut dirangkum ke
`publik/terkini`, dan aturan keamanannya menutup pembacaan untuk siapa pun yang
bukan admin. Isinya kunci masuk Google Classroom dan kontak pribadi pengurus.

Halaman publik sengaja hanya membaca **satu dokumen**. Kalau ia membaca koleksi
satu per satu, tiap pengunjung menimbulkan puluhan pembacaan Firestore dan
kuota harian bisa habis. Penulisan jarang, pembacaan sering, jadi kerja
merangkumnya ditaruh di sisi penulisan.

Pengaturan tampilan mengalir terpisah, lewat dokumennya sendiri:

```
Admin     →  /adminkafbe  →  satu dokumen  publik/situs
                                    ↓ dibaca tiap halaman publik
Mahasiswa →  halaman publik  ←  shared/situs.js
```

Jadi beranda membaca dua dokumen (`publik/terkini` untuk pengumuman dan
`publik/situs` untuk pengaturan), halaman lain membaca satu.

Dokumen `publik/situs` menyimpan **selisihnya saja**, bukan salinan lengkap
seluruh naskah situs. Naskah bawaan tetap tinggal di file HTML, sehingga
halaman tetap utuh saat Firestore tidak terjangkau.

### Membuat halaman baru

Navigasi atas **tidak boleh ditulis ulang** di halaman baru. Daftar menunya
hanya ada di [`shared/nav.js`](shared/nav.js), dan setiap halaman memanggilnya.

Dulu markup navigasi disalin di tiap file, dan akibatnya selalu sama: menu
baru hanya masuk ke sebagian halaman, sehingga pengunjung melihat menu yang
berbeda-beda. Itu bukan kelalaian, melainkan hal yang pasti terjadi kalau satu
informasi disimpan di sembilan tempat.

Untuk halaman baru, letakkan dua baris ini di awal `<body>`:

```html
<div id="kafbeNav"></div>
<script src="/shared/nav.js"></script>
```

Halaman itu juga perlu memuat `styles.css` dan menyalin blok `<symbol
id="kafbe-owl">` dari halaman yang sudah ada, karena lambangnya dipakai
navigasi.

**Menambah menu baru** cukup dengan menambah satu baris pada daftar `TAUTAN` di
`shared/nav.js`. Seluruh halaman langsung ikut berubah, termasuk yang dibuat
setelahnya.

Halaman `/operasional` dan `/adminkafbe` sengaja tidak memakai navigasi ini dan
tidak boleh dimasukkan ke daftar menu, karena halaman pengurus memang tidak
ditautkan dari mana pun di situs.

**Supaya halaman baru ikut mengenal status situs**, tambahkan dua baris ini di
dalam `<head>`, sebelum penutup `</head>`:

```html
<script src="/firebase-config.js"></script>
<script src="/shared/situs.js"></script>
```

Harus di `<head>` dan tanpa `defer`, supaya layar maintenance sempat dipasang
sebelum isi halaman tergambar.

### Membuat naskah yang bisa diubah dari `/adminkafbe`

Tidak ada daftar yang perlu diperbarui di file mana pun. Cukup tandai
elemennya di HTML:

```html
<h2 data-teks="berita.judul" data-label="Judul halaman">Kabar Terbaru</h2>
```

- `data-teks` - nama kuncinya, harus unik di seluruh situs
- `data-label` - tulisan yang dibaca admin di panel

Untuk kartu yang punya status, tandai kartunya:

```html
<div class="feature-card" data-fitur="berita" data-fitur-label="Kabar Terbaru">
  <span class="badge badge-live">Aktif</span>
  ...
</div>
```

Lencana bawaannya menentukan status awal: `badge-live` berarti Aktif,
`badge-soon` berarti Dalam Pengembangan, `badge-maint` berarti Maintenance.

Bungkus tiap kelompok dengan `data-bagian="Nama Bagian"` supaya panel admin
mengelompokkannya. Kalau ingin seluruh halaman ikut mati saat fiturnya
dimatikan, tambahkan `data-fitur-halaman="berita"` pada `<body>`.

Sebuah halaman boleh menyebut lebih dari satu kunci, dipisah spasi. Halaman
topik materi memakainya supaya ikut tertutup baik saat mata kuliahnya
dimatikan maupun saat topiknya sendiri yang dimatikan:

```html
<body data-fitur-halaman="materi-mo materi-mo-crashing">
```

Yang berlaku adalah status paling membatasi di antara kunci-kunci itu.

Supaya kartu di sebuah kelompok bisa ditukar urutannya, beri kisinya nama:

```html
<div class="card-grid" data-urutan="beranda-berita">
```

Namanya ditulis eksplisit, bukan disimpulkan dari nama halaman atau nama
bagian. Nama bagian seperti "Kepala Halaman" dipakai berulang di banyak
halaman, jadi menyimpulkan kunci dari situ akan membuat urutan satu halaman
merembet ke halaman lain suatu hari nanti.

Kartu yang kuncinya belum tercatat dalam urutan tersimpan tidak hilang, hanya
ditaruh di belakang. Jadi menambah kartu baru tetap aman meski urutannya belum
diperbarui lewat panel.

Terakhir, daftarkan halamannya di `DAFTAR_HALAMAN` pada
[`shared/adminkafbe.js`](shared/adminkafbe.js). Itu satu-satunya bagian yang
masih manual.

Naskah aslinya **tetap ditulis di HTML** dan tidak boleh dikosongkan. Itulah
yang tampil kalau JavaScript mati, jaringan putus, atau Firestore bermasalah.
Nilai dari admin hanya menimpa, tidak pernah menggantikan.

### Keamanan

Seluruh JavaScript situs ini bisa dibaca siapa pun, dan siapa pun bisa
memanggil Firestore langsung lewat Console browser tanpa melewati halaman
operasional. Karena itu pemeriksaan di dalam kode halaman **bukan pengaman**,
melainkan hanya kenyamanan pemakai.

Pengaman sesungguhnya cuma satu: [`firestore.rules`](firestore.rules), yang
dijalankan di server Google. Jangan pernah menaruh password atau kunci
rahasia di dalam kode situs.

Koleksi `admins` sengaja tidak bisa ditulis dari web sama sekali, bahkan oleh
admin, supaya akun yang diambil alih orang lain tidak bisa mengangkat admin
baru diam-diam.

### Google Sheets

Sudah tidak dipakai sebagai sumber jadwal. Sinkronisasi otomatisnya dimatikan
di [`.github/workflows/sync-jadwal.yml`](.github/workflows/sync-jadwal.yml),
beserta keterangan cara menghidupkannya kembali bila suatu saat dibutuhkan.

File `data/jadwal.json` kini hanya salinan cadangan terakhir. Halaman jadwal
memakainya bila Firestore tidak terjangkau, dan saat itu terjadi ia memasang
peringatan agar mahasiswa tahu yang dilihatnya mungkin sudah tertinggal.
