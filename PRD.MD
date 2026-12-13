# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# SIPAS-UMKM

**Sistem Informasi Pemasaran dan Operasional UMKM**

| Informasi         | Keterangan                                       |
| ----------------- | ------------------------------------------------ |
| Nama Produk       | Sipas-UMKM                                       |
| Jenis Produk      | Responsive Web Application / Progressive Web App |
| Versi Dokumen     | 1.0                                              |
| Status Dokumen    | Initial Draft                                    |
| Target Pengguna   | Pemilik UMKM, Pelanggan, Admin Platform          |
| Platform          | Web, Desktop, Tablet, Smartphone                 |
| Repository        | https://github.com/AyyrielRamadhan/SIPAS-UMKM    |
| Target Deployment | https://ayyrielramadhan.github.io/SIPAS-UMKM/    |

---

## 1. Product Overview

### 1.1 Deskripsi Produk

Sipas-UMKM merupakan aplikasi Sistem Informasi Pemasaran dan Operasional UMKM berbasis web responsif yang membantu pelaku usaha mengelola kegiatan operasional dan pemasaran secara terintegrasi.

Aplikasi menyediakan fitur pengelolaan profil toko, katalog produk, persediaan barang, kode promo, pemesanan, verifikasi pembayaran, pelacakan pesanan, dan laporan penjualan.

Sistem memiliki tiga aktor utama, yaitu Pemilik UMKM, Pelanggan, dan Admin Platform. Setiap aktor memperoleh hak akses sesuai tugas dan kebutuhan masing-masing.

Aplikasi dirancang agar dapat diakses melalui peramban smartphone maupun desktop. Pendekatan ini membantu pelaku UMKM menggunakan sistem tanpa harus memasang aplikasi berukuran besar.

### 1.2 Latar Belakang Masalah

Banyak pelaku UMKM masih menggunakan pencatatan manual untuk mengelola stok dan transaksi harian. Cara tersebut menimbulkan beberapa kendala:

1. Pemilik UMKM kesulitan memperbarui jumlah stok ketika pesanan datang secara bersamaan dari berbagai saluran komunikasi.
2. Pencatatan manual berisiko menimbulkan selisih antara stok fisik dan stok yang tercatat.
3. Pelaku usaha kesulitan membagikan daftar produk terbaru kepada pelanggan.
4. Pengelolaan pesanan dan pembayaran belum terpusat.
5. Pelanggan kesulitan mengetahui perkembangan pesanan karena belum tersedia sistem pelacakan yang terstruktur.

Sipas-UMKM dirancang untuk membantu mengatasi permasalahan tersebut melalui sistem pengelolaan usaha dan pemesanan yang terintegrasi.

### 1.3 Product Vision

Menyediakan platform digital yang membantu UMKM mengelola produk, stok, promosi, dan transaksi secara terpusat melalui aplikasi web yang mudah diakses.

### 1.4 Product Goals

Tujuan pengembangan Sipas-UMKM adalah:

1. Membantu Pemilik UMKM mengelola profil toko, produk, dan persediaan barang.
2. Menyediakan katalog digital yang dapat diakses pelanggan tanpa registrasi akun.
3. Mempermudah pelanggan melakukan pemesanan dan pembayaran melalui alur yang terstruktur.
4. Mengurangi risiko penjualan melebihi jumlah stok yang tersedia.
5. Membantu Pemilik UMKM memverifikasi pembayaran dan memantau pesanan.
6. Menyediakan laporan penjualan berdasarkan data transaksi.
7. Memberikan Admin Platform fasilitas untuk mengawasi akun UMKM, kategori produk, dan laporan keluhan.

---

## 2. Target Users and Actors

### 2.1 Pemilik UMKM (Merchant)

Pemilik UMKM merupakan pengguna yang bertanggung jawab atas pengelolaan operasional toko.

Kebutuhan utama:

- Mendaftarkan toko ke platform.
- Mengelola informasi profil toko.
- Menambahkan dan memperbarui produk.
- Mengelola jumlah stok barang.
- Membuat dan mengelola kode promo.
- Melihat pesanan pelanggan.
- Memverifikasi bukti pembayaran.
- Memperbarui status pesanan.
- Melihat dan mengunduh laporan penjualan.

### 2.2 Pelanggan (Customer)

Pelanggan merupakan pengguna eksternal yang mengakses katalog produk dan melakukan transaksi.

Kebutuhan utama:

- Melihat katalog produk.
- Mencari produk berdasarkan nama atau kategori.
- Melihat informasi produk dan toko.
- Menambahkan produk ke keranjang.
- Membuat pesanan tanpa registrasi akun.
- Menggunakan kode promo.
- Mengunggah bukti pembayaran.
- Melihat struk digital.
- Memantau status pesanan menggunakan nomor invoice.

