# DEV_NOTES - SIPAS-UMKM

Catatan teknis untuk pengembang dan penilai proyek. Dokumen ini menjelaskan keputusan implementasi yang tidak selalu terlihat dari antarmuka.

## 1. Ringkasan Arsitektur

Aplikasi adalah SPA React 19 + TypeScript yang dibangun dengan Vite. Tidak ada backend: seluruh data disimpan di `localStorage` melalui middleware `persist` milik Zustand. Pendekatan ini dipilih karena proyek berfokus pada pemodelan proses bisnis dan antarmuka, bukan infrastruktur server.

Sesi login diperlakukan khusus: hanya `session` yang disimpan di `sessionStorage`, sedangkan data aplikasi lainnya tetap di `localStorage`. Dengan begitu setiap tab dapat masuk dengan akun berbeda (misalnya merchant di satu tab dan admin di tab lain) tanpa saling menimpa sesi, sementara produk, pesanan, dan data lain tetap tersinkron antar-tab. Tombol **Masuk sebagai akun lain** di sidebar membuka `#/auth/login?switch=1` pada tab baru dan membersihkan sesi bawaan tab tersebut bila sesi sempat tersalin.

```text
UI (features/*, components/*)
        │  membaca state via selector, memanggil action
        ▼
Zustand store (src/store/index.ts)  ←→  localStorage (sipas-umkm-store-v1)
        │
        ▼
Logika domain murni (src/lib/*)     ← diuji Vitest
```

Prinsip utama:

- **Satu sumber kebenaran.** Semua entitas (pengguna, toko, produk, pesanan, item, pembayaran, promo, keluhan, notifikasi, audit log) berada dalam satu store.
- **Logika domain di `src/lib`.** Validasi promo, perhitungan stok, invoice, dan laporan dibuat sebagai fungsi murni agar mudah diuji.
- **Data turunan tidak disimpan ganda.** Contoh: stok tersedia dihitung dari stok fisik dikurangi item pesanan yang masih menahan stok, bukan disimpan sebagai field terpisah.

## 2. Peran dan Rute

| Peran | Guard | Area |
| --- | --- | --- |
| Publik | - | `/`, `/katalog`, `/produk/:id`, `/toko/:slug`, `/keranjang`, `/checkout`, `/pesanan/:invoice`, `/struk/:invoice`, `/lacak`, `/keluhan`, `/cara-kerja` |
| Pemilik UMKM | `RequireMerchantRole` | `/merchant/*`, `/merchant/status` |
| UMKM terverifikasi | `RequireVerifiedMerchant` | Dashboard operasional `/merchant` |
| Admin | `RequireAdmin` | `/admin/*` |

- Router memakai **HashRouter** karena GitHub Pages tidak mendukung rewrite SPA. URL berbentuk `/#/katalog`.
- `RequireVerifiedMerchant` mengarahkan toko berstatus `pending`, `rejected`, atau `suspended` ke `/merchant/status` agar tidak dapat mengakses fitur operasional.
- Login menerima email **atau** nomor telepon. Setelah 5 percobaan gagal, akun dikunci 10 menit (state disimpan di localStorage).

## 3. Model Status

### Status pesanan

```text
MENUNGGU_PEMBAYARAN ──verifikasi pembayaran──▶ PEMBAYARAN_BERHASIL ──▶ PESANAN_DIBUAT ──▶ PESANAN_SELESAI
         │                                            │
         ├──dibatalkan──▶ DIBATALKAN                  └──dibatalkan──▶ DIBATALKAN
         └──24 jam habis──▶ KEDALUWARSA
```

### Status pembayaran (terpisah dari status pesanan)

```text
BELUM_UNGGAH ──unggah bukti──▶ MENUNGGU_VERIFIKASI ──setujui──▶ DISETUJUI
                                      └──tolak──▶ DITOLAK ──unggah ulang──▶ MENUNGGU_VERIFIKASI
```

Memisahkan status pembayaran memungkinkan pesanan tetap `MENUNGGU_PEMBAYARAN` sambil bukti sedang diperiksa, serta memungkinkan unggah ulang setelah penolakan.

### Status toko

`pending` → `verified` | `rejected`; `verified` → `suspended`; `suspended`/`rejected` → `verified` (aktivasi admin).

## 4. Reservasi Stok 24 Jam

- Setiap pesanan baru mendapat `expiresAt = createdAt + 24 jam` (konstanta `RESERVATION_HOURS`).
- Pesanan berstatus `MENUNGGU_PEMBAYARAN` **menahan stok**. Status lain tidak.
- `activeReservations(orders, items)` menghitung total kuantitas per produk dari pesanan yang menahan stok.
- `availableStock(product, orders, items) = max(0, product.stock - reserved)`.
- Saat pembayaran diverifikasi, stok fisik produk **dipotong secara atomik** di action `approvePayment`, lalu status menjadi `PEMBAYARAN_BERHASIL`.
- Saat pesanan dibatalkan atau kedaluwarsa, reservasi otomatis lepas karena status tidak lagi menahan stok. Tidak ada penulisan stok yang dapat “bocor” atau dihitung dua kali.
- `useExpiryWatcher` memeriksa pesanan kedaluwarsa saat aplikasi dimuat, setiap menit, dan saat tab kembali aktif. `expireOrders()` mengubah status menjadi `KEDALUWARSA`, melepas kuota promo, menambah event pesanan, dan membuat notifikasi.

