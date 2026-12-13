import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowRight, LayoutGrid, Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from '@/components/shared/brand';
import { LinkButton } from '@/components/ui/link-button';
import { PageFade, Reveal } from '@/components/shared/motion';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

const links = [
  { to: '/katalog', label: 'Katalog' },
  { to: '/lacak', label: 'Lacak Pesanan' },
  { to: '/cara-kerja', label: 'Cara Kerja' },
];

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
    isActive ? 'bg-primary-50 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-navy',
  );
}

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const cart = useAppStore((state) => state.cart);
  const session = useAppStore((state) => state.session);
  const cartCount = cart.items.reduce((sum, item) => sum + item.qty, 0);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="no-print sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="container-app flex h-16 items-center gap-3">
          <Link to="/" className="shrink-0" aria-label="Beranda SIPAS-UMKM">
            <BrandLogo compact />
          </Link>

          <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={navClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Link
              to="/keranjang"
              className="relative flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-navy"
              aria-label={`Keranjang belanja, ${cartCount} item`}
            >
              <ShoppingBag className="size-5" />
              {cartCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-accent-foreground">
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
                className="hidden rounded-lg px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted sm:block"
              >
                Masuk
              </Link>
            )}

            <LinkButton to="/daftar" size="sm" className="hidden md:inline-flex">
              Daftar Toko
            </LinkButton>

            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-lg text-navy hover:bg-muted md:hidden"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-border bg-surface md:hidden">
            <nav className="container-app space-y-1 py-3" aria-label="Navigasi seluler">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} className={cn(navClass, 'block')}>
                  {link.label}
                </NavLink>
              ))}
              <div className="grid gap-2 border-t border-border pt-3">
                {session ? (
                  <LinkButton to={session.role === 'admin' ? '/admin' : '/merchant'} variant="outline">
                    Buka Dashboard
                  </LinkButton>
                ) : (
                  <LinkButton to="/auth/login" variant="outline">
                    Masuk
                  </LinkButton>
                )}
                <LinkButton to="/daftar">Daftar Toko</LinkButton>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1">
        <PageFade key={location.pathname}>
          <Outlet />
        </PageFade>
      </main>

      <footer className="no-print mt-16 border-t border-border bg-surface">
        <div className="container-app grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <BrandLogo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Platform pengelolaan pemasaran dan operasional UMKM: profil toko, katalog produk, stok,
              kode promo, pesanan, verifikasi pembayaran, dan laporan penjualan.
            </p>
            <div className="mt-5 flex items-end gap-1" aria-hidden="true">
              <span className="h-3 w-1.5 rounded-sm bg-primary" />
              <span className="h-5 w-1.5 rounded-sm bg-primary" />
              <span className="h-7 w-1.5 rounded-sm bg-accent" />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navy">Jelajahi</p>
            <ul className="mt-3 space-y-1">
              {[
                { to: '/katalog', label: 'Katalog Produk' },
                { to: '/riwayat', label: 'Riwayat Pembelian' },
                { to: '/lacak', label: 'Lacak Pesanan' },
                { to: '/keranjang', label: 'Keranjang Belanja' },
                { to: '/keluhan', label: 'Laporkan Kendala' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="block rounded-md py-2 text-sm text-muted-foreground hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navy">Untuk Pemilik UMKM</p>
            <ul className="mt-3 space-y-1">
              {[
                { to: '/daftar', label: 'Daftarkan Toko' },
                { to: '/auth/login', label: 'Masuk ke Dashboard' },
                { to: '/katalog', label: 'Lihat Etalase Publik' },
                { to: '/cara-kerja', label: 'Cara Kerja' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="block rounded-md py-2 text-sm text-muted-foreground hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border">
          <div className="container-app flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} SIPAS-UMKM. Seluruh hak cipta dilindungi.</p>
            <p>Data aplikasi tersimpan di peramban ini. Pembayaran diverifikasi manual oleh pemilik toko.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PublicCtaBand() {
  return (
    <div className="container-app">
      <Reveal>
      <div className="relative overflow-hidden rounded-2xl bg-navy px-6 py-10 text-white sm:px-10">
        <div className="pointer-events-none absolute right-6 top-6 hidden items-end gap-1.5 sm:flex" aria-hidden="true">
          <span className="h-6 w-2 rounded-sm bg-white/15" />
          <span className="h-10 w-2 rounded-sm bg-white/20" />
          <span className="h-14 w-2 rounded-sm bg-accent/70" />
        </div>
        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Siap memulai?</p>
            <h2 className="mt-2 max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
              Kelola usaha Anda lebih rapi, mulai hari ini.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
              Daftarkan toko, unggah produk, dan terima pesanan langsung dari katalog digital SIPAS-UMKM.
            </p>
            <p className="mt-4 text-xs text-white/55">
              Sudah punya akun?{' '}
              <Link to="/auth/login?role=merchant" className="font-semibold text-white underline-offset-4 hover:underline">
                Masuk sebagai Pemilik UMKM
              </Link>
              {' · '}
              <Link to="/auth/login?role=admin" className="font-semibold text-white underline-offset-4 hover:underline">
                Masuk sebagai Admin
              </Link>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/daftar" variant="accent">
              Daftar Toko <ArrowRight />
            </LinkButton>
            <LinkButton to="/katalog" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
              Jelajahi Katalog
            </LinkButton>
          </div>
        </div>
      </div>
      </Reveal>
    </div>
  );
}