### 2.3 Admin Platform

Admin Platform merupakan pengelola yang bertanggung jawab terhadap pengawasan dan pengelolaan sistem.

Kebutuhan utama:

- Login ke dashboard administrator.
- Memeriksa pendaftaran UMKM.
- Menyetujui atau menolak verifikasi toko.
- Mengelola kategori produk.
- Memantau aktivitas platform.
- Menangani laporan keluhan pelanggan.
- Membekukan akun toko yang terbukti melakukan pelanggaran.

---

## 3. Product Scope

### 3.1 In Scope

Fitur yang termasuk dalam ruang lingkup pengembangan:

| Modul                 | Fitur                                           |
| --------------------- | ----------------------------------------------- |
| Landing Page          | Informasi produk dan navigasi aplikasi          |
| Authentication        | Login Pemilik UMKM dan Admin Platform           |
| Registrasi UMKM       | Pendaftaran toko dan pengiriman informasi usaha |
| Merchant Dashboard    | Ringkasan operasional dan penjualan             |
| Profil Toko           | Pengelolaan informasi toko                      |
| Manajemen Produk      | Tambah, lihat, ubah, dan hapus produk           |
| Manajemen Stok        | Pengelolaan dan pemantauan persediaan           |
| Manajemen Promo       | Pembuatan dan pengelolaan kode promo            |
| Katalog Publik        | Pencarian dan penjelajahan produk               |
| Detail Produk         | Informasi produk dan toko                       |
| Keranjang             | Pengelolaan daftar belanja                      |
| Checkout              | Pengisian identitas dan alamat pengiriman       |
| Pemesanan             | Pembuatan invoice dan reservasi stok            |
| Pembayaran            | Informasi pembayaran dan unggah bukti           |
| Verifikasi Pembayaran | Pemeriksaan bukti pembayaran oleh merchant      |
| Pelacakan Pesanan     | Pemantauan status menggunakan invoice           |
| Struk Digital         | Bukti transaksi setelah pembayaran berhasil     |
| Laporan Penjualan     | Ringkasan dan grafik penjualan                  |
| Ekspor Laporan        | Unduhan data CSV dan XLSX                       |
| Admin Dashboard       | Ringkasan aktivitas platform                    |
| Verifikasi UMKM       | Pemeriksaan dan persetujuan toko                |
| Kategori Produk       | Pengelolaan kategori utama                      |
| Keluhan               | Pengelolaan laporan pelanggan                   |
| Notifikasi            | Informasi perubahan aktivitas penting           |

### 3.2 Out of Scope

Fitur berikut tidak termasuk dalam versi demonstrasi akademik:

1. Integrasi payment gateway untuk menerima pembayaran sungguhan.
2. Integrasi otomatis dengan rekening bank atau penyedia QRIS.
3. Integrasi layanan pengiriman dan pelacakan kurir eksternal.
4. Sinkronisasi transaksi dengan WhatsApp, Instagram, dan Facebook.
5. Aplikasi native Android dan iOS.
6. Sistem akuntansi dan perpajakan UMKM.
7. Integrasi perangkat kasir atau Point of Sale (POS).
8. Sistem rekomendasi produk berbasis kecerdasan buatan.

---

## 4. Functional Requirements

### 4.1 Landing Page

**FR-001: Menampilkan Informasi Aplikasi**

Sistem harus menampilkan identitas Sipas-UMKM, deskripsi, manfaat, dan informasi fitur utama.

**FR-002: Navigasi Aplikasi**

Sistem harus menyediakan navigasi menuju katalog produk, registrasi toko, dan halaman login.

**FR-003: Akses Katalog**

Pengunjung dapat membuka katalog produk tanpa harus login.

### 4.2 Authentication dan Registrasi

**FR-004: Login Pengguna**

Sistem harus menyediakan halaman login untuk Pemilik UMKM dan Admin Platform.

**FR-005: Validasi Login**

Sistem harus memvalidasi kredensial pengguna sebelum memberikan akses ke halaman sesuai perannya.

**FR-006: Registrasi Toko**

Sistem harus menyediakan formulir pendaftaran UMKM yang memuat informasi pemilik, nama usaha, alamat, kontak, informasi legalitas, dan foto tempat usaha.

**FR-007: Status Verifikasi**

Sistem harus menyimpan pendaftaran baru dengan status Menunggu Verifikasi.

**FR-008: Pembatasan Akses**

Sistem harus membatasi akses pengelolaan toko bagi akun yang belum terverifikasi atau sedang dibekukan.

