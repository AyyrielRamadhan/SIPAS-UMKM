import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Boxes,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  TicketPercent,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ProductCard } from '@/components/shared/misc';
import { SectionHeading, TextLink } from '@/components/shared/page';
import { PublicCtaBand } from '@/layouts/PublicLayout';
import { useAppStore } from '@/store';
import { availableStockMap } from '@/lib/stock';
import { formatNumber } from '@/lib/utils';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import { useDocumentTitle } from '@/hooks';

const trustItems = [
  { icon: ShieldCheck, title: 'Terverifikasi Admin', text: 'Toko lolos peninjauan legalitas dan data usaha.' },
  { icon: PackageCheck, title: 'Stok Real-time', text: 'Stok ditahan 24 jam agar pesanan tidak bentrok.' },
  { icon: CreditCard, title: 'Pembayaran Manual', text: 'Transfer bank atau QRIS dengan verifikasi toko.' },
  { icon: BarChart3, title: 'Laporan Otomatis', text: 'Rekap penjualan harian dan bulanan siap unduh.' },
];

const steps = [
  { icon: Store, title: 'Daftarkan toko', text: 'Lengkapi profil, legalitas, dan rekening penerima pembayaran.' },
  { icon: Boxes, title: 'Unggah produk', text: 'Kelola produk, stok minimum, serta kode promo toko.' },
  { icon: ShoppingBag, title: 'Terima pesanan', text: 'Pembeli memesan dari katalog dan mengunggah bukti bayar.' },
  { icon: CheckCircle2, title: 'Verifikasi & kirim', text: 'Verifikasi pembayaran, proses pesanan, lalu selesaikan.' },
];

