import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, BadgeCheck, ClipboardList, Info, LockKeyhole, ShoppingBag, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { SafeImage } from '@/components/shared/media';
import { StepProgress } from '@/components/shared/order-timeline';
import { useAppStore } from '@/store';
import { availableStock } from '@/lib/stock';
import { findPromoByCode, validatePromo } from '@/lib/promo';
import { checkoutSchema, type CheckoutValues } from '@/lib/validation';
import { formatCurrency } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

export function CheckoutPage() {
  useDocumentTitle('Pembayaran');
  const cart = useAppStore((state) => state.cart);
  const products = useAppStore((state) => state.products);
  const merchants = useAppStore((state) => state.merchants);
  const promos = useAppStore((state) => state.promos);
  const promoUsages = useAppStore((state) => state.promoUsages);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const checkout = useAppStore((state) => state.checkout);
  const [submitting, setSubmitting] = useState(false);
  const [createdInvoice, setCreatedInvoice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerWhatsapp: '',
      customerAddress: '',
      promoCode: cart.promoCode ?? '',
    },
  });

  const merchant = merchants.find((item) => item.id === cart.merchantId);
  const lines = cart.items
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((line): line is NonNullable<typeof line> => line !== null);

  if (createdInvoice) return <Navigate to={`/pesanan/${createdInvoice}`} replace />;
  if (lines.length === 0) return <Navigate to="/keranjang" replace />;

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const promo = merchant ? findPromoByCode(promos, merchant.id, cart.promoCode ?? '') : undefined;
  const validation = promo ? validatePromo({ promo, subtotal, usages: promoUsages }) : null;
  const discount = validation?.ok ? validation.discount : 0;
  const total = Math.max(0, subtotal - discount);

  const submit = async (values: CheckoutValues) => {
    setError(null);
    setSubmitting(true);
    const result = checkout({
      customerName: values.customerName,
      customerWhatsapp: values.customerWhatsapp,
      customerAddress: values.customerAddress,
      promoCode: cart.promoCode,
    });
    setSubmitting(false);
    if (!result.ok || !result.data) {
      setError(result.message ?? 'Pesanan gagal dibuat.');
      toast.error(result.message ?? 'Pesanan gagal dibuat.');
      return;
    }
    toast.success('Pesanan berhasil dibuat. Silakan selesaikan pembayaran.');
    setCreatedInvoice(result.data.invoice);
  };

  return (
    <div className="container-app py-8">
      <Link to="/keranjang" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-3.5" /> Kembali ke keranjang
      </Link>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Langkah terakhir</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Pembuatan Pesanan</h1>
          <p className="mt-1 text-sm text-muted-foreground">Isi data penerima. Invoice dan instruksi pembayaran diterbitkan setelah pesanan dibuat.</p>
        </div>
        <div className="w-full max-w-xs">
          <StepProgress step={1} />
        </div>
      </div>

      <form onSubmit={form.handleSubmit(submit)} className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]" noValidate>
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <ClipboardList className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Data Pemesan & Penerima</h2>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Nama Lengkap" htmlFor="customerName" error={form.formState.errors.customerName?.message} required>
                <Input id="customerName" placeholder="Nama penerima pesanan" {...form.register('customerName')} />
              </Field>
              <Field label="Nomor WhatsApp" htmlFor="customerWhatsapp" error={form.formState.errors.customerWhatsapp?.message} required hint="Digunakan toko untuk konfirmasi pengiriman.">
                <Input id="customerWhatsapp" inputMode="tel" placeholder="081234567890" {...form.register('customerWhatsapp')} />
              </Field>
              <Field label="Alamat Lengkap Pengiriman" htmlFor="customerAddress" error={form.formState.errors.customerAddress?.message} required>
                <Textarea id="customerAddress" placeholder="Jalan, nomor rumah, kelurahan, kecamatan, kota, kode pos" {...form.register('customerAddress')} />
              </Field>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-primary-50/70 p-3 text-[11px] leading-relaxed text-primary">
              <Truck className="mt-0.5 size-3.5 shrink-0" />
              Ongkos kirim tidak dihitung otomatis. Toko akan mengonfirmasi metode pengiriman dan biaya tambahan melalui WhatsApp.
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <LockKeyhole className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Metode Pembayaran</h2>
            </div>
            {merchant ? (
              <div className="mt-3 rounded-lg border border-border p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-navy">Transfer Bank {merchant.payment.bankName}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {merchant.payment.accountNumber} · a.n. {merchant.payment.accountHolder}
                    </p>
                  </div>
                  {merchant.payment.qrisImage ? <span className="rounded-full bg-primary-50 px-2 py-1 text-[10px] font-bold text-primary">QRIS tersedia</span> : null}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Nominal transfer harus sama dengan total tagihan. Setelah pesanan dibuat, unggah bukti
                  pembayaran pada halaman invoice. Verifikasi dilakukan oleh pemilik toko.
                </p>
              </div>
            ) : null}
            <Alert variant="warning" className="mt-3">
              <span className="inline-flex items-start gap-1.5">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                Transfer ke rekening toko dengan nominal sesuai total tagihan. Pemilik toko memverifikasi bukti pembayaran secara manual.
              </span>
            </Alert>
          </div>

          {error ? <Alert variant="danger" title="Pesanan gagal dibuat">{error}</Alert> : null}
        </div>

        <aside>
          <div className="sticky top-24 rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Ringkasan Pesanan</h2>
            </div>
            {merchant ? (
              <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
                <BadgeCheck className="size-3 text-primary" /> {merchant.storeName}
              </p>
            ) : null}

            <ul className="mt-3 space-y-2.5">
              {lines.map((line) => {
                const available = availableStock(line.product, orders, orderItems);
                return (
                  <li key={line.productId} className="flex gap-2.5">
                    <SafeImage src={line.product.image} alt={line.product.name} className="size-12 shrink-0 rounded-md" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-semibold text-navy">{line.product.name}</p>
                      <p className="text-[11px] text-muted-foreground">{line.qty} × {formatCurrency(line.product.price)}</p>
                      {line.qty > available ? <p className="text-[10px] font-semibold text-danger">Stok tersisa {available}</p> : null}
                    </div>
                    <p className="shrink-0 text-xs font-semibold text-navy">{formatCurrency(line.product.price * line.qty)}</p>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-medium text-navy">{formatCurrency(subtotal)}</dd></div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Diskon {promo ? `(${promo.code})` : ''}</dt>
                <dd className={discount > 0 ? 'font-semibold text-emerald-700' : 'text-muted-foreground'}>{discount > 0 ? `− ${formatCurrency(discount)}` : '-'}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <dt className="font-semibold text-navy">Total Tagihan</dt>
                <dd className="font-extrabold text-navy">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <Button type="submit" className="mt-4 w-full" loading={submitting}>
              Buat Pesanan
            </Button>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
              Data pesanan tersimpan di peramban ini dan diteruskan ke dashboard toko.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
