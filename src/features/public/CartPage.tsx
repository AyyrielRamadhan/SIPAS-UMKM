import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  ShoppingBag,
  Store,
  Tag,
  TicketPercent,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/page';
import { QtyStepper } from '@/components/shared/misc';
import { SafeImage } from '@/components/shared/media';
import { useAppStore } from '@/store';
import { availableStock } from '@/lib/stock';
import { calculateDiscount, countPromoUsage, findPromoByCode, getPromoStatus, validatePromo } from '@/lib/promo';
import { formatCurrency } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

export function CartPage() {
  useDocumentTitle('Keranjang Belanja');
  const navigate = useNavigate();
  const cart = useAppStore((state) => state.cart);
  const products = useAppStore((state) => state.products);
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const promos = useAppStore((state) => state.promos);
  const promoUsages = useAppStore((state) => state.promoUsages);
  const setCartQty = useAppStore((state) => state.setCartQty);
  const removeCartItem = useAppStore((state) => state.removeCartItem);
  const setCartPromo = useAppStore((state) => state.setCartPromo);
  const clearCart = useAppStore((state) => state.clearCart);
  const [promoInput, setPromoInput] = useState(cart.promoCode ?? '');

  const merchant = merchants.find((item) => item.id === cart.merchantId);

  const lines = cart.items
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((line): line is NonNullable<typeof line> => line !== null);

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const promo = merchant ? findPromoByCode(promos, merchant.id, cart.promoCode ?? '') : undefined;
  const validation = promo ? validatePromo({ promo, subtotal, usages: promoUsages }) : null;
  const discount = validation?.ok ? validation.discount : 0;
  const total = Math.max(0, subtotal - discount);

  const activePromos = useMemo(() => {
    if (!merchant) return [];
    return promos.filter(
      (item) => item.merchantId === merchant.id && getPromoStatus(item, promoUsages) === 'active',
    );
  }, [promos, merchant, promoUsages]);

  const applyPromo = (code: string) => {
    const result = setCartPromo(code);
    if (result.ok) {
      setPromoInput(code.trim().toUpperCase());
      toast.success(result.message ?? 'Kode promo diterapkan.');
    } else {
      toast.error(result.message ?? 'Kode promo tidak valid.');
    }
  };

  const handleQty = (productId: string, qty: number) => {
    const result = setCartQty(productId, qty);
    if (result.message) toast.info(result.message);
  };

  const hasStockIssue = lines.some((line) => {
    const available = availableStock(line.product, orders, orderItems);
    return line.qty > available;
  });

  if (lines.length === 0) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface">
          <EmptyState
            icon={ShoppingBag}
            title="Keranjang masih kosong"
            description="Jelajahi katalog dan tambahkan produk dari UMKM terverifikasi."
            action={
              <Link to="/katalog">
                <Button>
                  Mulai belanja <ArrowRight />
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Keranjang</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Keranjang Belanja</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {lines.length} jenis produk · {lines.reduce((sum, line) => sum + line.qty, 0)} unit
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { clearCart(); setPromoInput(''); toast.success('Keranjang dikosongkan.'); }}>
          <Trash2 /> Kosongkan
        </Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-3">
          {merchant ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface p-3.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <Store className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 text-sm font-semibold text-navy">
                  {merchant.storeName} <BadgeCheck className="size-3.5 text-primary" />
                </p>
                <p className="text-[11px] text-muted-foreground">{merchant.city}, {merchant.province}</p>
              </div>
              <Badge tone="success">Terverifikasi</Badge>
            </div>
          ) : null}

          {hasStockIssue ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              <p>Beberapa jumlah melebihi stok tersedia. Sesuaikan jumlah sebelum melanjutkan ke pembayaran.</p>
            </div>
          ) : null}

          {lines.map((line) => {
            const available = availableStock(line.product, orders, orderItems);
            return (
              <div key={line.productId} className="flex gap-3 rounded-xl border border-border bg-surface p-3">
                <Link to={`/produk/${line.product.id}`} className="shrink-0">
                  <SafeImage src={line.product.image} alt={line.product.name} className="size-20 rounded-lg sm:size-24" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={`/produk/${line.product.id}`} className="line-clamp-2 text-sm font-semibold text-navy hover:text-primary">
                        {line.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">{formatCurrency(line.product.price)} / unit</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartItem(line.productId)}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-red-50 hover:text-danger"
                      aria-label={`Hapus ${line.product.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                    <QtyStepper value={line.qty} onChange={(value) => handleQty(line.productId, value)} max={Math.max(1, available)} size="sm" />
                    <div className="text-right">
                      <p className="text-sm font-bold text-navy">{formatCurrency(line.product.price * line.qty)}</p>
                      <p className="text-[10px] text-muted-foreground">Tersedia {available}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <Link to="/katalog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <ArrowRight className="size-4 rotate-180" /> Lanjut belanja
          </Link>
        </div>

        <aside className="space-y-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold text-navy">Kode Promo</p>
            {cart.promoCode && validation?.ok ? (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <TicketPercent className="size-3.5" /> {cart.promoCode}
                </span>
                <button
                  type="button"
                  onClick={() => { setCartPromo(''); setPromoInput(''); toast.success('Kode promo dihapus.'); }}
                  className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
                  aria-label="Hapus kode promo"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : (
              <form
                className="mt-2 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  applyPromo(promoInput);
                }}
              >
                <Input value={promoInput} onChange={(event) => setPromoInput(event.target.value.toUpperCase())} placeholder="Contoh: HEMAT10" className="h-10 uppercase" aria-label="Kode promo" />
                <Button type="submit" variant="outline" className="h-10 shrink-0">Terapkan</Button>
              </form>
            )}
            {validation && !validation.ok ? (
              <p className="mt-1.5 text-[11px] font-medium text-danger">{validation.message}</p>
            ) : null}

            {activePromos.length > 0 ? (
              <div className="mt-3 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Promo toko</p>
                {activePromos.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => applyPromo(item.code)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-border px-2.5 py-2 text-left text-[11px] transition-colors hover:border-primary/40 hover:bg-primary-50/40"
                  >
                    <span className="flex items-center gap-1.5 font-semibold text-navy">
                      <Tag className="size-3 text-primary" /> {item.code}
                    </span>
                    <span className="text-muted-foreground">
                      {item.type === 'percentage' ? `${item.value}%` : formatCurrency(item.value)} · min {formatCurrency(item.minTransaction)}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold text-navy">Ringkasan Pesanan</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-medium text-navy">{formatCurrency(subtotal)}</dd></div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Diskon promo</dt>
                <dd className={discount > 0 ? 'font-semibold text-emerald-600' : 'text-muted-foreground'}>
                  {discount > 0 ? `− ${formatCurrency(discount)}` : '—'}
                </dd>
              </div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Ongkos kirim</dt><dd className="text-muted-foreground">Diatur toko</dd></div>
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <dt className="font-semibold text-navy">Total</dt>
                <dd className="font-extrabold text-navy">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <Button className="mt-4 w-full" disabled={hasStockIssue} onClick={() => navigate('/checkout')}>
              Lanjut ke Pembayaran <ArrowRight />
            </Button>
            <p className="mt-2 text-center text-[10px] leading-relaxed text-muted-foreground">
              Stok akan ditahan selama 24 jam setelah pesanan dibuat. Jika tidak dibayar, pesanan
              otomatis kedaluwarsa dan stok dilepas.
            </p>
          </div>

          {promo ? (
            <div className="rounded-xl border border-border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <p className="font-semibold text-navy">Catatan promo</p>
              <p className="mt-1">Pemakaian: {countPromoUsage(promo.id, promoUsages)} / {promo.quota} kuota.</p>
              {promo.type === 'percentage' ? <p>Potongan {promo.value}% dari subtotal.</p> : <p>Potongan {formatCurrency(calculateDiscount(subtotal, promo))}.</p>}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
