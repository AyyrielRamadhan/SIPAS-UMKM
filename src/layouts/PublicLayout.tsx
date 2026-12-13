import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LayoutGrid, Menu, ScanLine, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { BrandLogo, DemoBadge } from '@/components/shared/brand';
import { LinkButton } from '@/components/ui/link-button';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

const links = [
  { to: '/katalog', label: 'Katalog' },
  { to: '/lacak', label: 'Lacak Pesanan' },
  { to: '/cara-kerja', label: 'Cara Kerja' },
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const cart = useAppStore((state) => state.cart);
  const session = useAppStore((state) => state.session);
  const cartCount = cart.items.reduce((sum, item) => sum + item.qty, 0);
  const location = useLocation();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <div className="no-print bg-navy text-white">
        <div className="container-app flex items-center justify-center gap-2 py-1.5 text-center text-[11px] font-medium">
          <span className="hidden size-1.5 rounded-full bg-accent sm:block" />
          Mode demonstrasi akademik — pembayaran dan data pelanggan tidak diproses secara nyata.
          <DemoBadge className="hidden border-white/20 bg-white/10 text-white sm:inline-flex" />
        </div>
      </div>

      <header className="no-print sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
        <div className="container-app flex h-16 items-center gap-4">
          <Link to="/" aria-label="Beranda SIPAS-UMKM">
            <BrandLogo compact />
          </Link>

          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {links.map((link) =>
              link.to.startsWith('/#') ? (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-navy"
                >
                  {link.label}
                </Link>
              ) : (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive ? 'bg-primary-50 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-navy',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/keranjang"
              className="relative flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-navy"
              aria-label={`Keranjang belanja, ${cartCount} item`}
            >
              <ShoppingBag className="size-5" />
              {cartCount > 0 ? (
                <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-accent-foreground">
                  {cartCount}
                </span>
              ) : null}
            </Link>

            {session?.role === 'merchant' ? (
              <LinkButton to="/merchant" variant="outline" size="sm" className="hidden sm:inline-flex">
                <LayoutGrid /> Dashboard
              </LinkButton>
            ) : session?.role === 'admin' ? (
              <LinkButton to="/admin" variant="outline" size="sm" className="hidden sm:inline-flex">
                <ShieldCheck /> Admin
              </LinkButton>
            ) : (
              <Link
                to="/auth/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-muted sm:block"
              >
                Masuk
              </Link>
            )}

            <LinkButton to="/daftar" size="sm" className="hidden sm:inline-flex">
              Daftar Toko
            </LinkButton>

            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-lg text-navy hover:bg-muted md:hidden"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-border bg-surface md:hidden"
            >
              <div className="container-app space-y-1 py-3">
                {links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-navy hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to={`/auth/login`}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-navy hover:bg-muted"
                >
                  Masuk
                </Link>
                <LinkButton to="/daftar" className="mt-2 w-full">
                  Daftar Toko
                </LinkButton>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main className="flex-1" key={location.pathname}>
        <Outlet />
      </main>

      <footer className="no-print mt-16 border-t border-border bg-surface">
        <div className="container-app grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Platform pengelolaan pemasaran dan operasional UMKM: profil toko, katalog produk, stok,
              kode promo, pesanan, verifikasi pembayaran, hingga laporan penjualan dalam satu tempat.
            </p>
            <div className="mt-4">
              <DemoBadge />
            </div>
            <p className="mt-3 max-w-md text-[11px] leading-relaxed text-muted-foreground">
              Aplikasi ini merupakan demonstrasi akademik. Autentikasi dan data berjalan di peramban
              (localStorage), bukan sistem produksi. Jangan memasukkan data pribadi atau data keuangan nyata.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navy">Jelajahi</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/katalog" className="hover:text-primary">Katalog Produk</Link></li>
              <li><Link to="/riwayat" className="hover:text-primary">Riwayat Pembelian</Link></li>
              <li><Link to="/lacak" className="hover:text-primary">Lacak Pesanan</Link></li>
              <li><Link to="/keranjang" className="hover:text-primary">Keranjang Belanja</Link></li>
              <li><Link to="/keluhan" className="hover:text-primary">Laporkan Kendala</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navy">Untuk Pemilik UMKM</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/daftar" className="hover:text-primary">Daftarkan Toko</Link></li>
              <li><Link to="/auth/login" className="hover:text-primary">Masuk ke Dashboard</Link></li>
              <li><Link to="/katalog" className="hover:text-primary">Lihat Etalase Publik</Link></li>
              <li><Link to="/lacak" className="hover:text-primary">Cek Status Pesanan</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border">
          <div className="container-app flex flex-col items-center justify-between gap-2 py-5 text-[11px] text-muted-foreground sm:flex-row">
            <p>© {new Date().getFullYear()} SIPAS-UMKM. Proyek akademik Metodologi Pengembangan Perangkat Lunak.</p>
            <p className="flex items-center gap-1.5">
              <ScanLine className="size-3.5" />
              Kelompok 1 · Universitas Teknologi Digital Indonesia
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PublicCtaBand() {
  return (
    <div className="container-app">
      <div className="relative overflow-hidden rounded-2xl bg-navy px-6 py-10 text-white sm:px-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full bg-primary/30 blur-2xl" />
        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Siap memulai?</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Kelola usaha Anda lebih rapi, mulai hari ini.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
              Daftarkan toko, unggah produk, dan terima pesanan langsung dari katalog digital SIPAS-UMKM.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/daftar" variant="accent">
              Daftar Toko Gratis <ArrowRight />
            </LinkButton>
            <LinkButton to="/katalog" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
              Jelajahi Katalog
            </LinkButton>
          </div>
        </div>
      </div>
    </div>
  );
}
