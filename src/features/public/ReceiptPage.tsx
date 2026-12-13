import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, CheckCircle2, FileX2, Printer, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/page';
import { useAppStore } from '@/store';
import { normalizeInvoice } from '@/lib/invoice';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

export function ReceiptPage() {
  const { invoice } = useParams();
  const orders = useAppStore((state) => state.orders);
  const merchants = useAppStore((state) => state.merchants);
  const orderItems = useAppStore((state) => state.orderItems);
  const payments = useAppStore((state) => state.payments);
  const order = orders.find((item) => item.invoice.toUpperCase() === normalizeInvoice(invoice ?? ''));
  useDocumentTitle(order ? `Struk ${order.invoice}` : 'Struk Digital');

  const paid = order && ['PEMBAYARAN_BERHASIL', 'PESANAN_DIBUAT', 'PESANAN_SELESAI'].includes(order.status);

  if (!order || !paid) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-surface">
          <EmptyState
            icon={FileX2}
            title="Struk belum tersedia"
            description={order ? 'Struk digital diterbitkan setelah pembayaran diverifikasi oleh toko.' : 'Nomor invoice tidak ditemukan pada data demo ini.'}
            action={order ? <Link to={`/pesanan/${order.invoice}`}><Button>Lihat Pesanan</Button></Link> : <Link to="/lacak"><Button>Lacak Pesanan</Button></Link>}
          />
        </div>
      </div>
    );
  }

  const merchant = merchants.find((item) => item.id === order.merchantId);
  const items = orderItems.filter((item) => item.orderId === order.id);
  const payment = payments.find((item) => item.orderId === order.id && item.status === 'DISETUJUI');

  return (
    <div className="container-app py-8">
      <div className="no-print mx-auto mb-4 flex max-w-2xl flex-wrap items-center justify-between gap-2">
        <Link to={`/pesanan/${order.invoice}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" /> Kembali ke pesanan
        </Link>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => window.print()}><Printer /> Cetak / Simpan PDF</Button>
        </div>
      </div>

      <div className="print-area mx-auto max-w-2xl overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <div className="border-b border-border bg-navy px-6 py-5 text-white">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">Struk Digital</p>
              <p className="mt-1 text-lg font-extrabold">SIPAS-UMKM</p>
              <p className="text-[11px] text-white/60">Sistem Informasi Pemasaran & Operasional UMKM</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/60">Nomor Invoice</p>
              <p className="font-mono text-sm font-bold">{order.invoice}</p>
              <p className="mt-1 text-[11px] text-white/60">{formatDateTime(order.paidAt ?? order.createdAt)}</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Penjual</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-bold text-navy">
                {merchant?.storeName ?? 'Toko UMKM'} <BadgeCheck className="size-3.5 text-primary" />
              </p>
              <p className="text-[11px] text-muted-foreground">{merchant?.address}</p>
              <p className="text-[11px] text-muted-foreground">{merchant?.city}, {merchant?.province}</p>
              <p className="text-[11px] text-muted-foreground">WA: {merchant?.phone}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Pembeli</p>
              <p className="mt-1 text-sm font-bold text-navy">{order.customerName}</p>
              <p className="text-[11px] text-muted-foreground">{order.customerWhatsapp}</p>
              <p className="max-w-52 text-[11px] leading-relaxed text-muted-foreground">{order.customerAddress}</p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 className="size-3.5" /> Pembayaran terverifikasi
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              {payment?.method === 'qris' ? 'QRIS' : `Transfer ${merchant?.payment.bankName ?? 'Bank'}`}
            </span>
          </div>

          <table className="mt-5 w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="pb-2">Produk</th>
                <th className="pb-2 text-center">Qty</th>
                <th className="pb-2 text-right">Harga</th>
                <th className="pb-2 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-2 font-medium text-navy">{item.name}</td>
                  <td className="py-2.5 text-center text-muted-foreground">{item.qty}</td>
                  <td className="py-2.5 text-right text-muted-foreground">{formatCurrency(item.price)}</td>
                  <td className="py-2.5 text-right font-semibold text-navy">{formatCurrency(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="mt-4 ml-auto max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="text-navy">{formatCurrency(order.subtotal)}</dd></div>
            {order.discount > 0 ? (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Diskon {order.promoCode ? `(${order.promoCode})` : ''}</dt>
                <dd className="text-emerald-600">− {formatCurrency(order.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-border pt-2 text-base">
              <dt className="font-bold text-navy">Total Dibayar</dt>
              <dd className="font-extrabold text-navy">{formatCurrency(order.total)}</dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-dashed border-border pt-4 text-center">
            <p className="text-[11px] font-semibold text-navy">Terima kasih telah mendukung UMKM lokal.</p>
            <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
              Struk ini diterbitkan otomatis oleh SIPAS-UMKM. Dokumen merupakan bagian dari demonstrasi
              akademik dan bukan bukti transaksi keuangan nyata.
            </p>
            <p className="mt-2 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
              <ShieldCheck className="size-3 text-primary" /> Diverifikasi oleh {payment?.verifiedBy ?? merchant?.ownerName}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