### 4.3 Merchant Dashboard

**FR-009: Ringkasan Operasional**

Sistem harus menampilkan ringkasan jumlah produk, stok, pesanan, dan pendapatan toko.

**FR-010: Informasi Pesanan**

Sistem harus menampilkan daftar pesanan terbaru beserta statusnya.

**FR-011: Peringatan Stok**

Sistem harus menampilkan peringatan ketika stok produk mencapai batas minimum yang ditentukan.

### 4.4 Manajemen Profil Toko

**FR-012: Melihat Profil Toko**

Pemilik UMKM dapat melihat informasi toko yang terdaftar.

**FR-013: Memperbarui Profil Toko**

Pemilik UMKM dapat memperbarui nama usaha, alamat, kontak, deskripsi, jam operasional, informasi pembayaran, dan foto toko.

### 4.5 Manajemen Produk dan Stok

**FR-014: Menambahkan Produk**

Pemilik UMKM dapat menambahkan produk dengan informasi nama, kategori, harga, deskripsi, foto, jumlah stok awal, dan batas peringatan stok minimum.

**FR-015: Mengubah Produk**

Pemilik UMKM dapat memperbarui informasi produk yang telah tersimpan.

**FR-016: Menghapus Produk**

Pemilik UMKM dapat menghapus produk sesuai ketentuan sistem.

**FR-017: Mengelola Stok**

Pemilik UMKM dapat memperbarui jumlah persediaan produk.

**FR-018: Menampilkan Ketersediaan Produk**

Sistem harus menampilkan informasi stok yang tersedia pada katalog publik.

**FR-019: Validasi Stok**

Sistem harus menolak pesanan apabila jumlah produk yang diminta melebihi stok tersedia.

### 4.6 Manajemen Kode Promo

**FR-020: Membuat Kode Promo**

Pemilik UMKM dapat membuat kode promo dengan informasi:

- Kode promo.
- Jenis potongan.
- Nilai potongan.
- Minimum transaksi.
- Masa berlaku.
- Kuota pemakaian.

**FR-021: Mengelola Kode Promo**

Pemilik UMKM dapat melihat, mengubah, dan menonaktifkan kode promo.

**FR-022: Validasi Kode Promo**

Sistem harus memeriksa kesesuaian kode, masa berlaku, minimum transaksi, dan batas pemakaian.

**FR-023: Menghitung Potongan**

Sistem harus menghitung nilai potongan dan total tagihan setelah kode promo dinyatakan valid.

**FR-024: Batas Penggunaan Promo**

Satu transaksi hanya dapat menggunakan maksimal satu kode promo.

### 4.7 Katalog dan Detail Produk

**FR-025: Menampilkan Katalog**

Sistem harus menampilkan produk dari toko UMKM yang telah terverifikasi.

**FR-026: Pencarian Produk**

Pelanggan dapat mencari produk berdasarkan nama barang.

**FR-027: Filter Kategori**

Pelanggan dapat menyaring produk berdasarkan kategori.

**FR-028: Detail Produk**

Sistem harus menampilkan nama produk, foto, kategori, deskripsi, harga, stok, dan informasi toko.

### 4.8 Keranjang dan Checkout

**FR-029: Menambahkan Produk ke Keranjang**

Pelanggan dapat memasukkan produk ke keranjang belanja.

**FR-030: Mengubah Keranjang**

Pelanggan dapat mengubah kuantitas dan menghapus produk dari keranjang.

**FR-031: Menampilkan Ringkasan Belanja**

Sistem harus menampilkan subtotal, potongan promo, dan total pembayaran.

**FR-032: Formulir Checkout**

Sistem harus meminta nama pemesan, nomor WhatsApp aktif, dan alamat tujuan pengiriman.

**FR-033: Membuat Pesanan**

Sistem harus memvalidasi data pelanggan dan ketersediaan stok sebelum membuat pesanan.

**FR-034: Membuat Invoice**

Sistem harus menghasilkan nomor invoice unik setelah pesanan berhasil dibuat.

**FR-035: Reservasi Stok**

Sistem harus menahan stok pesanan selama 24 jam setelah invoice diterbitkan.

**FR-036: Mencegah Overselling**

Sistem harus mencegah dua transaksi menggunakan stok tersedia yang sama.

### 4.9 Pembayaran dan Verifikasi

**FR-037: Menampilkan Informasi Pembayaran**

Sistem harus menampilkan informasi rekening atau QRIS milik toko.

**FR-038: Mengunggah Bukti Pembayaran**

Pelanggan dapat mengunggah gambar bukti pembayaran berdasarkan nomor invoice.

