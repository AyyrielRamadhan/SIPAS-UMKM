import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  PackageCheck,
  PackageX,
  ReceiptText,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
  Truck,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { ImageLightbox } from '@/components/shared/media';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared/status-badge';
import { OrderTimeline } from '@/components/shared/order-timeline';
import { useAppStore } from '@/store';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { countdownLabel } from '@/lib/order-view';
import type { Order } from '@/types';

export function MerchantOrderDialog({
  order,
  open,
  onOpenChange,
}: {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const merchants = useAppStore((state) => state.merchants);
  const orderItems = useAppStore((state) => state.orderItems);
  const payments = useAppStore((state) => state.payments);
  const approvePayment = useAppStore((state) => state.approvePayment);
  const rejectPayment = useAppStore((state) => state.rejectPayment);
  const advanceOrder = useAppStore((state) => state.advanceOrder);
  const cancelOrder = useAppStore((state) => state.cancelOrder);

  const [reason, setReason] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!order) return null;

  const merchant = merchants.find((item) => item.id === order.merchantId);
  const items = orderItems.filter((item) => item.orderId === order.id);
  const payment = payments
    .filter((item) => item.orderId === order.id)
    .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1))[0];

  const run = (fn: () => { ok: boolean; message?: string }) => {
    setBusy(true);
    const result = fn();
    setBusy(false);
    if (result.ok) toast.success(result.message ?? 'Berhasil.');
    else toast.error(result.message ?? 'Gagal memproses.');
    return result.ok;
  };

  const handleApprove = () => {
    const ok = run(() => approvePayment(order.id));
    if (ok) setShowReject(false);
  };

  const handleReject = () => {
    if (!reason.trim()) {
      toast.error('Alasan penolakan wajib diisi.');
      return;
    }
    const ok = run(() => rejectPayment(order.id, reason));
    if (ok) {
      setReason('');
      setShowReject(false);
    }
  };

  const handleCancel = () => {
    const ok = run(() => cancelOrder(order.id));
    if (ok) setCancelOpen(false);
  };

  const canCancel = order.status === 'MENUNGGU_PEMBAYARAN';
  const canVerify = order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus === 'MENUNGGU_VERIFIKASI';
  const waitingPayment = order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus !== 'MENUNGGU_VERIFIKASI';

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange} size="xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="font-mono">{order.invoice}</DialogTitle>
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Dibuat {formatDateTime(order.createdAt)} · {order.customerName}
          </p>
        </DialogHeader>

        <DialogBody className="space-y-4">
          {order.status === 'MENUNGGU_PEMBAYARAN' ? (
            <Alert variant={order.paymentStatus === 'MENUNGGU_VERIFIKASI' ? 'info' : order.paymentStatus === 'DITOLAK' ? 'danger' : 'warning'}>
              {order.paymentStatus === 'MENUNGGU_VERIFIKASI'
                ? 'Bukti pembayaran telah diunggah dan menunggu keputusan Anda.'
                : order.paymentStatus === 'DITOLAK'
                  ? `Bukti pembayaran ditolak: ${order.rejectionReason ?? '-'}`
                  : `Menunggu pembayaran pelanggan. Sisa waktu ${countdownLabel(order.expiresAt)}.`}
            </Alert>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Pembeli</p>
              <p className="mt-1 text-sm font-semibold text-navy">{order.customerName}</p>
              <p className="text-xs text-muted-foreground">{order.customerWhatsapp}</p>
              <p className="mt-1.5 flex items-start gap-1 text-xs leading-relaxed text-muted-foreground">
                <MapPin className="mt-0.5 size-3 shrink-0" /> {order.customerAddress}
              </p>
              <a
                href={`https://wa.me/${order.customerWhatsapp.replace(/^0/, '62')}?text=${encodeURIComponent(`Halo ${order.customerName}, terkait pesanan ${order.invoice} di ${merchant?.storeName ?? 'toko kami'}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-success hover:underline"
              >
                <MessageCircle className="size-3" /> Hubungi via WhatsApp
              </a>
            </div>

            <div className="rounded-xl border border-border p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Ringkasan</p>
              <dl className="mt-1.5 space-y-1 text-xs">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="text-navy">{formatCurrency(order.subtotal)}</dd></div>
                {order.discount > 0 ? (
                  <div className="flex justify-between"><dt className="text-muted-foreground">Diskon {order.promoCode ? `(${order.promoCode})` : ''}</dt><dd className="text-emerald-700">− {formatCurrency(order.discount)}</dd></div>
                ) : null}
                <div className="flex justify-between border-t border-border pt-1 text-sm"><dt className="font-semibold text-navy">Total</dt><dd className="font-bold text-navy">{formatCurrency(order.total)}</dd></div>
              </dl>
              {order.paidAt ? (
                <p className="mt-1.5 text-[11px] text-muted-foreground">Dibayar {formatDateTime(order.paidAt)}</p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-border">
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 p-3">
                  <img src={item.image} alt={item.name} width={44} height={44} className="size-11 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">{item.qty} × {formatCurrency(item.price)}</p>
                  </div>
                  <p className="text-sm font-semibold text-navy">{formatCurrency(item.lineTotal)}</p>
                </li>
              ))}
            </ul>
          </div>

          {payment ? (
            <div className="rounded-xl border border-border p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-navy">
                  <Banknote className="size-3.5 text-primary" /> Bukti Pembayaran ({payment.method === 'qris' ? 'QRIS' : 'Transfer'})
                </p>
                <button type="button" onClick={() => setLightbox(true)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline">
                  <ZoomIn className="size-3" /> Perbesar
                </button>
              </div>
              <button type="button" onClick={() => setLightbox(true)} className="mt-2 block w-full overflow-hidden rounded-lg border border-border">
                <img src={payment.proofImage} alt="Bukti pembayaran" width={640} height={480} className="max-h-72 w-full bg-muted/30 object-contain" />
              </button>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>Diunggah {formatDateTime(payment.uploadedAt)}</span>
                <PaymentStatusBadge status={payment.status} />
              </div>
              {payment.verifiedAt ? <p className="mt-1 text-[11px] text-emerald-700">Diverifikasi {formatDateTime(payment.verifiedAt)} oleh {payment.verifiedBy}</p> : null}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              <PackageX className="mx-auto size-5" /> Belum ada bukti pembayaran yang diunggah.
            </div>
          )}

          {showReject ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-xs font-semibold text-red-800">Alasan penolakan bukti pembayaran</p>
              <Textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Contoh: Nominal transfer tidak sesuai total tagihan."
                className="mt-2 min-h-20"
              />
              <div className="mt-2 flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowReject(false)}>Batal</Button>
                <Button size="sm" variant="destructive" onClick={handleReject} disabled={busy}>
                  <ThumbsDown /> Tolak Bukti
                </Button>
              </div>
            </div>
          ) : null}

          <div className="rounded-xl border border-border p-3.5">
            <p className="text-xs font-semibold text-navy">Riwayat Aktivitas</p>
            <div className="mt-3">
              <OrderTimeline events={order.events} />
            </div>
          </div>

          {order.status === 'PESANAN_DIBUAT' ? (
            <Alert variant="info">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="size-3.5" /> Pesanan sedang disiapkan. Tandai selesai setelah pembeli menerima barang.
              </span>
            </Alert>
          ) : null}
        </DialogBody>

        <DialogFooter>
          {canCancel && !canVerify && !showReject ? (
            <Button variant="outline" onClick={() => setCancelOpen(true)} disabled={busy}>
              <XCircle /> Batalkan Pesanan
            </Button>
          ) : null}
          {canVerify && !showReject ? (
            <>
              <Button variant="destructive" onClick={() => setShowReject(true)} disabled={busy}>
                <ThumbsDown /> Tolak
              </Button>
              <Button variant="success" onClick={handleApprove} loading={busy}>
                <ThumbsUp /> Verifikasi Pembayaran
              </Button>
            </>
          ) : null}
          {order.status === 'PEMBAYARAN_BERHASIL' ? (
            <Button onClick={() => run(() => advanceOrder(order.id, 'PESANAN_DIBUAT'))} loading={busy}>
              <PackageCheck /> Mulai Siapkan Pesanan
            </Button>
          ) : null}
          {order.status === 'PESANAN_DIBUAT' ? (
            <Button variant="success" onClick={() => run(() => advanceOrder(order.id, 'PESANAN_SELESAI'))} loading={busy}>
              <CheckCircle2 /> Tandai Selesai
            </Button>
          ) : null}
          {order.status === 'PESANAN_SELESAI' ? (
            <Link to={`/struk/${order.invoice}`}>
              <Button variant="outline"><ReceiptText /> Lihat Struk</Button>
            </Link>
          ) : null}
          {waitingPayment ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="size-3" /> Menunggu pembayaran
            </span>
          ) : null}
          {order.paymentStatus === 'MENUNGGU_VERIFIKASI' && !canVerify ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-700">
              <ShieldAlert className="size-3" /> Menunggu verifikasi
            </span>
          ) : null}
          <Link to={`/pesanan/${order.invoice}`} target="_blank" className="ml-auto">
            <Button variant="ghost"><ExternalLink /> Halaman Publik</Button>
          </Link>
        </DialogFooter>
      </Dialog>

      <ImageLightbox src={payment?.proofImage} alt={`Bukti pembayaran ${order.invoice}`} open={lightbox} onOpenChange={setLightbox} />
      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Batalkan pesanan?"
        description="Pesanan yang dibatalkan akan melepas stok dan kuota promo yang ditahan. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, batalkan"
        destructive
        onConfirm={handleCancel}
      />
    </>
  );
}
