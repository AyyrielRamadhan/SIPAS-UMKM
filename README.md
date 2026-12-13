# SIPAS-UMKM

**Sistem Informasi Pemasaran dan Operasional UMKM** — aplikasi web demonstrasi akademik untuk membantu pemilik usaha kecil mengelola katalog, stok, promo, pesanan, verifikasi pembayaran, dan laporan penjualan dalam satu tempat.

Aplikasi dibangun sebagai studi kasus mata kuliah Metodologi Pengembangan Perangkat Lunak (Kelompok 1, Universitas Teknologi Digital Indonesia). Seluruh data berjalan **sepenuhnya di peramban** (localStorage) dan tidak terhubung ke pembayaran atau basis data nyata.

- **Target URL GitHub Pages:** <https://ayyrielramadhan.github.io/SIPAS-UMKM/>
- **Basis Vite:** `/SIPAS-UMKM/` dengan `HashRouter`, sehingga seluruh halaman dapat dibuka langsung tanpa konfigurasi server tambahan.

> Catatan: URL di atas baru aktif setelah workflow GitHub Pages pada repository ini selesai dijalankan. Repositori tidak mengklaim status deploy sebelum URL tersebut benar-benar dapat diakses.

## Daftar Isi

- [Akun Demo](#akun-demo)
- [Fitur](#fitur)
- [Alur Demonstrasi](#alur-demonstrasi)
- [Teknologi](#teknologi)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Pengujian](#pengujian)
- [Deployment ke GitHub Pages](#deployment-ke-github-pages)
- [Struktur Proyek](#struktur-proyek)
- [Catatan dan Batasan](#catatan-dan-batasan)

## Akun Demo

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Pemilik UMKM (Dapur Berkah) | `merchant@sipas.demo` | `merchant123` |
| Admin Platform | `admin@sipas.demo` | `admin123` |

Data awal juga memuat contoh toko berstatus **menunggu verifikasi** dan **dibekukan** agar alur admin dapat dicoba. Gunakan tombol **Reset data demo** di sidebar dashboard untuk mengembalikan seluruh data ke kondisi awal kapan saja.

## Fitur

### Pengunjung / Pembeli

- Landing page dengan pencarian, ringkasan platform, dan etalase unggulan.
- Katalog produk dengan filter kategori, rentang harga, urutan, pencarian, dan paginasi.
- Halaman detail produk, profil toko publik, dan informasi kontak WhatsApp.
- Keranjang belanja per toko, validasi stok, serta penerapan kode promo.
- Checkout tanpa registrasi: nama, WhatsApp, dan alamat penerima.
- Invoice digital dengan nomor unik dan penahanan stok selama **24 jam**.
- Unggah bukti pembayaran (simulasi transfer/QRIS) dan pelacakan status pesanan.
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
- Profil toko: data usaha, rekening pembayaran, QRIS simulasi, dan pengajuan verifikasi ulang.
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
- Mode demo yang ditandai jelas, data persisten di localStorage, dan reset data.
- PWA: manifest, ikon, dan service worker untuk pemuatan ulang secara offline setelah kunjungan pertama.
- Sinkronisasi antar-tab dan pemeriksaan otomatis pesanan kedaluwarsa.

## Alur Demonstrasi

1. **Beli sebagai pembeli:** buka katalog → pilih produk → tambah ke keranjang → checkout → salin nomor invoice.
2. **Unggah bukti:** pada halaman invoice, unggah gambar bukti pembayaran simulasi (maks. 2 MB).
3. **Verifikasi sebagai pemilik toko:** masuk dengan akun merchant → menu **Pesanan** → buka detail pesanan → **Verifikasi Pembayaran** → **Mulai Siapkan** → **Tandai Selesai**.
4. **Lihat hasil:** buka struk digital, halaman lacak, dan laporan penjualan merchant (CSV/XLSX).
5. **Kelola sebagai admin:** masuk dengan akun admin → tinjau verifikasi toko, tangani keluhan, bekukan/aktifkan toko, dan periksa riwayat aktivitas.

## Teknologi

- **React 19** + **TypeScript** + **Vite 7**
- **Tailwind CSS 4** dengan kit komponen bergaya shadcn/ui (lokal, tanpa Radix)
- **React Router 7** (`HashRouter`) untuk kompatibilitas GitHub Pages
- **Zustand** (persist ke localStorage) untuk state dan logika domain
- **React Hook Form** + **Zod** untuk formulir dan validasi
- **Recharts** untuk grafik laporan, **Framer Motion** untuk animasi
- **Lucide React** untuk ikon, **Sonner** untuk notifikasi
- **bcryptjs** untuk hash kata sandi demo, **date-fns** untuk tanggal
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

- `src/lib/promo.test.ts` — validasi kode promo, diskon, kuota, dan status promo.
- `src/lib/stock.test.ts` — perhitungan stok tersedia dan penahanan stok pesanan.
- `src/lib/invoice.test.ts` — pembuatan dan normalisasi nomor invoice.
- `src/lib/report.test.ts` — ringkasan pendapatan, filter periode, dan seri grafik.
- `src/lib/validation.test.ts` — skema validasi formulir utama.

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
  data/         # data demo deterministik (seed)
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

- **Data lokal:** semua data disimpan di `localStorage` peramban. Menghapus data situs atau menekan **Reset data demo** akan mengembalikan kondisi awal.
- **Pembayaran simulasi:** tidak ada transaksi uang nyata. Unggahan bukti dan QRIS hanya ilustrasi.
- **Reservasi stok 24 jam:** stok pesanan berstatus *Menunggu Pembayaran* ditahan hingga pembayaran diverifikasi atau invoice kedaluwarsa. Laporan akademik menyebut durasi 5 menit pada salah satu bagian; implementasi demo secara konsisten memakai 24 jam agar sesuai dengan kebutuhan fungsional utama.
- **Laporan pendapatan:** hanya menghitung pesanan berstatus **Pesanan Selesai**, dengan dasar tanggal `completedAt`.
- **Kata sandi:** autentikasi demo memakai bcryptjs di sisi klien. Ini bukan praktik produksi dan hanya untuk kebutuhan demonstrasi.
- **Gambar produk:** sebagian memakai URL Unsplash dengan fallback lokal; koneksi internet diperlukan untuk menampilkan foto asli.