**FR-039: Melihat Bukti Pembayaran**

Pemilik UMKM dapat melihat gambar bukti pembayaran beserta rincian invoice.

**FR-040: Memverifikasi Pembayaran**

Pemilik UMKM dapat menyetujui atau menolak bukti pembayaran.

**FR-041: Alasan Penolakan**

Sistem harus menyimpan alasan ketika Pemilik UMKM menolak bukti pembayaran.

**FR-042: Unggah Ulang Bukti**

Pelanggan dapat mengunggah ulang bukti pembayaran yang ditolak selama batas pembayaran masih berlaku.

### 4.10 Pengelolaan Pesanan

**FR-043: Menampilkan Pesanan Masuk**

Sistem harus menampilkan daftar pesanan beserta nomor invoice, informasi pelanggan, rincian produk, jumlah pembayaran, dan status pesanan.

**FR-044: Memperbarui Status Pesanan**

Pemilik UMKM dapat memperbarui status pesanan sesuai tahapan proses.

**FR-045: Membatalkan Pesanan Kedaluwarsa**

Sistem harus membatalkan pesanan yang tidak memiliki pembayaran sah setelah melewati batas 24 jam.

**FR-046: Mengembalikan Stok**

Sistem harus melepaskan stok yang sebelumnya ditahan ketika pesanan dibatalkan.

### 4.11 Pelacakan dan Struk Digital

**FR-047: Pelacakan Pesanan**

Pelanggan dapat memasukkan nomor invoice untuk melihat status pesanan tanpa login.

**FR-048: Menampilkan Riwayat Status**

Sistem harus menampilkan perkembangan pesanan berdasarkan urutan status.

**FR-049: Membuat Struk Digital**

Sistem harus menerbitkan struk setelah pembayaran berhasil diverifikasi.

**FR-050: Isi Struk**

Struk digital harus memuat nomor invoice, identitas toko, rincian barang, jumlah pembelian, potongan promo, total pembayaran, dan waktu pembayaran.

**FR-051: Mencetak Struk**

Pelanggan dapat mencetak atau menyimpan struk digital.

### 4.12 Laporan Penjualan

**FR-052: Ringkasan Penjualan**

Sistem harus menampilkan pendapatan dan jumlah transaksi berdasarkan periode.

**FR-053: Grafik Penjualan**

Sistem harus menampilkan grafik pendapatan harian dan bulanan.

**FR-054: Filter Laporan**

Pemilik UMKM dapat menyaring laporan berdasarkan rentang tanggal.

**FR-055: Ekspor Laporan**

Sistem harus menyediakan ekspor data transaksi dalam format CSV dan XLSX.

### 4.13 Admin Platform

**FR-056: Admin Dashboard**

Sistem harus menampilkan ringkasan akun UMKM, pengajuan verifikasi, toko aktif, kategori produk, aktivitas transaksi, dan keluhan pelanggan.

**FR-057: Melihat Pengajuan UMKM**

Admin dapat melihat data pendaftaran toko yang menunggu verifikasi.

**FR-058: Memverifikasi UMKM**

Admin dapat menyetujui atau menolak pengajuan berdasarkan pemeriksaan informasi usaha dan foto tempat usaha.

**FR-059: Alasan Penolakan Verifikasi**

Admin harus memberikan catatan alasan ketika menolak pendaftaran UMKM.

**FR-060: Mengelola Kategori**

Admin dapat menambah, mengubah, dan menonaktifkan kategori produk.

**FR-061: Menangani Keluhan**

Admin dapat melihat dan menindaklanjuti laporan keluhan pelanggan.

**FR-062: Membekukan Akun**

Admin dapat membekukan akun toko yang terbukti melakukan pelanggaran.

**FR-063: Riwayat Aktivitas**

Sistem harus mencatat aktivitas administratif yang penting.

---

## 5. Business Rules

### 5.1 Aturan Akun dan Toko

1. Pemilik UMKM dan Admin Platform wajib login untuk mengakses fitur pengelolaan.
2. Pelanggan tidak diwajibkan memiliki akun.
3. Toko baru harus melewati proses verifikasi Admin Platform.
4. Hanya toko terverifikasi yang dapat menampilkan produk pada katalog publik.
5. Akun yang dibekukan tidak dapat menggunakan fitur operasional toko.

### 5.2 Aturan Produk dan Stok

1. Setiap produk dimiliki oleh satu toko UMKM.
2. Satu toko dapat memiliki banyak produk.
3. Stok tidak boleh bernilai negatif.
4. Sistem harus memvalidasi stok sebelum pesanan dibuat.
5. Sistem harus menahan stok selama 24 jam setelah invoice diterbitkan.
6. Sistem harus mengembalikan stok ketika pesanan kedaluwarsa tanpa pembayaran sah.

