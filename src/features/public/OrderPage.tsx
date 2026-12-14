import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  ImageIcon,
  Info,
  MessageCircle,
  PackageSearch,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Truck,
  Upload,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { ImageLightbox, ImageUpload } from '@/components/shared/media';
import { EmptyState } from '@/components/shared/page';
import { CopyButton } from '@/components/shared/misc';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared/status-badge';
import { OrderTimeline, StepProgress } from '@/components/shared/order-timeline';
import { useAppStore } from '@/store';
import { normalizeInvoice } from '@/lib/invoice';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useCountdown, useDocumentTitle } from '@/hooks';

export function OrderPage() {
  const { invoice } = useParams();
  const order = useAppStore((state) =>
    state.orders.find((item) => item.invoice.toUpperCase() === normalizeInvoice(invoice ?? '')),
  );
  useDocumentTitle(order ? `Pesanan ${order.invoice}` : 'Detail Pesanan');
  const merchants = useAppStore((state) => state.merchants);
  const orderItems = useAppStore((state) => state.orderItems);
  const payments = useAppStore((state) => state.payments);
  const uploadPaymentProof = useAppStore((state) => state.uploadPaymentProof);
  const expireOrders = useAppStore((state) => state.expireOrders);
  const [proof, setProof] = useState('');
  const [method, setMethod] = useState<'transfer' | 'qris'>('transfer');
  const [uploading, setUploading] = useState(false);
  const [qrisOpen, setQrisOpen] = useState(false);

  const countdown = useCountdown(order?.expiresAt ?? new Date().toISOString());

  const merchant = merchants.find((item) => item.id === order?.merchantId);
  const items = useMemo(
    () => orderItems.filter((item) => item.orderId === order?.id),
    [orderItems, order?.id],
  );
  const latestPayment = payments
    .filter((payment) => payment.orderId === order?.id)
    .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1))[0];

  if (!order) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-surface">
          <EmptyState
            icon={PackageSearch}
            title="Invoice tidak ditemukan"
            description="Periksa kembali nomor invoice pada tautan atau lakukan pelacakan pesanan."
            action={
              <div className="flex gap-2">
                <Link to="/lacak"><Button variant="outline">Lacak Pesanan</Button></Link>
                <Link to="/katalog"><Button>Ke Katalog</Button></Link>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  const canUpload =
    order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus !== 'MENUNGGU_VERIFIKASI';
  const waitingVerification = order.paymentStatus === 'MENUNGGU_VERIFIKASI';
  const isPaid = order.status === 'PEMBAYARAN_BERHASIL' || order.status === 'PESANAN_DIBUAT' || order.status === 'PESANAN_SELESAI';
  const expired = order.status === 'KEDALUWARSA' || (order.status === 'MENUNGGU_PEMBAYARAN' && countdown.expired);
  const step = order.status === 'PESANAN_SELESAI'
    ? 4
    : order.status === 'PESANAN_DIBUAT'
      ? 3
      : isPaid
        ? 2
        : 1;

  const submitProof = () => {
    if (!proof) {
      toast.error('Unggah bukti pembayaran terlebih dahulu.');
      return;
    }
    setUploading(true);
    const result = uploadPaymentProof(order.invoice, proof, method);
    setUploading(false);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal mengunggah bukti pembayaran.');
      return;
    }
    setProof('');
    toast.success(result.message ?? 'Bukti pembayaran terkirim.');
  };

  return (
    <div className="container-app py-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <Link to="/katalog" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" /> Kembali ke katalog
        </Link>
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5 text-primary" /> Pembayaran diverifikasi manual
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Invoice</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-navy">{order.invoice}</h1>
              <CopyButton value={order.invoice} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Dibuat {formatDateTime(order.createdAt)} · {order.customerName}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="mt-5 max-w-2xl">
          <StepProgress step={step} />
        </div>

        {order.status === 'MENUNGGU_PEMBAYARAN' && !countdown.expired ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900">
            <Clock className="size-4" />
            <p className="text-xs font-medium">
              Selesaikan pembayaran sebelum <strong>{formatDateTime(order.expiresAt)}</strong>. Sisa waktu:
            </p>
            <span className="rounded-md bg-white px-2 py-1 font-mono text-sm font-bold tracking-wider text-amber-900">
              {countdown.label}
            </span>
          </div>
        ) : null}

        {expired ? (
          <Alert variant="danger" className="mt-4" title="Pesanan kedaluwarsa">
            Batas pembayaran 24 jam telah lewat. Stok dan kuota promo telah dilepas. Silakan buat pesanan baru.
            <div className="mt-2">
              <Button size="sm" variant="outline" onClick={() => { const count = expireOrders(); toast.info(count > 0 ? `${count} pesanan diperbarui.` : 'Status pesanan sudah mutakhir.'); }}>
                Segarkan status
              </Button>
            </div>
          </Alert>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {order.status === 'MENUNGGU_PEMBAYARAN' && !expired ? (
            <div className="rounded-xl border border-border bg-surface p-5">
              <div className="flex items-center gap-2">
                <Banknote className="size-4 text-primary" />
                <h2 className="text-sm font-semibold text-navy">Instruksi Pembayaran</h2>
              </div>

              {merchant ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-canvas p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Transfer Bank</p>
                    <p className="mt-1.5 text-lg font-bold text-navy">{merchant.payment.bankName}</p>
                    <div className="mt-1 flex items-center gap-1">
                      <p className="font-mono text-sm text-navy">{merchant.payment.accountNumber}</p>
                      <CopyButton value={merchant.payment.accountNumber.replace(/\s/g, '')} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">a.n. {merchant.payment.accountHolder}</p>
                    <div className="mt-3 rounded-lg bg-primary-50 px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">Nominal transfer</p>
                      <div className="flex items-center gap-1">
                        <p className="text-base font-extrabold text-primary">{formatCurrency(order.total)}</p>
                        <CopyButton value={String(order.total)} />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-canvas p-4">
                    <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      <QrCode className="size-3.5" /> QRIS {merchant.payment.qrisImage ? 'Toko' : ''}
                    </p>
                    {merchant.payment.qrisImage ? (
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQrisOpen(true)}
                          className="group relative shrink-0 cursor-zoom-in overflow-hidden rounded-lg border border-border bg-white"
                          aria-label="Perbesar gambar QRIS"
                          title="Klik untuk memperbesar"
                        >
                          <img src={merchant.payment.qrisImage} alt="Kode QRIS toko" width={96} height={96} className="size-24 p-1" />
                          <span className="absolute inset-0 flex items-center justify-center bg-navy/50 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                            <ZoomIn className="size-5 text-white" />
                          </span>
                        </button>
                        <p className="text-[11px] leading-relaxed text-muted-foreground">
                          Pindai kode QRIS untuk membayar. Nominal tetap <strong className="text-navy">{formatCurrency(order.total)}</strong>.
                          Klik gambar untuk memperbesar.
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        Toko ini belum mengunggah gambar QRIS. Gunakan transfer bank.
                      </p>
                    )}
                  </div>
                </div>
              ) : null}

              <div className="mt-4">
                <div className="flex items-center gap-2">
                  <Upload className="size-4 text-primary" />
                  <p className="text-sm font-semibold text-navy">
                    {order.paymentStatus === 'DITOLAK' ? 'Unggah Ulang Bukti Pembayaran' : 'Unggah Bukti Pembayaran'}
                  </p>
                </div>

                {order.paymentStatus === 'DITOLAK' && order.rejectionReason ? (
                  <Alert variant="danger" className="mt-3" title="Bukti sebelumnya ditolak">
                    {order.rejectionReason}
                  </Alert>
                ) : null}

                {waitingVerification ? (
                  <Alert variant="info" className="mt-3" title="Menunggu verifikasi toko">
                    Bukti pembayaran sedang diperiksa. Anda akan melihat pembaruan status pada halaman ini.
                  </Alert>
                ) : (
                  <>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(['transfer', 'qris'] as const).map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setMethod(value)}
                          className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                            method === value ? 'border-primary bg-primary-50 text-primary' : 'border-border text-muted-foreground hover:text-navy'
                          }`}
                        >
                          {value === 'transfer' ? 'Transfer Bank' : 'QRIS'}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-[200px_1fr] sm:items-start">
                      <ImageUpload
                        value={proof}
                        onChange={setProof}
                        label="Unggah bukti"
                        hint="JPG/PNG, maks. 2 MB"
                        aspect="square"
                        maxKb={400}
                      />
                      <div className="text-xs leading-relaxed text-muted-foreground">
                        <p>Pastikan bukti menampilkan:</p>
                        <ul className="mt-1.5 list-inside list-disc space-y-0.5">
                          <li>Nominal sesuai total tagihan</li>
                          <li>Tanggal dan jam transaksi</li>
                          <li>Nama pengirim / nomor referensi</li>
                        </ul>
                        <Button onClick={submitProof} loading={uploading} disabled={!proof} className="mt-3">
                          <Upload /> Kirim Bukti
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : null}

          {isPaid ? (
            <Alert variant="success" title="Pembayaran terverifikasi">
              Pembayaran Anda sudah diverifikasi. Struk digital dapat diunduh atau dicetak.
              <div className="mt-2 flex flex-wrap gap-2">
                <Link to={`/struk/${order.invoice}`}>
                  <Button size="sm" variant="success"><ReceiptText /> Lihat Struk</Button>
                </Link>
              </div>
            </Alert>
          ) : null}

          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Rincian Pesanan</h2>
            </div>
            <ul className="mt-3 divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <img src={item.image} alt={item.name} width={48} height={48} className="size-12 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.qty} × {formatCurrency(item.price)}</p>
                  </div>
                  <p className="text-sm font-semibold text-navy">{formatCurrency(item.lineTotal)}</p>
                </li>
              ))}
            </ul>

            <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="text-navy">{formatCurrency(order.subtotal)}</dd></div>
              {order.discount > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Diskon {order.promoCode ? `(${order.promoCode})` : ''}</dt>
                  <dd className="text-emerald-700">− {formatCurrency(order.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <dt className="font-semibold text-navy">Total</dt>
                <dd className="font-extrabold text-navy">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-navy">Riwayat Pesanan</h2>
            <div className="mt-3">
              <OrderTimeline events={order.events} />
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <h2 className="text-sm font-semibold text-navy">Data Pengiriman</h2>
            <dl className="mt-3 space-y-2 text-xs">
              <div><dt className="text-muted-foreground">Nama</dt><dd className="font-semibold text-navy">{order.customerName}</dd></div>
              <div><dt className="text-muted-foreground">WhatsApp</dt><dd className="font-semibold text-navy">{order.customerWhatsapp}</dd></div>
              <div><dt className="text-muted-foreground">Alamat</dt><dd className="leading-relaxed text-navy">{order.customerAddress}</dd></div>
            </dl>
            {merchant ? (
              <a
                href={`https://wa.me/${merchant.phone.replace(/^0/, '62')}?text=${encodeURIComponent(`Halo ${merchant.storeName}, saya ingin menanyakan pesanan ${order.invoice}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-navy hover:bg-muted"
              >
                <MessageCircle className="size-3.5 text-success" /> Chat Toko via WhatsApp
              </a>
            ) : null}
          </div>

          {merchant ? (
            <div className="rounded-xl border border-border bg-surface p-4">
              <h2 className="text-sm font-semibold text-navy">Informasi Toko</h2>
              <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-navy">
                {merchant.storeName} <BadgeCheck className="size-3.5 text-primary" />
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{merchant.address}, {merchant.city}</p>
              {merchant.status === 'verified' ? <Badge tone="success" className="mt-2">Terverifikasi</Badge> : null}
            </div>
          ) : null}

          {latestPayment ? (
            <div className="rounded-xl border border-border bg-surface p-4">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-navy"><ImageIcon className="size-4 text-primary" /> Bukti Terakhir</h2>
              <img src={latestPayment.proofImage} alt="Bukti pembayaran terakhir" width={640} height={480} className="mt-2 w-full rounded-lg border border-border object-contain" />
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{formatDateTime(latestPayment.uploadedAt)}</span>
                <PaymentStatusBadge status={latestPayment.status} />
              </div>
            </div>
          ) : null}

          <div className="rounded-xl border border-border bg-surface p-4">
            <h2 className="text-sm font-semibold text-navy">Butuh Bantuan?</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Jika pesanan tidak sesuai, laporkan dengan menyertakan nomor invoice.
            </p>
            <Link to={`/keluhan?invoice=${order.invoice}`}>
              <Button variant="outline" size="sm" className="mt-3 w-full"><AlertTriangle /> Laporkan Kendala</Button>
            </Link>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
            <p className="flex items-center gap-1.5 font-semibold text-navy"><Truck className="size-3.5 text-primary" /> Pengiriman</p>
            <p className="mt-1">Ongkir dan kurir dikonfirmasi toko via WhatsApp. Simpan invoice ini untuk pelacakan.</p>
          </div>

          {order.paymentStatus === 'DITOLAK' ? (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] text-red-800">
              <XCircle className="mt-0.5 size-3.5 shrink-0" />
              <p>Bukti pembayaran ditolak. {order.rejectionReason}</p>
            </div>
          ) : null}
          {order.paymentStatus === 'DISETUJUI' ? (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[11px] text-emerald-800">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
              <p>Pembayaran disetujui. Pesanan diproses oleh toko.</p>
            </div>
          ) : null}
          <div className="flex items-start gap-2 rounded-xl border border-border bg-surface p-3 text-[11px] leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <p>Pesanan disimpan di peramban ini. Membuka di perangkat lain tidak akan menampilkan data yang sama.</p>
          </div>
        </aside>
      </div>

      <ImageLightbox
        src={merchant?.payment.qrisImage}
        alt="Kode QRIS toko"
        open={qrisOpen}
        onOpenChange={setQrisOpen}
      />
    </div>
  );
}
