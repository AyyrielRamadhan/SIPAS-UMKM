# SIPAS-UMKM

**Sistem Informasi Pemasaran dan Operasional UMKM**, aplikasi web untuk membantu pemilik usaha kecil mengelola katalog, stok, promo, pesanan, verifikasi pembayaran, dan laporan penjualan dalam satu tempat.

Aplikasi berjalan **sepenuhnya di peramban** (localStorage) dan tidak terhubung ke payment gateway atau basis data server.

- **Target URL GitHub Pages:** <https://ayyrielramadhan.github.io/SIPAS-UMKM/>
- **Basis Vite:** `/SIPAS-UMKM/` dengan `HashRouter`, sehingga seluruh halaman dapat dibuka langsung tanpa konfigurasi server tambahan.

> Catatan: URL di atas baru aktif setelah workflow GitHub Pages pada repository ini selesai dijalankan. Repositori tidak mengklaim status deploy sebelum URL tersebut benar-benar dapat diakses.

## Daftar Isi

- [Akun Admin Awal](#akun-admin-awal)
- [Kondisi Data Awal](#kondisi-data-awal)
- [Fitur](#fitur)
- [Alur Penggunaan](#alur-penggunaan)
- [Teknologi](#teknologi)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Pengujian](#pengujian)
- [Deployment ke GitHub Pages](#deployment-ke-github-pages)
- [Struktur Proyek](#struktur-proyek)
- [Catatan dan Batasan](#catatan-dan-batasan)

## Akun Admin Awal

Satu akun admin platform dibuat otomatis saat aplikasi pertama kali dijalankan. Akun ini diperlukan untuk memverifikasi toko yang mendaftar.

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Admin Platform | `admin@sipas.id` | `ayyrielganteng` |

Pemilik toko membuat akun sendiri melalui halaman **Daftar Toko**. Pembeli tidak perlu akun untuk berbelanja.

## Kondisi Data Awal

Instalasi baru dimulai tanpa data contoh:

- 1 akun admin platform.
- 6 kategori produk default (Kuliner, Fashion, Kerajinan, Jasa, Kecantikan, Pertanian).
- Tidak ada toko, produk, promo, pesanan, pembayaran, keluhan, atau notifikasi.

Karena data disimpan di localStorage dengan versi skema, membuka versi baru aplikasi akan mengosongkan data lama secara otomatis.

## Fitur

### Pengunjung / Pembeli

- Landing page dengan pencarian, ringkasan platform, dan etalase unggulan.
- Katalog produk dengan filter kategori, rentang harga, urutan, pencarian, dan paginasi.
- Halaman detail produk, profil toko publik, dan informasi kontak WhatsApp.
- Keranjang belanja per toko, validasi stok, serta penerapan kode promo.
- Checkout tanpa registrasi: nama, WhatsApp, dan alamat penerima.
- Invoice digital dengan nomor unik dan penahanan stok selama **24 jam**.
- Unggah bukti pembayaran (transfer bank atau QRIS) dan pelacakan status pesanan.
- Struk digital setelah pembayaran diverifikasi, dapat dicetak/disimpan sebagai PDF.
- Halaman lacak pesanan berdasarkan nomor invoice dan formulir keluhan dengan bukti pendukung.

### Pemilik UMKM

- Registrasi toko lengkap dengan data legalitas, rekening, dan unggahan foto.
- Dashboard ringkas: pesanan masuk, pendapatan, stok menipis, dan tren penjualan.
- Manajemen pesanan: verifikasi/tolak pembayaran, proses pesanan, dan tandai selesai.
- CRUD produk beserta foto, kategori, harga, dan status tampil.
- Penyesuaian stok (tambah, kurangi, koreksi) dengan catatan alasan.
- CRUD kode promo (persentase/nominal, kuota, minimum transaksi, masa berlaku).
- Laporan penjualan: ringkasan periode, grafik harian/bulanan, produk terlaris, ekspor **CSV** dan **XLSX**.
- Profil toko: data usaha, rekening pembayaran, kode QRIS, dan pengajuan verifikasi ulang.
- Halaman status akun untuk toko yang belum/tidak lolos verifikasi atau sedang dibekukan.

### Admin Platform

- Dashboard pemantauan platform: jumlah toko, produk, pesanan, dan pendapatan terverifikasi.
- Verifikasi pendaftaran UMKM (setujui/tolak dengan catatan).
- Manajemen kategori produk: tambah, ubah, aktif/nonaktifkan dengan peringatan keterkaitan produk.
- Penanganan keluhan: filter status, lihat bukti, hubungi pelapor, dan catat penyelesaian.
- Manajemen akun toko: cari/filter, bekukan dengan alasan, dan aktifkan kembali.
- Riwayat aktivitas (audit trail) dengan pencarian, filter entitas, dan ekspor CSV.

### Lintas Peran

- Desain responsif untuk ponsel, tablet, dan desktop.
- Notifikasi dalam aplikasi dan penanda pesanan yang memerlukan tindakan.
- Data persisten di localStorage dengan sinkronisasi antar-tab.
- PWA: manifest, ikon, dan service worker untuk pemuatan ulang secara offline setelah kunjungan pertama.
- Pemeriksaan otomatis pesanan kedaluwarsa.

## Alur Penggunaan

1. **Daftar toko:** isi data usaha, legalitas, dan rekening melalui halaman **Daftar Toko**.
2. **Verifikasi toko:** masuk sebagai admin → menu **Verifikasi** → setujui pengajuan.
3. **Tambah produk:** masuk sebagai pemilik toko → menu **Produk** → tambahkan produk pertama.
4. **Belanja:** buka katalog → pilih produk → tambah ke keranjang → checkout → salin nomor invoice.
5. **Unggah bukti:** pada halaman invoice, unggah gambar bukti pembayaran (maks. 2 MB).
6. **Verifikasi pembayaran:** masuk sebagai pemilik toko → menu **Pesanan** → buka detail pesanan → **Verifikasi Pembayaran** → **Mulai Siapkan** → **Tandai Selesai**.
7. **Lihat hasil:** buka struk digital, halaman lacak, dan laporan penjualan (CSV/XLSX).
8. **Kelola platform:** masuk sebagai admin → tinjau verifikasi toko, tangani keluhan, bekukan/aktifkan toko, dan periksa riwayat aktivitas.

## Teknologi

- **React 19** + **TypeScript** + **Vite 7**
- **Tailwind CSS 4** dengan kit komponen bergaya shadcn/ui (lokal, tanpa Radix)
- **React Router 7** (`HashRouter`) untuk kompatibilitas GitHub Pages
- **Zustand** (persist ke localStorage) untuk state dan logika domain
- **React Hook Form** + **Zod** untuk formulir dan validasi
- **Recharts** untuk grafik laporan, **Framer Motion** untuk animasi
- **Lucide React** untuk ikon, **Sonner** untuk notifikasi
- **bcryptjs** untuk hash kata sandi, **date-fns** untuk tanggal
- **SheetJS (xlsx)** untuk ekspor Excel, **Vitest** untuk unit test
- **vite-plugin-pwa** untuk manifest dan service worker

## Menjalankan Secara Lokal

Prasyarat: Node.js 20+ dan npm.

```bash
npm install
npm run dev
```

Buka `http://localhost:5173/SIPAS-UMKM/`.

Perintah lain:

```bash
npm test          # menjalankan unit test (Vitest)
npm run build     # type-check + build produksi ke folder dist/
npm run preview   # pratinjau hasil build
npm run icons     # membuat ulang ikon PWA dari logo (butuh sharp)
```

## Pengujian

Unit test mencakup logika inti yang tidak bergantung pada tampilan:

- `src/lib/promo.test.ts`: validasi kode promo, diskon, kuota, dan status promo.
- `src/lib/stock.test.ts`: perhitungan stok tersedia dan penahanan stok pesanan.
- `src/lib/invoice.test.ts`: pembuatan dan normalisasi nomor invoice.
- `src/lib/report.test.ts`: ringkasan pendapatan, filter periode, dan seri grafik.
- `src/lib/validation.test.ts`: skema validasi formulir utama.
- `src/data/initial-data.test.ts`: kondisi data awal dan akun admin bootstrap.

```bash
npm test
```

## Deployment ke GitHub Pages

Workflow `.github/workflows/deploy.yml` akan menjalankan test, build, dan deploy setiap kali ada push ke branch `main` (atau melalui **Run workflow** manual).

Langkah aktivasi sekali saja:

1. Buka **Settings → Pages** pada repository GitHub.
2. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
3. Push ke `main` dan tunggu workflow selesai.
4. Buka <https://ayyrielramadhan.github.io/SIPAS-UMKM/>.

`vite.config.ts` sudah menggunakan `base: '/SIPAS-UMKM/'` dan aplikasi memakai `HashRouter`, sehingga rute seperti `#/katalog` atau `#/admin/keluhan` tetap bekerja setelah halaman dimuat ulang. Service worker PWA juga memakai `navigateFallback` ke `index.html` di dalam basis tersebut.

## Struktur Proyek

```text
src/
  app/          # routing helpers, guard peran, scroll restoration
  components/   # UI kit dan komponen bersama (kartu produk, badge, dialog, dsb.)
  data/         # data awal: akun admin dan kategori default
  features/     # halaman per domain: public, auth, cart, merchant, admin
  hooks/        # hook kedaluwarsa pesanan, sinkronisasi tab, judul dokumen
  layouts/      # PublicLayout, AuthLayout, DashboardShell, Merchant/Admin layout
  lib/          # logika domain: promo, stok, invoice, laporan, validasi, ekspor
  store/        # Zustand store + selector
  types/        # tipe entitas dan status
scripts/        # generator ikon PWA
public/         # favicon, ikon PWA
```

## Catatan dan Batasan

- **Data lokal:** semua data disimpan di `localStorage` peramban. Menghapus data situs akan mengembalikan aplikasi ke kondisi awal.
- **Pembayaran manual:** aplikasi tidak terhubung ke payment gateway. Pembeli mentransfer ke rekening toko dan pemilik toko memverifikasi bukti pembayaran.
- **Reservasi stok 24 jam:** stok pesanan berstatus *Menunggu Pembayaran* ditahan hingga pembayaran diverifikasi atau invoice kedaluwarsa.
- **Laporan pendapatan:** hanya menghitung pesanan berstatus **Pesanan Selesai**, dengan dasar tanggal `completedAt`.
- **Kata sandi:** autentikasi memakai bcryptjs di sisi klien. Untuk penggunaan produksi, autentikasi dan penyimpanan data perlu dipindahkan ke server.
- **Gambar produk:** foto diunggah sebagai data URL dan disimpan di localStorage, sehingga ukuran unggahan dibatasi.