> Catatan: studi kasus menyebut “5 menit” pada satu bagian, tetapi kebutuhan utama dan implementasi menggunakan 24 jam.

## 5. Promo

`validatePromo` memeriksa berurutan: kode ditemukan → aktif → periode berlaku → minimum transaksi → kuota → nilai valid. Diskon:

- `percentage`: `floor(subtotal × value / 100)`, maksimum 100%.
- `fixed`: nominal tetap, tidak melebihi subtotal.

Kuota dihitung dari `promoUsages` yang hanya dibuat ketika pesanan berhasil dibuat. Pembatalan/kedaluwarsa menghapus usage terkait sehingga kuota kembali.

## 6. Invoice dan Pembayaran

- Format invoice: `INV-YYMMDD-NNNN` (contoh `INV-261213-0001`), unik per hari.
- `generateInvoice(existingInvoices, date)` mencari nomor kosong berikutnya pada tanggal tersebut.
- Bukti pembayaran disimpan sebagai data URL (maks. 2 MB, dikompres di sisi klien).
- `approvePayment` memotong stok, mengisi `paidAt`, membuat event, dan mengaktifkan struk.
- `rejectPayment` menyimpan alasan; pembeli dapat mengunggah ulang selama pesanan belum kedaluwarsa.

## 7. Laporan

- Dasar laporan: pesanan `PESANAN_SELESAI` milik toko, difilter berdasarkan `completedAt`.
- Ringkasan: pendapatan, jumlah transaksi, item terjual, rata-rata per pesanan.
- Grafik: seri harian untuk periode terpilih dan seri 6 bulan terakhir.
- Ekspor CSV memakai pemisah `;` + BOM agar kompatibel dengan Excel Indonesia. Ekspor XLSX memuat SheetJS secara dinamis (`import('xlsx')`) agar bundle awal tetap ringan.

## 8. Data Awal

`src/data/initial-data.ts` membentuk kondisi awal aplikasi:

- 1 akun admin platform (`BOOTSTRAP_ADMIN` pada `src/lib/constants.ts`).
- 6 kategori bawaan dari `DEFAULT_CATEGORIES`.
- Tidak ada toko, produk, promo, pesanan, pembayaran, keluhan, notifikasi, atau audit log.

`STORE_VERSION` di `src/lib/constants.ts` menjadi penanda skema. Middleware `migrate` mengembalikan state awal jika versi tersimpan berbeda, sehingga perubahan skema tidak mempertahankan data lama yang tidak kompatibel.

Kata sandi admin disimpan sebagai hash bcrypt yang sudah dihitung. Pendaftaran toko baru di-hash saat runtime.

## 9. UI dan Desain

- Kit komponen lokal bergaya shadcn/ui di `src/components/ui` (button, input, field, card, badge, dialog, table, tabs, switch, alert, spinner, toaster, link-button).
- `Button` tidak memiliki `asChild`; navigasi memakai `LinkButton`.
- Token warna dan tipografi di `src/index.css` (Tailwind 4 `@theme`), font Plus Jakarta Sans dibundel via `@fontsource-variable`.
- Tema: navy `#14213D`, primary `#3157D5`, accent `#E9B44C`, kanvas `#F7F8FC`.
- Gambar memakai `SafeImage` (fallback saat gagal) dan `ImageUpload`/`ImageLightbox` untuk bukti pembayaran. Gambar QRIS pada halaman pesanan juga dapat diklik untuk dibuka di lightbox agar mudah dipindai.
- Semua halaman dashboard responsif; tabel berubah menjadi daftar kartu pada layar kecil.

## 10. Pengujian dan Verifikasi

Unit test (Vitest, 59 kasus):

```bash
npm test
```

Mencakup promo, stok, invoice, laporan, dan skema validasi. Build produksi:

```bash
npm run build
```

Verifikasi manual yang dilakukan pada build produksi dengan basis `/SIPAS-UMKM/`:

- Landing, katalog, detail produk, keranjang, checkout, invoice, unggah bukti.
- Login merchant, verifikasi pembayaran, proses pesanan hingga selesai.
- Login admin dan seluruh halaman admin (verifikasi, kategori, keluhan, toko, aktivitas).
- Struk digital, halaman 404, pemuatan langsung rute hash, manifest dan service worker PWA.
- Pemeriksaan horizontal overflow pada 390 px untuk seluruh rute utama (publik, merchant, admin).

## 11. Keterbatasan yang Diketahui

- Tidak ada backend, sehingga autentikasi dan data tidak aman untuk produksi.
- Unggahan gambar disimpan di localStorage; kapasitas peramban terbatas (bukti dibatasi 2 MB dan dikompres).
- Service worker meng-cache aset statis; setelah deploy baru, pengguna mungkin perlu memuat ulang sekali untuk mendapatkan versi terbaru.
- Foto produk diunggah pengguna dan disimpan sebagai data URL, sehingga ukuran unggahan dibatasi.
- Bundle awal cukup besar karena framer-motion, recharts, dan xlsx sudah dipisah ke chunk sendiri; untuk produksi nyata, route-level code splitting dapat ditambahkan.

## 12. Perintah Berguna

```bash
npm run dev        # server pengembangan
npm run build      # type-check + build produksi
npm run preview    # pratinjau build di localhost
npm test           # unit test sekali jalan
npm run test:watch # unit test mode watch
npm run icons      # regenerasi ikon PWA (butuh sharp)
```
