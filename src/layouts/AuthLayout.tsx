import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, ChartNoAxesColumnIncreasing, ShieldCheck, Store } from 'lucide-react';
import { BrandLogo, DemoBadge } from '@/components/shared/brand';

const benefits = [
  { icon: Store, text: 'Profil toko dan katalog produk dalam satu halaman.' },
  { icon: BadgeCheck, text: 'Verifikasi pembayaran dan pelacakan pesanan terpusat.' },
  { icon: ChartNoAxesColumnIncreasing, text: 'Laporan penjualan harian dan bulanan siap diunduh.' },
  { icon: ShieldCheck, text: 'Hak akses terpisah untuk pemilik toko dan admin platform.' },
];

export function AuthLayout() {
  return (
    <div className="flex min-h-dvh bg-canvas">
      <aside className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex xl:w-[42%]">
        <div className="absolute -right-24 top-10 size-72 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 size-72 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative">
          <Link to="/" aria-label="Kembali ke beranda">
            <BrandLogo inverted />
          </Link>
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Platform UMKM</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight">
            Operasional toko lebih rapi.
            <br />
            Keputusan lebih cepat.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            SIPAS-UMKM membantu pemilik usaha mengelola produk, stok, promo, pesanan, dan laporan
            penjualan tanpa pencatatan manual.
          </p>
          <ul className="mt-7 space-y-3.5">
            {benefits.map((benefit) => (
              <li key={benefit.text} className="flex items-start gap-3 text-sm text-white/80">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <benefit.icon className="size-4 text-accent" />
                </span>
                <span className="leading-relaxed">{benefit.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between text-[11px] text-white/45">
          <span>© {new Date().getFullYear()} SIPAS-UMKM · Proyek Akademik</span>
          <DemoBadge className="border-white/20 bg-white/10 text-white" />
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between px-5 sm:px-8 lg:hidden">
          <Link to="/">
            <BrandLogo compact />
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-3.5" /> Beranda
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>

        <footer className="px-5 py-5 text-center text-[11px] leading-relaxed text-muted-foreground sm:px-8">
          Mode demonstrasi akademik. Jangan gunakan kata sandi atau data pribadi yang sebenarnya.
        </footer>
      </div>
    </div>
  );
}