### 5.3 Aturan Kode Promo

1. Kode promo harus terdaftar dan aktif.
2. Kode promo harus berada dalam masa berlaku.
3. Transaksi harus memenuhi minimum pembelian.
4. Kode promo tidak boleh melewati kuota pemakaian.
5. Satu pesanan hanya dapat menggunakan satu kode promo.
6. Pesanan tetap dapat dilanjutkan tanpa promo ketika kode yang dimasukkan tidak valid.

### 5.4 Aturan Pesanan dan Pembayaran

Sistem menggunakan empat status utama:

| No. | Status              | Pemicu                                   | Keterangan                                                          |
| --- | ------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| 1   | Menunggu Pembayaran | Pelanggan mengonfirmasi pesanan          | Invoice terbit dan stok ditahan selama 24 jam.                      |
| 2   | Pembayaran Berhasil | Pemilik UMKM menyetujui bukti pembayaran | Sistem menerbitkan struk digital dan memotong stok secara permanen. |
| 3   | Pesanan Dibuat      | Pemilik UMKM mulai menyiapkan pesanan    | Pesanan sedang disiapkan atau dikemas.                              |
| 4   | Pesanan Selesai     | Pesanan telah diterima pembeli           | Proses pesanan selesai.                                             |

Ketentuan tambahan:

1. Invoice harus memiliki nomor unik.
2. Pelanggan harus mengunggah bukti pembayaran sebelum batas waktu berakhir.
3. Pemilik UMKM memeriksa nominal, tanggal transaksi, dan rekening tujuan.
4. Bukti pembayaran yang tidak valid dapat ditolak dengan alasan yang jelas.
5. Pelanggan dapat mengunggah ulang bukti pembayaran selama masa pembayaran masih berlaku.
6. Pesanan yang melewati batas 24 jam tanpa pembayaran sah harus dibatalkan otomatis.
7. Pembatalan harus mengembalikan stok yang ditahan.
8. Pemotongan stok permanen, perubahan status pembayaran, dan penerbitan struk harus berjalan secara konsisten dalam satu transaksi basis data atomik pada implementasi backend.

---

## 6. Order Workflow

Alur transaksi Sipas-UMKM:

1. Pelanggan memilih produk dari katalog.
2. Pelanggan memasukkan produk ke keranjang.
3. Pelanggan memeriksa rincian belanja.
4. Pelanggan memasukkan kode promo jika tersedia.
5. Pelanggan mengisi nama, nomor WhatsApp, dan alamat pengiriman.
6. Sistem memvalidasi stok dan data checkout.
7. Sistem membuat pesanan dan invoice unik.
8. Sistem menahan stok selama 24 jam.
9. Pelanggan melihat informasi pembayaran toko.
10. Pelanggan mengunggah bukti pembayaran.
11. Pemilik UMKM memeriksa bukti pembayaran.
12. Pemilik UMKM menyetujui atau menolak bukti pembayaran.
13. Jika disetujui, sistem mengubah status menjadi Pembayaran Berhasil.
14. Sistem memotong stok secara permanen dan menerbitkan struk digital.
15. Pemilik UMKM memperbarui status menjadi Pesanan Dibuat.
16. Setelah pesanan diterima pembeli, Pemilik UMKM mengubah status menjadi Pesanan Selesai.

**Alur alternatif:**

- Jika stok tidak tersedia saat checkout, sistem membatalkan proses pembuatan pesanan dan menampilkan informasi stok habis.
- Jika bukti pembayaran tidak valid, sistem menampilkan alasan penolakan dan memberikan kesempatan unggah ulang selama masa pembayaran berlaku.
- Jika batas 24 jam terlewati tanpa pembayaran sah, sistem membatalkan pesanan dan mengembalikan stok.

---

## 7. Non-Functional Requirements

### 7.1 Usability

- Antarmuka harus mudah dipahami oleh pengguna dengan kemampuan digital yang beragam.
- Navigasi harus konsisten pada seluruh halaman.
- Formulir harus memiliki label dan validasi yang jelas.
- Sistem harus memberikan pesan ketika proses berhasil atau gagal.

### 7.2 Performance

- Halaman katalog publik ditargetkan dapat dimuat kurang dari 3 detik pada jaringan seluler 4G, sesuai target dalam spesifikasi laporan.
- Pencarian dan filter produk harus memberikan respons yang wajar.
- Gambar produk harus dioptimalkan agar tidak memperlambat pemuatan halaman.

### 7.3 Compatibility

