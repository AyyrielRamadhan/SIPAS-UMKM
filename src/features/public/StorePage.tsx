import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, Clock, MapPin, PackageX, Phone, ShieldCheck, Store, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/page';
import { ProductCard } from '@/components/shared/misc';
import { SafeImage } from '@/components/shared/media';
import { Reveal, RevealImage, Stagger, StaggerItem } from '@/components/shared/motion';
import { useAppStore } from '@/store';
import { availableStockMap } from '@/lib/stock';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import { useDocumentTitle } from '@/hooks';

export function StorePage() {
  const { slug } = useParams();
  const merchants = useAppStore((state) => state.merchants);
  const products = useAppStore((state) => state.products);
  const categories = useAppStore((state) => state.categories);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const { add, dialog } = useAddToCart();

  const merchant = merchants.find((item) => item.slug === slug);
  useDocumentTitle(merchant?.storeName ?? 'Toko');

  const available = useMemo(
    () => availableStockMap(products, orders, orderItems),
    [products, orders, orderItems],
  );

  if (!merchant || merchant.status !== 'verified') {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-surface">
          <EmptyState
            icon={PackageX}
            title="Toko tidak tersedia"
            description="Toko tidak ditemukan, belum terverifikasi, atau sedang dibekukan oleh admin."
            action={<Link to="/katalog"><Button variant="outline">Kembali ke katalog</Button></Link>}
          />
        </div>
      </div>
    );
  }

  const storeProducts = products.filter((product) => product.merchantId === merchant.id && product.isActive);

  return (
    <div>
      <div className="border-b border-border bg-surface">
        <div className="container-app py-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <RevealImage className="shrink-0 rounded-2xl">
              <SafeImage
                src={merchant.storePhoto}
                alt={merchant.storeName}
                className="h-28 w-full rounded-2xl sm:w-44"
              />
            </RevealImage>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="success"><BadgeCheck className="size-3" /> Terverifikasi</Badge>
                <Badge tone="muted">{merchant.legalityType}</Badge>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{merchant.storeName}</h1>
              <p className="mt-1 text-sm text-muted-foreground">Pemilik: {merchant.ownerName}</p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{merchant.description}</p>

              <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
                <p className="flex items-center gap-1.5"><MapPin className="size-3.5 text-primary" /> {merchant.city}, {merchant.province}</p>
                <p className="flex items-center gap-1.5"><Clock className="size-3.5 text-primary" /> {merchant.operatingHours}</p>
                <p className="flex items-center gap-1.5"><Phone className="size-3.5 text-primary" /> {merchant.phone}</p>
                <p className="flex items-center gap-1.5"><Wallet className="size-3.5 text-primary" /> {merchant.payment.bankName} · {merchant.payment.accountNumber}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Link to={`/katalog`}><Button variant="outline" size="sm" className="w-full"><Store /> Semua toko</Button></Link>
              <Link to={`/keluhan?merchant=${merchant.id}`}><Button variant="ghost" size="sm" className="w-full">Laporkan toko</Button></Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container-app py-8">
        <Reveal>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-navy">Etalase produk</h2>
            <p className="text-xs text-muted-foreground">{storeProducts.length} produk aktif</p>
          </div>
          <Badge tone="muted"><ShieldCheck className="size-3" /> Stok diperbarui otomatis</Badge>
        </div>
        </Reveal>

        {storeProducts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-border bg-surface">
            <EmptyState
              icon={PackageX}
              title="Belum ada produk"
              description="Toko ini belum menambahkan produk yang dapat dipesan."
            />
          </div>
        ) : (
          <Stagger className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {storeProducts.map((product) => (
              <StaggerItem key={product.id} className="h-full">
                <ProductCard
                  className="h-full"
                  product={product}
                  merchant={merchant}
                  category={categories.find((item) => item.id === product.categoryId)}
                  available={available.get(product.id) ?? 0}
                  onAdd={() => add(product.id)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
      {dialog}
    </div>
  );
}
