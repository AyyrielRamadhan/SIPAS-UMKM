import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  CreditCard,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  TicketPercent,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { LinkButton } from '@/components/ui/link-button';
import { Reveal, RevealText, Stagger, StaggerItem } from '@/components/shared/motion';
import { SafeImage } from '@/components/shared/media';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ProductCard } from '@/components/shared/misc';
import { SectionHeading, TextLink } from '@/components/shared/page';
import { PublicCtaBand } from '@/layouts/PublicLayout';
import { useAppStore } from '@/store';
import { availableStockMap } from '@/lib/stock';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import { useDocumentTitle } from '@/hooks';

const capabilities = [
  {
    icon: Store,
    title: 'Profil dan legalitas toko',
    text: 'Pemilik toko mengisi data usaha, legalitas, rekening, dan jam operasional. Admin meninjau sebelum toko tampil.',
  },
  {
    icon: Boxes,
    title: 'Katalog dan stok',
    text: 'Produk dikelola per kategori dengan stok tersedia yang dihitung dari pesanan yang masih menahan stok.',
  },
  {
    icon: ShoppingBag,
    title: 'Pesanan dan pembayaran',
    text: 'Pembeli memesan tanpa akun, mentransfer ke rekening toko, lalu mengunggah bukti untuk diverifikasi.',
  },
  {
    icon: BarChart3,
    title: 'Laporan penjualan',
    text: 'Rekap pesanan selesai dapat diunduh sebagai CSV atau Excel untuk pembukuan bulanan.',
  },
];

const steps = [
  { title: 'Daftarkan toko', text: 'Isi data usaha, legalitas, dan rekening penerima pembayaran.' },
  { title: 'Unggah produk', text: 'Tambahkan produk, harga, kategori, dan batas stok minimum.' },
  { title: 'Terima pesanan', text: 'Pembeli memesan dari katalog dan mengunggah bukti transfer.' },
  { title: 'Verifikasi dan selesaikan', text: 'Cocokkan pembayaran, proses pesanan, lalu tandai selesai.' },
];

const reportFields = [
  'Pendapatan dan jumlah transaksi',
  'Item terjual dan rata-rata per pesanan',
  'Grafik harian dan enam bulan terakhir',
  'Produk terlaris',
];