export function LandingPage() {
  useDocumentTitle('Kelola Usaha Lebih Mudah');
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const products = useAppStore((state) => state.products);
  const merchants = useAppStore((state) => state.merchants);
  const categories = useAppStore((state) => state.categories);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const { add, dialog } = useAddToCart();

  const available = useMemo(
    () => availableStockMap(products, orders, orderItems),
    [products, orders, orderItems],
  );

  const verifiedMerchants = merchants.filter((merchant) => merchant.status === 'verified');
  const publicProducts = products.filter((product) => {
    if (!product.isActive) return false;
    return verifiedMerchants.some((merchant) => merchant.id === product.merchantId);
  });
  const featured = publicProducts.slice(0, 8);
  const activeCategories = categories.filter((category) => category.isActive);

  const stats = [
    { label: 'UMKM terverifikasi', value: formatNumber(verifiedMerchants.length) },
    { label: 'Produk aktif', value: formatNumber(publicProducts.length) },
    { label: 'Kategori usaha', value: formatNumber(activeCategories.length) },
    { label: 'Pesanan tercatat', value: formatNumber(orders.length) },
  ];

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(`/katalog${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="absolute inset-0 grid-pattern opacity-70" />
        <div className="absolute -right-32 -top-32 size-[28rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 size-[24rem] rounded-full bg-accent/10 blur-3xl" />

        <div className="container-app relative grid gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Badge tone="accent" size="lg" className="gap-1.5">
                <Sparkles className="size-3.5" />
                Platform pemasaran & operasional UMKM
              </Badge>
              <h1 className="mt-5 text-3xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-4xl lg:text-[3.1rem]">
                Kelola usaha kecil Anda
                <span className="block text-gradient">lebih rapi dan terukur.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                SIPAS-UMKM menyatukan profil toko, katalog produk, stok, promo, pesanan, verifikasi
                pembayaran, dan laporan penjualan dalam satu dashboard yang mudah dipakai.
              </p>

              <form onSubmit={submitSearch} className="mt-6 flex max-w-lg gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Cari produk, misalnya kopi atau batik…"
                    className="h-12 pl-9"
                    aria-label="Cari produk"
                  />
                </div>
                <Button type="submit" size="lg" className="h-12 shrink-0">
                  Cari
                </Button>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-navy">Populer:</span>
                {['Kopi', 'Batik', 'Kerajinan', 'Kuliner'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => navigate(`/katalog?q=${tag}`)}
                    className="rounded-full border border-border bg-surface px-2.5 py-1 font-medium transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="size-4 text-primary" /> Tanpa biaya pendaftaran
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-primary" /> Data tersimpan lokal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp className="size-4 text-primary" /> Laporan siap ekspor
                </span>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-[0_24px_60px_-30px_rgb(20_33_61/0.35)]">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
                    <Store className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-navy">Ringkasan Toko</p>
                    <p className="text-[10px] text-muted-foreground">Dapur Berkah · Terverifikasi</p>
                  </div>
                </div>
                <Badge tone="success">Aktif</Badge>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Penjualan bulan ini', value: 'Rp 4,8 jt', tone: 'bg-primary-50 text-primary' },
                  { label: 'Pesanan selesai', value: '36', tone: 'bg-emerald-50 text-emerald-600' },
                  { label: 'Menunggu verifikasi', value: '2', tone: 'bg-amber-50 text-amber-600' },
                  { label: 'Stok menipis', value: '1 produk', tone: 'bg-red-50 text-red-600' },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-border p-3">
                    <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${item.tone}`}>
                      {item.label}
                    </span>
                    <p className="mt-2 text-lg font-bold text-navy">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-xl border border-border p-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-navy">Tren penjualan 7 hari</span>
                  <span className="text-emerald-600">+18,4%</span>
                </div>
                <div className="mt-3 flex h-20 items-end gap-1.5">
                  {[38, 54, 44, 68, 58, 82, 92].map((height, index) => (
                    <div
                      key={index}
                      className="flex-1 rounded-t bg-gradient-to-t from-primary/30 to-primary"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted/60 p-2.5 text-[11px] text-muted-foreground">
                <TicketPercent className="size-4 text-primary" />
                <span className="flex-1">Kode <strong className="text-navy">HEMAT10</strong> aktif untuk pelanggan.</span>
                <ChevronRight className="size-3.5" />
              </div>
            </div>

            <div className="absolute -bottom-4 -left-4 hidden rounded-xl border border-border bg-surface px-3.5 py-2.5 shadow-lg sm:flex sm:items-center sm:gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="size-4" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-navy">Pembayaran terverifikasi</p>
                <p className="text-[10px] text-muted-foreground">Struk digital diterbitkan</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-border bg-surface">
        <div className="container-app grid grid-cols-2 gap-4 py-6 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center sm:text-left">
              <p className="text-2xl font-extrabold tracking-tight text-navy">{stat.value}</p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-app py-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-surface p-4">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <item.icon className="size-[18px]" />
              </span>
              <p className="mt-3 text-sm font-semibold text-navy">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-app py-6">
        <SectionHeading
          eyebrow="Kategori"
          title="Temukan produk berdasarkan jenis usaha"
          description="Enam kategori utama untuk memudahkan pembeli menjelajah etalase UMKM."
          action={<TextLink to="/katalog">Lihat semua produk</TextLink>}
        />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {activeCategories.map((category) => {
            const count = publicProducts.filter((product) => product.categoryId === category.id).length;
            return (
              <Link
                key={category.id}
                to={`/katalog?kategori=${category.id}`}
                className="group rounded-xl border border-border bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Boxes className="size-[18px]" />
                </span>
                <p className="mt-3 text-sm font-semibold text-navy">{category.name}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{count} produk</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-app py-10">
        <SectionHeading
          eyebrow="Etalase pilihan"
          title="Produk terbaru dari UMKM terverifikasi"
          description="Semua toko telah melewati verifikasi admin. Stok ditampilkan berdasarkan ketersediaan nyata."
          action={<TextLink to="/katalog">Jelajahi katalog</TextLink>}
        />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {featured.map((product) => {
            const merchant = merchants.find((item) => item.id === product.merchantId);
            const category = categories.find((item) => item.id === product.categoryId);
            return (
              <ProductCard
                key={product.id}
                product={product}
                merchant={merchant}
                category={category}
                available={available.get(product.id) ?? 0}
                onAdd={() => add(product.id)}
              />
            );
          })}
        </div>
        {featured.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface py-12 text-center text-sm text-muted-foreground">
            Belum ada produk yang tampil. Daftarkan toko atau atur ulang data demo.
          </div>
        ) : null}
      </section>

      <section id="cara-kerja" className="border-y border-border bg-surface">
        <div className="container-app py-14">
          <SectionHeading
            eyebrow="Cara kerja"
            title="Empat langkah dari pendaftaran sampai laporan"
            description="Alur sederhana yang dirancang mengikuti proses bisnis UMKM sehari-hari."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="relative rounded-xl border border-border bg-canvas p-5">
                <span className="absolute right-4 top-4 text-3xl font-extrabold text-primary/10">
                  0{index + 1}
                </span>
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-white">
                  <step.icon className="size-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-navy">{step.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-app py-14">
        <div className="grid items-center gap-8 rounded-2xl border border-border bg-surface p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Untuk pemilik UMKM</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Satu dashboard untuk semua kebutuhan operasional toko.
            </h2>
            <ul className="mt-5 space-y-3">
              {[
                'Kelola produk, harga, dan stok minimum dengan peringatan otomatis.',
                'Buat kode promo persentase atau nominal dengan kuota dan masa berlaku.',
                'Verifikasi bukti transfer dan terbitkan struk digital otomatis.',
                'Pantau pesanan masuk, status pemrosesan, dan riwayat pelanggan.',
                'Unduh laporan penjualan dalam format CSV atau Excel.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <LinkButton to="/daftar">
                Daftarkan Toko <ArrowRight />
              </LinkButton>
              <LinkButton to="/auth/login" variant="outline">
                Coba Akun Demo
              </LinkButton>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-navy">Contoh laporan penjualan</p>
              <Badge tone="success">CSV / XLSX</Badge>
            </div>
            <div className="mt-4 space-y-2">
              {[
                { label: 'Senin', value: 68, total: 'Rp 860.000' },
                { label: 'Selasa', value: 44, total: 'Rp 540.000' },
                { label: 'Rabu', value: 82, total: 'Rp 1.120.000' },
                { label: 'Kamis', value: 56, total: 'Rp 720.000' },
                { label: 'Jumat', value: 94, total: 'Rp 1.480.000' },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3">
                  <span className="w-14 text-[11px] font-medium text-muted-foreground">{row.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${row.value}%` }} />
                  </div>
                  <span className="w-24 text-right text-[11px] font-semibold text-navy">{row.total}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg bg-primary-50 p-3 text-[11px] leading-relaxed text-primary">
              Laporan dihitung dari pesanan berstatus <strong>Selesai</strong>, sehingga angka pendapatan
              konsisten dengan pesanan yang benar-benar diterima pembeli.
            </div>
          </div>
        </div>
      </section>

      <PublicCtaBand />
      {dialog}
    </div>
  );
}
