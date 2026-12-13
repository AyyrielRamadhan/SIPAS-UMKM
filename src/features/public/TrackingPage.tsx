import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, MapPin, PackageSearch, ReceiptText, Search, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/page';
import { Reveal, Stagger, StaggerItem } from '@/components/shared/motion';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { normalizePhone } from '@/lib/utils';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

export function TrackingPage() {
  useDocumentTitle('Lacak Pesanan');
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('invoice') ?? '');
  const [searchType, setSearchType] = useState<'invoice' | 'phone'>('invoice');
  const orders = useAppStore((state) => state.orders);
  const merchants = useAppStore((state) => state.merchants);
  const orderItems = useAppStore((state) => state.orderItems);

  const trimmed = query.trim();
  const invoiceResult = searchType === 'invoice'
    ? orders.find((order) => order.invoice.toUpperCase() === trimmed.toUpperCase())
    : undefined;
  const phoneResults = searchType === 'phone' && trimmed.length >= 9
    ? orders.filter((order) => normalizePhone(order.customerWhatsapp) === normalizePhone(trimmed))
    : [];

  const results = searchType === 'invoice' ? (invoiceResult ? [invoiceResult] : []) : phoneResults;
  const hasSearched = trimmed.length > 0;

  return (
    <div className="container-app py-10">
      <div className="mx-auto max-w-3xl">
        <Reveal>
        <div className="text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-50 text-primary">
            <Truck className="size-6" />
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Lacak Pesanan</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            Masukkan nomor invoice atau nomor WhatsApp yang digunakan saat memesan. Data pencarian hanya
            membaca pesanan yang tersimpan di peramban ini.
          </p>
        </div>
        </Reveal>

        <Reveal delay={0.08}>
        <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
          <div className="flex gap-2">
            {(['invoice', 'phone'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSearchType(type)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  searchType === type ? 'border-primary bg-primary-50 text-primary' : 'border-border text-muted-foreground hover:text-navy'
                }`}
              >
                {type === 'invoice' ? 'Nomor Invoice' : 'Nomor WhatsApp'}
              </button>
            ))}
          </div>

          <form
            className="mt-3 flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              if (!trimmed) return;
            }}
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchType === 'invoice' ? 'INV-260613-0001' : '081234567890'}
                className="pl-9 font-mono uppercase"
                aria-label="Kata kunci pelacakan"
              />
            </div>
            <Button type="submit" disabled={!trimmed}><Search /> Cari</Button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>Contoh cepat:</span>
            {orders.slice(0, 3).map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => { setSearchType('invoice'); setQuery(order.invoice); }}
                className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-navy hover:bg-primary-50 hover:text-primary"
              >
                {order.invoice}
              </button>
            ))}
          </div>
        </div>
        </Reveal>

        {hasSearched ? (
          <div className="mt-6">
            {results.length === 0 ? (
              <div className="rounded-xl border border-border bg-surface">
                <EmptyState
                  icon={PackageSearch}
                  title="Pesanan tidak ditemukan"
                  description={searchType === 'invoice'
                    ? 'Periksa kembali nomor invoice. Nomor invoice berformat INV-YYMMDD-NNNN.'
                    : 'Tidak ada pesanan dengan nomor WhatsApp tersebut pada data peramban ini.'}
                  action={<Link to="/katalog"><Button variant="outline">Kembali ke katalog</Button></Link>}
                />
              </div>
            ) : (
              <div>
                <p className="text-xs text-muted-foreground">{results.length} pesanan ditemukan.</p>
                <Stagger className="mt-3 space-y-3">
                {results.map((order) => {
                  const merchant = merchants.find((item) => item.id === order.merchantId);
                  const firstItem = orderItems.find((item) => item.orderId === order.id);
                  const count = orderItems.filter((item) => item.orderId === order.id).reduce((sum, item) => sum + item.qty, 0);
                  return (
                    <StaggerItem key={order.id}>
                    <div className="rounded-xl border border-border bg-surface p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-bold text-navy">{order.invoice}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {merchant?.storeName} · {formatDateTime(order.createdAt)}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <OrderStatusBadge status={order.status} />
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                        <div className="min-w-0 text-xs text-muted-foreground">
                          <p className="truncate">{firstItem ? `${firstItem.name}${count > 1 ? ` +${count - firstItem.qty} unit lainnya` : ''}` : 'Rincian produk'}</p>
                          <p className="mt-0.5 flex items-center gap-1"><MapPin className="size-3" /> {order.customerName} · {order.customerWhatsapp}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="text-sm font-bold text-navy">{formatCurrency(order.total)}</p>
                          <Link to={`/pesanan/${order.invoice}`}>
                            <Button size="sm" variant="outline">Detail <ArrowRight /></Button>
                          </Link>
                        </div>
                      </div>
                      {order.status === 'PESANAN_SELESAI' ? (
                        <Link to={`/struk/${order.invoice}`} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline">
                          <ReceiptText className="size-3" /> Lihat struk digital
                        </Link>
                      ) : null}
                    </div>
                    </StaggerItem>
                  );
                })}
                </Stagger>
              </div>
            )}
          </div>
        ) : (
          <Stagger className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { title: 'Invoice', text: 'Gunakan nomor INV-YYMMDD-NNNN yang tampil setelah checkout.' },
              { title: 'Pembayaran', text: 'Unggah bukti transfer sebelum batas 24 jam agar pesanan tidak kedaluwarsa.' },
              { title: 'Pengiriman', text: 'Toko menghubungi via WhatsApp untuk konfirmasi ongkir dan kurir.' },
            ].map((item) => (
              <StaggerItem key={item.title} className="h-full">
                <div className="h-full rounded-xl border border-border bg-surface p-4">
                  <Badge tone="muted">{item.title}</Badge>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </div>
  );
}