- Aplikasi harus berjalan pada peramban modern.
- Antarmuka harus mendukung desktop, tablet, dan smartphone.
- Layout harus menyesuaikan ukuran layar perangkat.

### 7.4 Security

- Sistem harus menerapkan pembatasan akses berdasarkan peran pengguna.
- Halaman pengelolaan toko dan admin harus dilindungi dari akses tanpa autentikasi.
- Data formulir harus melalui validasi.
- Informasi sensitif tidak boleh ditampilkan kepada pengguna yang tidak berwenang.
- Implementasi produksi harus menggunakan koneksi HTTPS.
- Kata sandi pada backend produksi harus disimpan menggunakan algoritma hashing yang aman, seperti bcrypt.

### 7.5 Reliability and Data Integrity

- Sistem harus mencegah stok menjadi negatif.
- Sistem harus menjaga konsistensi data pesanan dan pembayaran.
- Nomor invoice harus unik.
- Pembatalan pesanan harus mengembalikan stok yang ditahan.
- Perubahan data penting harus tercatat dengan benar.

### 7.6 Maintainability

- Source code harus menggunakan struktur modular.
- Komponen UI harus dapat digunakan kembali.
- Logika bisnis harus dipisahkan dari komponen tampilan.
- Tipe data harus didefinisikan secara konsisten.
- Dokumentasi instalasi dan pengembangan harus tersedia.

---

## 8. Data Requirements

Sistem memerlukan entitas data utama berikut:

| Entitas                | Fungsi                                            |
| ---------------------- | ------------------------------------------------- |
| Users                  | Menyimpan informasi akun pengguna                 |
| Merchant Profiles      | Menyimpan profil toko dan pemilik UMKM            |
| Merchant Verifications | Menyimpan data dan status verifikasi toko         |
| Categories             | Menyimpan kategori produk                         |
| Products               | Menyimpan informasi produk dan stok               |
| Carts                  | Menyimpan keranjang belanja                       |
| Cart Items             | Menyimpan rincian produk dalam keranjang          |
| Promo Codes            | Menyimpan informasi kode promo                    |
| Promo Usages           | Mencatat penggunaan kode promo                    |
| Orders                 | Menyimpan data pesanan dan status transaksi       |
| Order Items            | Menyimpan rincian produk dalam pesanan            |
| Payments               | Menyimpan informasi pembayaran dan bukti transfer |
| Complaints             | Menyimpan laporan keluhan pelanggan               |
| Notifications          | Menyimpan informasi notifikasi                    |
| Audit Logs             | Mencatat aktivitas administratif penting          |

### 8.1 Data Relationships

1. Satu Pemilik UMKM dapat memiliki satu profil toko.
2. Satu toko dapat memiliki banyak produk.
3. Satu kategori dapat digunakan oleh banyak produk.
4. Satu toko dapat memiliki banyak kode promo.
5. Satu pesanan dapat memiliki satu atau lebih rincian produk.
6. Satu pesanan dapat menggunakan maksimal satu kode promo.
7. Satu pesanan memiliki informasi pembayaran.
8. Satu pesanan memiliki identitas pelanggan dan informasi pengiriman.

---

## 9. UI/UX Requirements

### 9.1 Design Direction

Aplikasi menggunakan pendekatan desain modern dengan gaya SaaS dashboard yang dipadukan dengan tampilan marketplace.

Karakteristik desain:

- Bersih dan profesional.
- Navigasi sederhana.
- Hierarki informasi yang jelas.
- Konsisten pada seluruh modul.
- Responsif untuk perangkat mobile.
- Memiliki feedback visual untuk setiap interaksi.

### 9.2 Design Tokens

| Elemen          | Nilai             |
| --------------- | ----------------- |
| Primary Color   | #3157D5           |
| Secondary Color | #14213D           |
| Accent Color    | #E9B44C           |
| Background      | #F7F8FC           |
| Surface         | #FFFFFF           |
| Typography      | Plus Jakarta Sans |
| Icon            | Lucide Icons      |

### 9.3 Layout Requirements

**Landing Page**

- Navigation bar.
- Hero section.
- Informasi manfaat aplikasi.
- Preview dashboard.
- Preview katalog.
- Call to action.
- Footer.

**Merchant Dashboard**

- Sidebar navigasi.
- Ringkasan statistik.
- Grafik penjualan.
- Daftar pesanan terbaru.
- Peringatan stok.
- Navigasi responsif untuk mobile.

**Customer Marketplace**

- Header dan pencarian.
- Filter kategori.
- Grid produk.
- Detail produk.
- Keranjang belanja.
- Checkout.
- Halaman pelacakan pesanan.

