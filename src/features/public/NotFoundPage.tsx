import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Home, Search } from 'lucide-react';
import { LinkButton } from '@/components/ui/link-button';
import { BrandMark } from '@/components/shared/brand';
import { useDocumentTitle } from '@/hooks';

export function NotFoundPage() {
  useDocumentTitle('Halaman Tidak Ditemukan');
  return (
    <div className="container-app py-20">
      <div className="mx-auto max-w-lg text-center">
        <BrandMark className="mx-auto size-14" />
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-primary">Galat 404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          Halaman tidak ditemukan
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Tautan mungkin salah ketik, sudah dipindahkan, atau data yang Anda cari tidak tersedia pada
          demonstrasi ini. Gunakan navigasi berikut untuk kembali.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <LinkButton to="/"><Home /> Beranda</LinkButton>
          <LinkButton to="/katalog" variant="outline"><Compass /> Katalog Produk</LinkButton>
          <LinkButton to="/lacak" variant="outline"><Search /> Lacak Pesanan</LinkButton>
        </div>

        <div className="mt-8 rounded-xl border border-border bg-surface p-4 text-left text-xs text-muted-foreground">
          <p className="font-semibold text-navy">Halaman yang sering dibuka</p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            <li><Link to="/keranjang" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ArrowLeft className="size-3" /> Keranjang belanja</Link></li>
            <li><Link to="/cara-kerja" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ArrowLeft className="size-3" /> Cara kerja aplikasi</Link></li>
            <li><Link to="/keluhan" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ArrowLeft className="size-3" /> Laporkan kendala</Link></li>
            <li><Link to="/daftar" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><ArrowLeft className="size-3" /> Daftarkan toko</Link></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
