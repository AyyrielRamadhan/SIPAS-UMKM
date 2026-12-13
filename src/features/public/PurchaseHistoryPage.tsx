import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CreditCard, History, PackageSearch, ReceiptText, Search, Truck, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { Reveal, Stagger, StaggerItem } from '@/components/shared/motion';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { formatCurrency, formatDateTime, normalizePhone } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

const features = [
  { title: 'Cari riwayat', text: 'Masukkan nomor WhatsApp yang sama dengan saat checkout untuk melihat semua pesanan.', icon: History },
  { title: 'Detail pesanan', text: 'Setiap pesanan menampilkan status, total, dan tautan ke struk digital jika sudah selesai.', icon: CreditCard },
  { title: 'Lacak pengiriman', text: 'Buka detail untuk melihat timeline pengiriman dan kontak toko lewat WhatsApp.', icon: Truck },
];

export function PurchaseHistoryPage() {
  useDocumentTitle('Riwayat Pembelian');
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const orders = useAppStore((state) => state.orders);
  const merchants = useAppStore((state) => state.merchants);
  const orderItems = useAppStore((state) => state.orderItems);

  const trimmed = query.trim();
  const phoneResults = trimmed.length >= 9
    ? orders
        .filter((order) => normalizePhone(order.customerWhatsapp) === normalizePhone(trimmed))
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    : [];

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    setHasSearched(true);
  };

  return (
    <div className="container-app py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Riwayat Pembelian"
          description="Masukkan nomor WhatsApp yang digunakan saat memesan untuk melihat seluruh riwayat transaksi Anda."
        />

        <Reveal delay={0.08}>
        <div className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <User className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="081234567890"
                className="h-12 pl-12 text-base"
                inputMode="tel"
                aria-label="Nomor WhatsApp"
              />
            </div>
            <Button type="submit" disabled={!trimmed || trimmed.length < 9} className="h-12 shrink-0 px-7 text-base">
              <Search className="size-5" />
              Cari Riwayat
            </Button>
          </form>

          <p className="mt-4 text-sm text-muted-foreground">
            Data riwayat membaca pesanan yang tersimpan di peramban ini.
          </p>
        </div>
        </Reveal>

        {hasSearched ? (
          <div className="mt-8">
            {phoneResults.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface">
                <EmptyState
                  icon={PackageSearch}
                  title="Riwayat tidak ditemukan"
                  description="Tidak ada pesanan dengan nomor WhatsApp tersebut pada data peramban ini."
                  action={<Link to="/katalog"><Button variant="outline">Belanja di Katalog</Button></Link>}
                />
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm text-muted-foreground">{phoneResults.length} pesanan ditemukan.</p>
                <Stagger className="space-y-3">
                  {phoneResults.map((order) => {
                    const merchant = merchants.find((item) => item.id === order.merchantId);
                    const items = orderItems.filter((item) => item.orderId === order.id);
                    const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
                    const firstItem = items[0];
                    return (
                      <StaggerItem key={order.id}>
                      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-mono text-sm font-bold text-navy">{order.invoice}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {merchant?.storeName} · {formatDateTime(order.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <OrderStatusBadge status={order.status} />
                            <PaymentStatusBadge status={order.paymentStatus} />
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                          <div className="min-w-0 text-sm text-muted-foreground">
                            <p className="truncate">
                              {firstItem
                                ? `${firstItem.name}${totalQty > 1 ? ` +${totalQty - firstItem.qty} item lainnya` : ''}`
                                : 'Rincian produk'}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5">
                              <Truck className="size-3.5" /> {order.customerName} · {order.customerWhatsapp}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <p className="text-base font-extrabold text-navy">{formatCurrency(order.total)}</p>
                            <Link to={`/pesanan/${order.invoice}`}>
                              <Button variant="outline" size="sm">
                                Detail
                                <ArrowRight className="size-4" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                        {order.status === 'PESANAN_SELESAI' ? (
                          <div className="mt-3">
                            <Link
                              to={`/struk/${order.invoice}`}
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                            >
                              <ReceiptText className="size-4" /> Lihat struk digital
                            </Link>
                          </div>
                        ) : null}
                      </div>
                      </StaggerItem>
                    );
                  })}
                </Stagger>
              </>
            )}
          </div>
        ) : (
          <Stagger className="mt-8 grid gap-4 sm:grid-cols-3">
            {features.map((item) => (
              <StaggerItem key={item.title} className="h-full">
                <div className="h-full rounded-2xl border border-border bg-surface p-6">
                  <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
                    <item.icon className="size-6" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </div>
  );
}
