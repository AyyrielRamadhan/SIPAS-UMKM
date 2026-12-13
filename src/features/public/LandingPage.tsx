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
  Zap,
  Users,
  Award,
  Globe,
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
  { icon: ShieldCheck, title: 'Terverifikasi Admin', text: 'Toko lolos peninjauan legalitas dan data usaha.', gradient: 'from-emerald-500 to-teal-600' },
  { icon: PackageCheck, title: 'Stok Real-time', text: 'Stok ditahan 5 menit agar pesanan tidak bentrok.', gradient: 'from-blue-500 to-indigo-600' },
  { icon: CreditCard, title: 'Pembayaran Manual', text: 'Transfer bank atau QRIS dengan verifikasi toko.', gradient: 'from-amber-500 to-orange-600' },
  { icon: BarChart3, title: 'Laporan Otomatis', text: 'Rekap penjualan harian dan bulanan siap unduh.', gradient: 'from-violet-500 to-purple-600' },
];

const steps = [
  { icon: Store, title: 'Daftarkan toko', text: 'Lengkapi profil, legalitas, dan rekening penerima pembayaran.', color: 'bg-primary' },
  { icon: Boxes, title: 'Unggah produk', text: 'Kelola produk, stok minimum, serta kode promo toko.', color: 'bg-emerald-500' },
  { icon: ShoppingBag, title: 'Terima pesanan', text: 'Pembeli memesan dari katalog dan mengunggah bukti bayar.', color: 'bg-amber-500' },
  { icon: CheckCircle2, title: 'Verifikasi & kirim', text: 'Verifikasi pembayaran, proses pesanan, lalu selesaikan.', color: 'bg-violet-500' },
];