**Admin Dashboard**

- Sidebar administrator.
- Ringkasan platform.
- Daftar verifikasi UMKM.
- Pengelolaan kategori.
- Daftar keluhan.
- Riwayat aktivitas.

---

## 10. Technical and Deployment Constraints

### 10.1 Target Development Stack

Teknologi yang direncanakan:

| Teknologi     | Kegunaan           |
| ------------- | ------------------ |
| React         | Library antarmuka  |
| TypeScript    | Sistem tipe data   |
| Vite          | Build tool         |
| Tailwind CSS  | Styling            |
| shadcn/ui     | Komponen antarmuka |
| Lucide React  | Ikon               |
| Framer Motion | Animasi antarmuka  |
| Recharts      | Visualisasi grafik |
| React Router  | Navigasi aplikasi  |

Pemilihan teknologi dapat disesuaikan setelah pemeriksaan repository. Pengembang harus mempertahankan teknologi yang sudah berjalan dengan baik jika perubahan tidak diperlukan.

### 10.2 Academic Demo Mode

Versi pertama merupakan demonstrasi akademik yang ditujukan untuk memperlihatkan alur dan fungsi utama aplikasi.

Ketentuan implementasi:

- Menggunakan data demonstrasi.
- Menggunakan localStorage untuk menyimpan data pada browser.
- Menyediakan akun demo Pemilik UMKM dan Admin Platform.
- Menggunakan simulasi autentikasi.
- Menggunakan simulasi pembayaran transfer dan QRIS.
- Tidak memproses pembayaran sungguhan.
- Tidak mengumpulkan data pribadi pelanggan sungguhan.
- Menampilkan keterangan bahwa aplikasi berjalan dalam mode DEMO.

### 10.3 Hosting Constraints

Aplikasi direncanakan menggunakan GitHub Pages dengan alamat:

https://ayyrielramadhan.github.io/SIPAS-UMKM/

Konfigurasi deployment:

- Vite base path: `/SIPAS-UMKM/`
- Routing menggunakan HashRouter.
- Build menggunakan konfigurasi produksi Vite.
- Deployment menggunakan GitHub Actions.

GitHub Pages merupakan layanan hosting statis. Karena itu, localStorage hanya menyimpan data pada browser masing-masing pengguna. Versi demonstrasi tidak menyediakan sinkronisasi data terpusat antarperangkat.

Pengembangan backend dan database terpusat diperlukan sebelum aplikasi digunakan untuk operasional UMKM secara nyata.

---

## 11. Acceptance Criteria

Produk dinyatakan memenuhi kebutuhan versi demonstrasi apabila kriteria berikut berhasil diuji.

### 11.1 Public Marketplace

- Pengunjung dapat membuka landing page.
- Pengunjung dapat melihat katalog tanpa login.
- Pengunjung dapat mencari dan memfilter produk.
- Pengunjung dapat membuka detail produk.
- Pelanggan dapat menambahkan produk ke keranjang.

### 11.2 Merchant

- Pemilik UMKM dapat login menggunakan akun demo.
- Pemilik UMKM dapat melihat dashboard.
- Pemilik UMKM dapat mengelola profil toko.
- Pemilik UMKM dapat melakukan CRUD produk.
- Pemilik UMKM dapat memperbarui stok.
- Pemilik UMKM dapat membuat dan mengelola kode promo.
- Pemilik UMKM dapat melihat pesanan masuk.
- Pemilik UMKM dapat memverifikasi bukti pembayaran.
- Pemilik UMKM dapat memperbarui status pesanan.
- Pemilik UMKM dapat melihat dan mengekspor laporan penjualan.

### 11.3 Customer Transaction

- Pelanggan dapat checkout tanpa membuat akun.
- Sistem dapat membuat invoice unik.
- Sistem dapat menahan stok selama 24 jam.
- Sistem dapat memvalidasi kode promo.
- Pelanggan dapat mengunggah bukti pembayaran.
- Pelanggan dapat melihat struk digital setelah pembayaran disetujui.
- Pelanggan dapat melacak pesanan menggunakan nomor invoice.
- Sistem dapat membatalkan pesanan kedaluwarsa dan mengembalikan stok.

### 11.4 Admin

- Admin dapat login menggunakan akun demo.
- Admin dapat melihat pengajuan verifikasi toko.
- Admin dapat menyetujui atau menolak pengajuan.
- Admin dapat mengelola kategori produk.
- Admin dapat menangani laporan keluhan.
- Admin dapat membekukan akun toko.
- Sistem dapat mencatat aktivitas administratif.

### 11.5 Technical Quality