export function LandingPage() {
  useDocumentTitle('Kelola Usaha Lebih Mudah');
  const reduceMotion = useReducedMotion();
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

  const summary = [
    { label: 'Toko terverifikasi', value: verifiedMerchants.length, icon: Store },
    { label: 'Produk aktif', value: publicProducts.length, icon: Boxes },
    { label: 'Pesanan tercatat', value: orders.length, icon: ShoppingBag },
  ];

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(`/katalog${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="container-app grid gap-10 py-14 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <h1 className="max-w-2xl text-3xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-4xl lg:text-5xl">
              <RevealText text="Kelola toko Anda dari etalase sampai laporan." />
            </h1>
            <Reveal delay={0.15}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              SIPAS-UMKM menyatukan profil toko, katalog produk, stok, kode promo, pesanan,
              verifikasi pembayaran, dan laporan penjualan dalam satu dashboard.
            </p>

            <form onSubmit={submitSearch} className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari produk atau nama toko"
                  className="h-12 pl-11"
                  aria-label="Cari produk"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
              >
                Cari produk
                <ArrowRight className="size-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium text-navy">Kategori:</span>
              {activeCategories.slice(0, 4).map((category) => (
                <Link
                  key={category.id}
                  to={`/katalog?kategori=${category.id}`}
                  className="rounded-full border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-navy transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" /> Verifikasi toko oleh admin
              </span>
              <span className="inline-flex items-center gap-2">
                <PackageCheck className="size-4 text-primary" /> Stok dihitung dari pesanan aktif
              </span>
              <span className="inline-flex items-center gap-2">
                <CreditCard className="size-4 text-primary" /> Pembayaran diverifikasi manual
              </span>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Sudah punya akun?{' '}
              <Link to="/auth/login?role=merchant" className="font-semibold text-primary hover:underline">
                Masuk Pemilik UMKM
              </Link>
              {' · '}
              <Link to="/auth/login?role=admin" className="font-semibold text-primary hover:underline">
                Masuk Admin
              </Link>
            </p>
            </Reveal>
          </div>

          <Reveal y={24} delay={0.1}>
          <div className="rounded-2xl border border-border bg-canvas p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-navy">Ringkasan platform</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Data yang tampil diambil langsung dari aplikasi.</p>
              </div>
              <div className="flex items-end gap-1" aria-hidden="true">
                {[
                  { cls: 'h-3 bg-primary', d: 0 },
                  { cls: 'h-5 bg-primary', d: 0.12 },
                  { cls: 'h-7 bg-accent', d: 0.24 },
                ].map((bar, i) => (
                  <motion.span
                    key={i}
                    className={`w-1.5 origin-bottom rounded-sm ${bar.cls}`}
                    initial={reduceMotion ? undefined : { scaleY: 0 }}
                    animate={reduceMotion ? undefined : { scaleY: 1 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.3 + bar.d }}
                  />
                ))}
              </div>
            </div>

            {verifiedMerchants.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {summary.map((item) => (
                  <div key={item.label} className="rounded-xl border border-border bg-surface p-4">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                      <item.icon className="size-4" />
                    </span>
                    <p className="mt-3 text-2xl font-bold tracking-tight text-navy">{formatNumber(item.value)}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-4 rounded-xl border border-border bg-surface p-4">
              {verifiedMerchants.length === 0 ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Belum ada toko yang terdaftar. Daftarkan toko pertama untuk mulai mengisi katalog.
                  </p>
                  <LinkButton to="/daftar" size="sm" className="shrink-0">
                    Daftarkan toko
                  </LinkButton>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {publicProducts.length === 0
                      ? 'Toko sudah terdaftar. Produk akan muncul di etalase setelah diunggah dan toko diverifikasi.'
                      : 'Etalase publik menampilkan produk dari toko yang sudah diverifikasi admin.'}
                  </p>
                  <LinkButton to="/katalog" size="sm" variant="outline" className="shrink-0">
                    Lihat etalase
                  </LinkButton>
                </div>
              )}
            </div>

            {featured.length > 0 ? (
              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Baru di etalase</p>
                <ul className="mt-2 space-y-2">
                  {featured.slice(0, 3).map((product) => (
                    <li key={product.id}>
                      <Link to={`/produk/${product.id}`} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2.5 transition-colors hover:border-primary/40">
                        <SafeImage src={product.image} alt={product.name} className="size-10 shrink-0 rounded-lg" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy">{product.name}</span>
                        <span className="shrink-0 text-sm font-bold text-navy">{formatCurrency(product.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-canvas">
        <div className="container-app py-14 sm:py-16">
          <SectionHeading
            align="left"
            title="Yang bisa dikerjakan di SIPAS-UMKM"
            description="Empat bagian utama, dari pendaftaran toko sampai laporan yang siap diunduh."
          />
          <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
            <Reveal>
            <div className="h-full rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
                <Store className="size-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold tracking-tight text-navy">
                Satu profil toko untuk semua saluran penjualan
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                Data usaha, legalitas, rekening, dan jam operasional tersimpan di satu tempat.
                Setelah admin memverifikasi, profil toko dan produknya tampil di katalog publik
                dengan tautan kontak WhatsApp.
              </p>
              <Link to="/daftar" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                Mulai daftarkan toko <ArrowRight className="size-4" />
              </Link>
            </div>
            </Reveal>

            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2" delay={0.1}>
              {capabilities.slice(1).map((item) => (
                <StaggerItem key={item.title} className="h-full">
                  <div className="h-full rounded-xl border border-border bg-surface p-5">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-navy">
                      <item.icon className="size-4" />
                    </span>
                    <h3 className="mt-4 text-sm font-semibold text-navy">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="container-app py-14 sm:py-16">
          <SectionHeading
            align="left"
            title="Kategori usaha"
            description="Enam kategori disiapkan agar pembeli lebih mudah menemukan produk."
          />
          <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {activeCategories.map((category) => {
              const count = publicProducts.filter((product) => product.categoryId === category.id).length;
              return (
                <StaggerItem key={category.id} className="h-full">
                  <Link
                    to={`/katalog?kategori=${category.id}`}
                    className="group block h-full rounded-xl border border-border bg-canvas p-4 transition-colors hover:border-primary/40"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-surface text-primary">
                      <Boxes className="size-4" />
                    </span>
                    <h3 className="mt-3 text-sm font-semibold text-navy group-hover:text-primary">{category.name}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">{count} produk</p>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section className="bg-canvas">
        <div className="container-app py-14 sm:py-16">
          <SectionHeading
            align="left"
            title="Etalase terbaru"
            description="Produk dari toko yang sudah lolos verifikasi admin."
            action={<TextLink to="/katalog">Lihat semua produk</TextLink>}
          />
          {featured.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <Boxes className="size-6" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy">Belum ada produk di etalase</h3>
              <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                Daftarkan toko, unggah produk pertama, lalu tunggu verifikasi admin. Setelah itu
                produk akan muncul di halaman ini.
              </p>
              <LinkButton to="/daftar" className="mt-5">
                Daftarkan toko
              </LinkButton>
            </div>
          ) : (
            <Stagger className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featured.map((product) => (
                <StaggerItem key={product.id} className="h-full">
                  <ProductCard
                    className="h-full"
                    product={product}
                    merchant={merchants.find((item) => item.id === product.merchantId)}
                    category={categories.find((item) => item.id === product.categoryId)}
                    available={available.get(product.id) ?? 0}
                    onAdd={() => add(product.id)}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="container-app py-14 sm:py-16">
          <SectionHeading
            align="left"
            title="Alur kerja"
            description="Empat langkah yang mengikuti proses bisnis toko sehari-hari."
          />
          <div className="relative mt-8">
            <motion.div
              aria-hidden="true"
              className="absolute left-0 right-0 top-0 hidden h-0.5 origin-left rounded-full bg-primary/25 sm:block lg:top-5"
              initial={reduceMotion ? undefined : { scaleX: 0 }}
              whileInView={reduceMotion ? undefined : { scaleX: 1 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
            <Stagger className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <StaggerItem key={step.title} className="h-full">
                  <div className="h-full rounded-xl border border-border bg-canvas p-5">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                      <span className="flex size-6 items-center justify-center rounded-md bg-primary-50 text-[11px]">
                        {index + 1}
                      </span>
                      Langkah {index + 1}
                    </span>
                    <h3 className="mt-3 text-sm font-semibold text-navy">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <section className="bg-canvas">
        <div className="container-app py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
            <div>
              <SectionHeading
                align="left"
                title="Untuk pemilik UMKM"
                description="Semua yang dibutuhkan untuk mencatat penjualan tanpa spreadsheet terpisah."
              />
              <Stagger className="mt-6 space-y-3">
                {[
                  'Kelola produk, harga, dan stok minimum dengan peringatan otomatis.',
                  'Buat kode promo persentase atau nominal dengan kuota dan masa berlaku.',
                  'Verifikasi bukti transfer dan terbitkan struk digital.',
                  'Pantau pesanan masuk dan status pemrosesannya.',
                  'Unduh laporan penjualan dalam format CSV atau Excel.',
                ].map((item) => (
                  <StaggerItem key={item}>
                    <div className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                      {item}
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton to="/daftar">Daftarkan toko</LinkButton>
                <LinkButton to="/auth/login?role=merchant" variant="outline">Masuk ke dashboard</LinkButton>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Admin platform?{' '}
                <Link to="/auth/login?role=admin" className="font-semibold text-primary hover:underline">
                  Masuk sebagai Admin
                </Link>
              </p>
            </div>

            <Reveal delay={0.1}>
            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-navy">Isi laporan penjualan</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Laporan dihitung dari pesanan berstatus selesai. Angka baru muncul setelah ada
                    transaksi yang benar-benar diterima pembeli.
                  </p>
                </div>
                <Badge tone="muted" className="shrink-0">CSV / XLSX</Badge>
              </div>
              <Stagger className="mt-5 divide-y divide-border rounded-xl border border-border">
                {reportFields.map((field) => (
                  <StaggerItem key={field}>
                    <div className="flex items-center gap-3 px-4 py-3 text-sm text-navy">
                      <span className="flex size-7 items-center justify-center rounded-md bg-muted">
                        <BarChart3 className="size-3.5 text-primary" />
                      </span>
                      {field}
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-primary-50 px-3 py-2.5 text-xs leading-relaxed text-primary">
                <TicketPercent className="size-4 shrink-0" />
                Kode promo dan diskon ikut tercatat pada pesanan yang memakainya.
              </div>
            </div>
            </Reveal>
          </div>
        </div>
      </section>

      <PublicCtaBand />
      {dialog}
    </div>
  );
}