const benefits = [
  'Kelola produk, harga, dan stok minimum dengan peringatan otomatis.',
  'Buat kode promo persentase atau nominal dengan kuota dan masa berlaku.',
  'Verifikasi bukti transfer dan terbitkan struk digital otomatis.',
  'Pantau pesanan masuk, status pemrosesan, dan riwayat pelanggan.',
  'Unduh laporan penjualan dalam format CSV atau Excel.',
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
    { label: 'UMKM terverifikasi', value: formatNumber(verifiedMerchants.length), icon: Users },
    { label: 'Produk aktif', value: formatNumber(publicProducts.length), icon: Boxes },
    { label: 'Kategori usaha', value: formatNumber(activeCategories.length), icon: Award },
    { label: 'Pesanan tercatat', value: formatNumber(orders.length), icon: Globe },
  ];

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(`/katalog${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
  };

  const statVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.4, type: 'spring', stiffness: 100 } },
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-canvas to-surface">
        {/* Background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute -right-40 -top-40 size-[32rem] rounded-full bg-primary/8 blur-3xl"
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute -bottom-60 left-1/3 size-[28rem] rounded-full bg-accent/5 blur-3xl"
            animate={{ x: [0, -25, 0], y: [0, 15, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear', delay: 5 }}
          />
          <motion.div
            className="absolute top-1/2 right-1/4 size-[20rem] rounded-full bg-violet-500/5 blur-3xl"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Noise texture overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E")' }} />
        </div>

        <div className="container-app relative grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 py-16 sm:py-20 xl:py-28">
          {/* Left: Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Badge tone="accent" size="lg" className="gap-2 mb-6 inline-flex" whileHover={{ scale: 1.02 }}>
              <motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="inline-block"
              >
                <Sparkles className="size-4" />
              </motion.span>
              Platform pemasaran &amp; operasional UMKM
            </Badge>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[3.5rem] font-extrabold leading-[1.05] tracking-tighter text-navy max-w-2xl">
              Kelola usaha kecil Anda
              <br />
              <span className="text-gradient block">lebih rapi dan terukur.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
              SIPAS-UMKM menyatukan profil toko, katalog produk, stok, promo, pesanan, verifikasi
              pembayaran, dan laporan penjualan dalam satu dashboard yang mudah dipakai.
            </p>

            {/* Search + CTA */}
            <form onSubmit={submitSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari produk, misalnya kopi atau batik…"
                  className="h-14 pl-12 text-base"
                  aria-label="Cari produk"
                />
              </div>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="shrink-0 h-14 px-8 text-base font-semibold rounded-xl bg-primary text-white transition-all hover:shadow-[0_8px_24px_-8px_rgb(49_87_213/0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Cari Produk
                <ArrowRight className="ml-2 size-5 inline-block" />
              </motion.button>
            </form>

            {/* Popular tags */}
            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-semibold text-navy">Populer:</span>
              {['Kopi', 'Batik', 'Kerajinan', 'Kuliner'].map((tag, i) => (
                <motion.button
                  key={tag}
                  type="button"
                  onClick={() => navigate(`/katalog?q=${tag}`)}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 font-medium transition-all hover:border-primary/50 hover:text-primary hover:bg-primary-50"
                >
                  {tag}
                </motion.button>
              ))}
            </div>

            {/* Trust indicators */}
            <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-muted-foreground">
              {[
                { icon: BadgeCheck, text: 'Tanpa biaya pendaftaran' },
                { icon: ShieldCheck, text: 'Data tersimpan lokal' },
                { icon: TrendingUp, text: 'Laporan siap ekspor' },
                { icon: Zap, text: 'Akses instan' },
              ].map((item, i) => (
                <motion.span
                  key={item.text}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.06 }}
                  className="inline-flex items-center gap-2"
                >
                  <item.icon className="size-5 text-primary" />
                  <span className="font-medium text-navy">{item.text}</span>
                </motion.span>
              ))}
            </div>
          </motion.div>

          {/* Right: Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative"
          >
            {/* Floating notification badge */}
            <motion.div
              className="absolute -top-4 -right-4 hidden lg:flex"
              animate={{ y: [0, -8, 0], boxShadow: ['0 4px 16px -4px rgb(16 185 129/0.4)', '0 12px 32px -8px rgb(16 185 129/0.6)', '0 4px 16px -4px rgb(16 185 129/0.4)'] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 shadow-lg backdrop-blur-sm">
                <motion.span
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="flex size-7 items-center justify-center rounded-full bg-emerald-500 text-white"
                >
                  <CheckCircle2 className="size-4" />
                </motion.span>
                <div className="text-left">
                  <p className="text-xs font-bold text-emerald-700">Pembayaran terverifikasi</p>
                  <p className="text-[10px] text-emerald-600">Struk digital diterbitkan</p>
                </div>
              </div>
            </motion.div>

            <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-white/80 backdrop-blur-lg shadow-[0_32px_80px_-40px_rgb(20_33_61/0.35)] p-5 sm:p-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border/50 pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <motion.div
                    whileHover={{ rotate: 12, scale: 1.1 }}
                    className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-white shadow-lg"
                  >
                    <Store className="size-5" />
                  </motion.div>
                  <div>
                    <p className="text-sm font-bold text-navy">Ringkasan Toko</p>
                    <p className="text-[11px] text-muted-foreground">Dapur Berkah · Terverifikasi</p>
                  </div>
                </div>
                <Badge tone="success" className="text-xs">Aktif</Badge>
              </div>

              {/* Stats Grid */}
              <motion.div
                variants={containerVariants}
                className="grid grid-cols-2 gap-3 mb-5"
              >
                {[
                  { label: 'Penjualan bulan ini', value: 'Rp 4,8 jt', tone: 'bg-primary-50 text-primary', icon: TrendingUp },
                  { label: 'Pesanan selesai', value: '36', tone: 'bg-emerald-50 text-emerald-600', icon: PackageCheck },
                  { label: 'Menunggu verifikasi', value: '2', tone: 'bg-amber-50 text-amber-600', icon: CreditCard },
                  { label: 'Stok menipis', value: '1 produk', tone: 'bg-red-50 text-red-600', icon: BadgeCheck },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    variants={itemVariants}
                    className="group relative rounded-xl border border-border/50 p-4 transition-all hover:border-primary/30 hover:shadow-[0_12px_32px_-12px_rgb(49_87_213/0.25)] hover:-translate-y-1"
                    whileHover={{ y: -4, boxShadow: '0 20px 40px -20px rgb(20 33 61 / 0.3)' }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`inline-flex rounded-md px-2 py-1 text-[9px] font-bold uppercase tracking-wider ${item.tone}`}>
                        {item.label}
                      </span>
                    </div>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 80 }}
                      className="text-xl font-extrabold text-navy"
                    >
                      {item.value}
                    </motion.p>
                    <motion.div
                      className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <item.icon className="size-4 text-primary/50" />
                    </motion.div>
                  </motion.div>
                ))}
              </motion.div>

              {/* Sparkline Chart */}
              <div className="rounded-xl border border-border/50 p-4 mb-4">
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-semibold text-navy">Tren penjualan 7 hari</span>
                  <motion.span
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-emerald-600 font-bold"
                  >
                    +18,4%
                  </motion.span>
                </div>
                <div className="flex h-24 items-end gap-2">
                  {[38, 54, 44, 68, 58, 82, 92].map((height, index) => (
                    <motion.div
                      key={index}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: `${height}%`, opacity: 1 }}
                      transition={{ delay: 0.4 + index * 0.1, duration: 0.6, type: 'spring', stiffness: 100 }}
                      className="flex-1 rounded-t bg-gradient-to-t from-primary/20 via-primary/60 to-primary"
                      style={{ minHeight: '4px' }}
                    />
                  ))}
                </div>
              </div>

              {/* Promo badge */}
              <motion.div
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-primary-50 to-primary-100 border border-primary/20 p-3.5"
              >
                <motion.div
                  animate={{ rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="flex size-9 items-center justify-center rounded-lg bg-primary text-white"
                >
                  <TicketPercent className="size-5" />
                </motion.div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-navy">Kode <strong>HEMAT10</strong> aktif untuk pelanggan baru</p>
                  <p className="text-[11px] text-primary/80">Diskon 10% minimal belanja Rp 50.000</p>
                </div>
                <ChevronRight className="size-5 text-primary/60 shrink-0" />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-100px' }}
        className="border-b border-border bg-surface"
      >
        <div className="container-app grid grid-cols-2 gap-4 py-8 sm:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center sm:text-left group"
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 3 }}
                className="inline-flex size-12 items-center justify-center rounded-xl bg-primary-50 text-primary mb-3 group-hover:bg-primary group-hover:text-white transition-all"
              >
                <stat.icon className="size-6" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy"
              >
                {stat.value}
              </motion.p>
              <p className="mt-1 text-sm font-medium text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Trust Items */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-100px' }}
        className="bg-surface"
      >
        <div className="container-app py-12 sm:py-16">
          <SectionHeading
            eyebrow="Kenapa SIPAS-UMKM"
            title="Dibangun untuk kebutuhan UMKM modern"
            description="Fitur-fitur inti yang membantu toko Anda tumbuh tanpa kerumitan teknis."
          />
          <motion.div
            variants={containerVariants}
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {trustItems.map((item, i) => (
              <motion.div
                key={item.title}
                variants={itemVariants}
                whileHover={{ y: -8, boxShadow: '0 24px 48px -24px rgb(20 33 61 / 0.3)' }}
                className="group relative rounded-2xl border border-border/50 bg-white/60 backdrop-blur-sm p-5 sm:p-6 transition-all hover:border-transparent hover:shadow-[0_20px_40px_-20px_rgb(20_33_61/0.2)]"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 6 }}
                  className="relative flex size-12 items-center justify-center rounded-xl mb-4 overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${item.gradient})` }}
                >
                  <item.icon className="size-7 text-white" />
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
                <h3 className="text-base font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Categories */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-100px' }}
        className="bg-canvas"
      >
        <div className="container-app py-12 sm:py-16">
          <SectionHeading
            eyebrow="Kategori"
            title="Temukan produk berdasarkan jenis usaha"
            description="Enam kategori utama untuk memudahkan pembeli menjelajah etalase UMKM."
            action={<TextLink to="/katalog">Lihat semua produk</TextLink>}
          />
          <motion.div
            variants={containerVariants}
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
          >
            {activeCategories.map((category, i) => {
              const count = publicProducts.filter((product) => product.categoryId === category.id).length;
              return (
                <Link
                  key={category.id}
                  to={`/katalog?kategori=${category.id}`}
                  className="group relative rounded-2xl border border-border/50 bg-white/60 backdrop-blur-sm p-5 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_20px_40px_-20px_rgb(49_87_213/0.25)]"
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 4 }}
                    className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary mb-3 group-hover:bg-primary group-hover:text-white transition-all"
                  >
                    <Boxes className="size-6" />
                  </motion.div>
                  <h3 className="text-sm font-semibold text-navy">{category.name}</h3>
                  <p className="mt-1 text-[11px] text-muted-foreground">{count} produk</p>
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300"
                  />
                </Link>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* Featured Products */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-100px' }}
        className="bg-surface"
      >
        <div className="container-app py-12 sm:py-16">
          <SectionHeading
            eyebrow="Etalase pilihan"
            title="Produk terbaru dari UMKM terverifikasi"
            description="Semua toko telah melewati verifikasi admin. Stok ditampilkan berdasarkan ketersediaan nyata."
            action={<TextLink to="/katalog">Jelajahi katalog</TextLink>}
          />
          <motion.div
            variants={containerVariants}
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {featured.map((product, i) => {
              const merchant = merchants.find((item) => item.id === product.merchantId);
              const category = categories.find((item) => item.id === product.categoryId);
              return (
                <motion.div
                  key={product.id}
                  variants={itemVariants}
                  whileHover={{ y: -8, boxShadow: '0 32px 64px -32px rgb(20 33 61 / 0.3)' }}
                  className="group"
                >
                  <ProductCard
                    product={product}
                    merchant={merchant}
                    category={category}
                    available={available.get(product.id) ?? 0}
                    onAdd={() => add(product.id)}
                  />
                </motion.div>
              );
            })}
          </motion.div>
          {featured.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border-2 border-dashed border-border/50 bg-surface py-16 text-center"
            >
              <Boxes className="mx-auto size-12 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium text-navy">Belum ada produk yang tampil</p>
              <p className="mt-1 text-sm text-muted-foreground">Daftarkan toko atau atur ulang data demo untuk memulai.</p>
            </motion.div>
          ) : null}
        </div>
      </motion.section>

      {/* Steps */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-100px' }}
        id="cara-kerja"
        className="border-y border-border bg-canvas"
      >
        <div className="container-app py-14 sm:py-20">
          <SectionHeading
            eyebrow="Cara kerja"
            title="Empat langkah dari pendaftaran sampai laporan"
            description="Alur sederhana yang dirancang mengikuti proses bisnis UMKM sehari-hari."
          />
          <motion.div
            variants={containerVariants}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                variants={itemVariants}
                whileHover={{ y: -8, boxShadow: '0 24px 48px -24px rgb(20 33 61 / 0.25)' }}
                className="relative group rounded-2xl border border-border/50 bg-white/60 backdrop-blur-sm p-6 transition-all"
              >
                <motion.span
                  className="absolute right-6 top-6 text-4xl font-extrabold text-primary/5"
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  0{index + 1}
                </motion.span>
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 8 }}
                  className={`flex size-12 items-center justify-center rounded-xl ${step.color} text-white mb-5 shadow-lg`}
                >
                  <step.icon className="size-6" />
                </motion.div>
                <h3 className="text-base font-bold text-navy">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-500"
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-100px' }}
        className="bg-surface"
      >
        <div className="container-app py-14 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid items-center gap-10 rounded-2xl border border-border/50 bg-white/80 backdrop-blur-lg p-6 sm:p-10 lg:grid-cols-2 lg:gap-14"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Untuk pemilik UMKM</p>
              <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tighter text-navy leading-[1.1]">
                Satu dashboard untuk semua kebutuhan operasional toko.
              </h2>
              <ul className="mt-6 space-y-4">
                {benefits.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.08 }}
                    className="flex items-start gap-3 text-sm text-muted-foreground"
                  >
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: 12 }}
                      className="mt-0.5 shrink-0 flex size-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
                    >
                      <CheckCircle2 className="size-3" />
                    </motion.div>
                    <span className="leading-relaxed">{item}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 font-semibold rounded-xl bg-primary text-white transition-all hover:shadow-[0_12px_32px_-12px_rgb(49_87_213/0.5)]"
                  onClick={() => navigate('/daftar')}
                >
                  Daftarkan Toko
                  <ArrowRight className="ml-2 size-5 inline-block" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 font-semibold rounded-xl border-2 border-border bg-surface text-navy hover:border-primary/50 hover:text-primary hover:bg-primary-50 transition-all"
                  onClick={() => navigate('/auth/login')}
                >
                  Coba Akun Demo
                </motion.button>
              </div>
            </div>

            <div className="relative rounded-2xl border border-border/50 bg-gradient-to-br from-canvas to-surface p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-semibold text-navy">Contoh laporan penjualan</h3>
                <Badge tone="success" className="text-xs">CSV / XLSX</Badge>
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="space-y-3"
              >
                {[
                  { label: 'Senin', value: 68, total: 'Rp 860.000' },
                  { label: 'Selasa', value: 44, total: 'Rp 540.000' },
                  { label: 'Rabu', value: 82, total: 'Rp 1.120.000' },
                  { label: 'Kamis', value: 56, total: 'Rp 720.000' },
                  { label: 'Jumat', value: 94, total: 'Rp 1.480.000' },
                  { label: 'Sabtu', value: 76, total: 'Rp 1.050.000' },
                  { label: 'Minggu', value: 52, total: 'Rp 680.000' },
                ].map((row, i) => (
                  <motion.div
                    key={row.label}
                    initial={{ opacity: 0, width: 0 }}
                    whileInView={{ opacity: 1, width: '100%' }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.5 }}
                    className="flex items-center gap-4"
                  >
                    <span className="w-16 text-xs font-medium text-muted-foreground">{row.label}</span>
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${row.value}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 + i * 0.08, duration: 0.8, type: 'spring', stiffness: 80 }}
                        className="h-full rounded-full bg-gradient-to-r from-primary via-primary to-primary/70"
                      />
                    </div>
                    <span className="w-28 text-right text-xs font-semibold text-navy">{row.total}</span>
                  </motion.div>
                ))}
              </motion.div>
              <div className="mt-5 rounded-lg bg-primary-50 p-3 text-xs leading-relaxed text-primary">
                Laporan dihitung dari pesanan berstatus <strong>Selesai</strong>, sehingga angka pendapatan
                konsisten dengan pesanan yang benar-benar diterima pembeli.
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      <PublicCtaBand />
      {dialog}
    </div>
  );
}