- Aplikasi berjalan pada desktop dan smartphone.
- Navigasi utama berfungsi.
- Data demonstrasi tersimpan setelah halaman dimuat ulang.
- Validasi formulir berjalan.
- Tidak terdapat error utama pada browser console.
- Proses build produksi berhasil.
- Seluruh aset dapat dimuat pada alamat GitHub Pages.
- Fitur utama dapat diuji melalui alur pengguna yang sebenarnya.

---

## 12. Risks and Limitations

| Risiko                                 | Dampak                                                     | Penanganan                                                            |
| -------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------- |
| GitHub Pages tidak menyediakan backend | Data tidak tersinkron antarperangkat                       | Gunakan localStorage untuk demonstrasi                                |
| Penyimpanan lokal terbatas             | Data dapat hilang jika browser dibersihkan                 | Sediakan data awal dan fitur reset demo                               |
| Simulasi pembayaran                    | Tidak membuktikan transaksi keuangan nyata                 | Tampilkan label pembayaran DEMO                                       |
| Autentikasi frontend                   | Tidak aman untuk operasional produksi                      | Gunakan backend dan autentikasi server pada pengembangan berikutnya   |
| Akses bersamaan                        | localStorage tidak menjamin penguncian stok antarperangkat | Simulasikan alur dan gunakan transaksi database pada backend produksi |
| File gambar berukuran besar            | Memperlambat pemuatan aplikasi                             | Optimalkan ukuran dan format gambar                                   |

---

## 13. Success Metrics

Keberhasilan versi demonstrasi diukur melalui indikator berikut:

1. Seluruh fitur utama yang termasuk dalam ruang lingkup dapat diakses.
2. Tiga aktor dapat menjalankan fungsi sesuai hak akses masing-masing.
3. Alur pemesanan dari katalog hingga struk digital dapat diselesaikan.
4. Sistem dapat memvalidasi stok dan kode promo.
5. Sistem dapat menangani pembayaran yang disetujui, ditolak, dan kedaluwarsa.
6. Sistem dapat menampilkan laporan penjualan.
7. Aplikasi dapat digunakan melalui desktop dan smartphone.
8. Build produksi berhasil dan aplikasi dapat diakses melalui GitHub Pages.

---

## 14. Development Priority

Prioritas pengembangan ditentukan sebagai berikut.

| Prioritas     | Modul                                   | Keterangan                    |
| ------------- | --------------------------------------- | ----------------------------- |
| P0 - Critical | Project foundation, routing, data model | Fondasi aplikasi              |
| P0 - Critical | Authentication dan role access          | Pengaturan akses pengguna     |
| P0 - Critical | Merchant product and stock              | Operasional produk dan stok   |
| P0 - Critical | Public catalog                          | Akses katalog pelanggan       |
| P0 - Critical | Cart and checkout                       | Proses pemesanan              |
| P0 - Critical | Invoice and stock reservation           | Pengendalian transaksi        |
| P0 - Critical | Payment verification                    | Validasi pembayaran           |
| P0 - Critical | Order tracking and receipt              | Informasi transaksi pelanggan |
| P1 - High     | Promotion management                    | Pengelolaan promosi           |
| P1 - High     | Admin verification                      | Pengawasan akun UMKM          |
| P1 - High     | Category management                     | Pengelolaan kategori          |
| P1 - High     | Sales reports                           | Pelaporan operasional         |
| P1 - High     | Complaint management                    | Penanganan keluhan            |
| P2 - Medium   | Notifications                           | Informasi aktivitas           |
| P2 - Medium   | PWA enhancement                         | Peningkatan pengalaman akses  |
| P2 - Medium   | UI animation and polish                 | Penyempurnaan tampilan        |

---

## 15. Future Development

Pengembangan lanjutan setelah demonstrasi akademik dapat mencakup:

1. Backend API untuk pengelolaan data terpusat.
2. Database relasional seperti PostgreSQL atau MySQL.
3. Autentikasi dan otorisasi berbasis server.
4. Integrasi payment gateway.
5. Integrasi layanan pengiriman.
6. Notifikasi WhatsApp atau email.
7. Sinkronisasi stok dan transaksi secara real-time.
8. Dashboard analitik usaha yang lebih lengkap.

---

## 16. Document Approval

Dokumen PRD ini menjadi acuan awal pengembangan aplikasi Sipas-UMKM.

Setiap perubahan kebutuhan, penambahan fitur, atau perubahan alur bisnis harus diperbarui dalam dokumen ini agar implementasi tetap konsisten dengan kebutuhan sistem.

**Dokumen:** PRD.md  
**Produk:** Sipas-UMKM  
**Versi:** 1.0  
**Status:** Initial Draft
