import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Boxes,
  ChevronRight,
  Clock,
  MapPin,
  PackageX,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert } from '@/components/ui/alert';
import { EmptyState } from '@/components/shared/page';
import { ProductCard, QtyStepper } from '@/components/shared/misc';
import { SafeImage } from '@/components/shared/media';
import { Reveal, RevealImage, Stagger, StaggerItem } from '@/components/shared/motion';
import { useAppStore } from '@/store';
import { availableStock } from '@/lib/stock';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import { useDocumentTitle } from '@/hooks';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const products = useAppStore((state) => state.products);
  const merchants = useAppStore((state) => state.merchants);
  const categories = useAppStore((state) => state.categories);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const addToCart = useAppStore((state) => state.addToCart);
  const { add, dialog } = useAddToCart();
  const [qty, setQty] = useState(1);

  const product = products.find((item) => item.id === id);
  useDocumentTitle(product?.name ?? 'Produk');

  if (!product) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-surface">
          <EmptyState
            icon={PackageX}
            title="Produk tidak ditemukan"
            description="Produk mungkin sudah dihapus atau tautan tidak valid."
            action={<LinkButton to="/katalog">Kembali ke katalog</LinkButton>}
          />
        </div>
      </div>
    );
  }

  const merchant = merchants.find((item) => item.id === product.merchantId);
  const category = categories.find((item) => item.id === product.categoryId);
  const available = availableStock(product, orders, orderItems);
  const purchasable = product.isActive && merchant?.status === 'verified' && available > 0;
  const related = products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.isActive &&
        item.categoryId === product.categoryId &&
        merchants.find((entry) => entry.id === item.merchantId)?.status === 'verified',
    )
    .slice(0, 4);

  const buyNow = () => {
    const result = addToCart(product.id, qty);
    if (!result.ok) {
      add(product.id, qty);
      return;
    }
    navigate('/keranjang');
  };

  return (
    <div className="container-app py-6">
      <nav className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-primary">Beranda</Link>
        <ChevronRight className="size-3" />
        <Link to="/katalog" className="hover:text-primary">Katalog</Link>
        {category ? (
          <>
            <ChevronRight className="size-3" />
            <Link to={`/katalog?kategori=${category.id}`} className="hover:text-primary">{category.name}</Link>
          </>
        ) : null}
        <ChevronRight className="size-3" />
        <span className="truncate text-navy">{product.name}</span>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <RevealImage className="rounded-2xl border border-border bg-surface">
            <SafeImage src={product.image} alt={product.name} className="aspect-[4/3] w-full" />
          </RevealImage>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-2">
              <ShieldCheck className="size-3.5 text-primary" /> Toko terverifikasi
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-2">
              <Boxes className="size-3.5 text-primary" /> Stok nyata
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-2">
              <Clock className="size-3.5 text-primary" /> Reservasi 24 jam
            </div>
          </div>
        </div>

        <Reveal delay={0.08}>
          <div className="flex flex-wrap items-center gap-2">
            {category ? <Badge>{category.name}</Badge> : null}
            {available <= 0 ? <Badge tone="danger">Stok habis</Badge> : null}
            {!product.isActive ? <Badge tone="muted">Nonaktif</Badge> : null}
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-navy sm:text-3xl">{product.name}</h1>

          {merchant ? (
            <Link to={`/toko/${merchant.slug}`} className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
              <Store className="size-4" />
              {merchant.storeName}
              <BadgeCheck className="size-4 text-primary" />
            </Link>
          ) : null}

          <p className="mt-4 text-3xl font-extrabold tracking-tight text-navy">{formatCurrency(product.price)}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>Stok tersedia: <strong className={available <= 0 ? 'text-danger' : 'text-navy'}>{formatNumber(available)} unit</strong></span>
            <span>Batas minimum stok: {formatNumber(product.minStock)} unit</span>
          </div>

          {!purchasable ? (
            <Alert variant="warning" className="mt-4" title="Belum dapat dipesan">
              {!product.isActive
                ? 'Produk sedang dinonaktifkan oleh toko.'
                : merchant?.status !== 'verified'
                  ? 'Toko sedang tidak aktif atau belum terverifikasi.'
                  : 'Stok produk sedang habis. Silakan cek kembali nanti.'}
            </Alert>
          ) : null}

          <div className="mt-5 rounded-xl border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Jumlah</p>
                <QtyStepper value={qty} onChange={setQty} max={Math.max(1, available)} disabled={!purchasable} />
              </div>
              <div className="flex-1">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Subtotal</p>
                <p className="text-lg font-bold text-navy">{formatCurrency(product.price * qty)}</p>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Button onClick={() => add(product.id, qty)} disabled={!purchasable}>
                <ShoppingBag /> Tambah ke Keranjang
              </Button>
              <Button variant="outline" onClick={buyNow} disabled={!purchasable}>
                Beli Sekarang <ChevronRight />
              </Button>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-border bg-surface p-4 text-xs text-muted-foreground">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 size-4 shrink-0 text-primary" />
              <p><strong className="text-navy">Pengiriman diatur toko.</strong> Konfirmasi ongkir dan metode pengiriman melalui WhatsApp setelah pesanan dibuat.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <Wallet className="mt-0.5 size-4 shrink-0 text-primary" />
              <p><strong className="text-navy">Transfer atau QRIS.</strong> Unggah bukti pembayaran, lalu toko akan memverifikasi dalam 1×24 jam.</p>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <Tabs defaultValue="deskripsi">
            <TabsList>
              <TabsTrigger value="deskripsi">Deskripsi</TabsTrigger>
              <TabsTrigger value="toko">Informasi Toko</TabsTrigger>
            </TabsList>
            <TabsContent value="deskripsi">
              <div className="rounded-xl border border-border bg-surface p-5 text-sm leading-relaxed text-muted-foreground">
                <p className="whitespace-pre-line">{product.description}</p>
                <div className="mt-4 grid gap-2 border-t border-border pt-4 text-xs sm:grid-cols-2">
                  <p>Kategori: <strong className="text-navy">{category?.name ?? '-'}</strong></p>
                  <p>Kode produk: <strong className="text-navy">{product.id.toUpperCase()}</strong></p>
                  <p>Diperbarui: <strong className="text-navy">{new Date(product.updatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>
                  <p>Status: <strong className="text-navy">{product.isActive ? 'Dijual' : 'Tidak dijual'}</strong></p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="toko">
              {merchant ? (
                <div className="rounded-xl border border-border bg-surface p-5">
                  <div className="flex items-start gap-3">
                    <SafeImage src={merchant.storePhoto} alt={merchant.storeName} className="size-16 shrink-0 rounded-xl" />
                    <div className="min-w-0">
                      <p className="font-semibold text-navy">{merchant.storeName}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><BadgeCheck className="size-3.5 text-primary" /> {merchant.ownerName}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3.5" /> {merchant.city}, {merchant.province}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{merchant.description}</p>
                  <div className="mt-4 grid gap-2 border-t border-border pt-4 text-xs text-muted-foreground sm:grid-cols-2">
                    <p className="flex items-center gap-1.5"><Clock className="size-3.5" /> {merchant.operatingHours}</p>
                    <p className="flex items-center gap-1.5"><Phone className="size-3.5" /> {merchant.phone}</p>
                    <p className="flex items-center gap-1.5"><Wallet className="size-3.5" /> {merchant.payment.bankName} · {merchant.payment.accountNumber}</p>
                    <p className="flex items-center gap-1.5"><ShieldCheck className="size-3.5" /> Legalitas {merchant.legalityType}</p>
                  </div>
                  <LinkButton to={`/toko/${merchant.slug}`} variant="outline" size="sm" className="mt-4">
                    Kunjungi halaman toko
                  </LinkButton>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Informasi toko tidak tersedia.</p>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <aside>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold text-navy">Butuh bantuan?</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Jika ada kendala dengan produk atau pesanan, hubungi toko atau laporkan ke admin platform.</p>
            <LinkButton to="/keluhan" variant="soft" size="sm" className="mt-3 w-full">
              Laporkan Kendala
            </LinkButton>
            <LinkButton to="/lacak" variant="outline" size="sm" className="mt-2 w-full">
              Lacak Pesanan
            </LinkButton>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-10">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-navy">Produk serupa</h2>
              <p className="text-xs text-muted-foreground">Dari kategori yang sama.</p>
            </div>
            <Link to={`/katalog?kategori=${product.categoryId}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Lihat semua <ChevronRight className="size-3.5" />
            </Link>
          </div>
          <Stagger className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <StaggerItem key={item.id} className="h-full">
                <ProductCard
                  className="h-full"
                  product={item}
                  merchant={merchants.find((entry) => entry.id === item.merchantId)}
                  category={categories.find((entry) => entry.id === item.categoryId)}
                  available={availableStock(item, orders, orderItems)}
                  onAdd={() => add(item.id)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      ) : null}

      <Link to="/katalog" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="size-4" /> Kembali ke katalog
      </Link>
      {dialog}
    </div>
  );
}
