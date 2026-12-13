import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, CheckCircle2, MessageSquareWarning, Send, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { ImageUpload } from '@/components/shared/media';
import { CopyButton } from '@/components/shared/misc';
import { complaintSchema, type ComplaintValues } from '@/lib/validation';
import { useAppStore } from '@/store';
import { useDocumentTitle } from '@/hooks';

export function ComplaintPage() {
  useDocumentTitle('Laporkan Kendala');
  const [searchParams] = useSearchParams();
  const merchants = useAppStore((state) => state.merchants);
  const submitComplaint = useAppStore((state) => state.submitComplaint);
  const [ticket, setTicket] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const verified = merchants.filter((merchant) => merchant.status === 'verified');

  const form = useForm<ComplaintValues>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      reporterName: '',
      whatsapp: '',
      invoice: searchParams.get('invoice') ?? '',
      merchantId: searchParams.get('merchant') ?? '',
      priority: 'medium',
      description: '',
      evidence: '',
    },
  });

  const evidence = form.watch('evidence');

  const onSubmit = (values: ComplaintValues) => {
    setError(null);
    setSubmitting(true);
    const result = submitComplaint({
      reporterName: values.reporterName,
      whatsapp: values.whatsapp,
      description: values.description,
      invoice: values.invoice || undefined,
      merchantId: values.merchantId || undefined,
      priority: values.priority,
      evidence: values.evidence || undefined,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message ?? 'Keluhan gagal dikirim.');
      return;
    }
    setTicket(result.data?.ticketNo ?? 'TKT');
    toast.success(result.message ?? 'Keluhan berhasil dikirim.');
  };

  if (ticket) {
    return (
      <div className="container-app py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-6 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-7" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-navy">Keluhan berhasil dikirim</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Admin Platform akan meninjau laporan Anda. Simpan nomor tiket berikut untuk referensi.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3">
            <span className="font-mono text-lg font-bold tracking-wide text-navy">{ticket}</span>
            <CopyButton value={ticket} />
          </div>
          <div className="mt-5 flex justify-center gap-2">
            <Button variant="outline" onClick={() => { setTicket(null); form.reset(); }}>Kirim keluhan lain</Button>
            <Link to="/lacak"><Button>Lacak Pesanan</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <MessageSquareWarning className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-navy">Laporkan Kendala</h1>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Sampaikan masalah pesanan, produk, atau toko. Laporan diteruskan ke Admin Platform dan
              ditindaklanjuti sesuai tingkat prioritas.
            </p>
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 grid gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6" noValidate>
          {error ? <Alert variant="danger" title="Laporan gagal dikirim">{error}</Alert> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama Pelapor" htmlFor="reporterName" error={form.formState.errors.reporterName?.message} required>
              <Input id="reporterName" placeholder="Nama lengkap" {...form.register('reporterName')} />
            </Field>
            <Field label="Nomor WhatsApp" htmlFor="whatsapp" error={form.formState.errors.whatsapp?.message} required>
              <Input id="whatsapp" inputMode="tel" placeholder="081234567890" {...form.register('whatsapp')} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nomor Invoice (opsional)" htmlFor="invoice" error={form.formState.errors.invoice?.message} hint="Isi jika keluhan terkait pesanan tertentu.">
              <Input id="invoice" placeholder="INV-260613-0001" className="font-mono uppercase" {...form.register('invoice')} />
            </Field>
            <Field label="Toko Terkait (opsional)" htmlFor="merchantId" error={form.formState.errors.merchantId?.message}>
              <Select id="merchantId" {...form.register('merchantId')}>
                <option value="">Tidak terkait toko tertentu</option>
                {verified.map((merchant) => (
                  <option key={merchant.id} value={merchant.id}>{merchant.storeName}</option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Tingkat Prioritas" htmlFor="priority" error={form.formState.errors.priority?.message} required hint="Pilih tinggi bila menyangkut pembayaran atau barang tidak dikirim.">
            <Select id="priority" {...form.register('priority')}>
              <option value="low">Rendah — pertanyaan umum</option>
              <option value="medium">Sedang — perlu tindak lanjut</option>
              <option value="high">Tinggi — pembayaran/pengiriman bermasalah</option>
            </Select>
          </Field>

          <Field label="Uraian Keluhan" htmlFor="description" error={form.formState.errors.description?.message} required>
            <Textarea
              id="description"
              placeholder="Jelaskan kronologi, tanggal pesanan, dan kendala yang dialami secara rinci."
              className="min-h-32"
              {...form.register('description')}
            />
          </Field>

          <Field label="Bukti Pendukung (opsional)" hint="Tangkapan layar percakapan atau bukti pembayaran.">
            <ImageUpload
              value={evidence}
              onChange={(value) => form.setValue('evidence', value)}
              label="Unggah bukti"
              hint="JPG/PNG, maks. 2 MB"
              aspect="wide"
              maxKb={400}
            />
          </Field>

          <Alert variant="info">
            <span className="inline-flex items-start gap-1.5">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
              Jangan kirim data sensitif seperti PIN, OTP, atau nomor kartu. Aplikasi ini hanya demonstrasi akademik.
            </span>
          </Alert>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <AlertTriangle className="size-3.5 text-amber-500" /> Laporan palsu dapat memengaruhi akun toko.
            </p>
            <Button type="submit" loading={submitting}>
              <Send /> Kirim Keluhan
            </Button>
          </div>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { title: '1. Kirim laporan', text: 'Tiket otomatis dibuat dengan nomor unik.' },
            { title: '2. Ditinjau admin', text: 'Admin memverifikasi bukti dan menghubungi pihak terkait.' },
            { title: '3. Penyelesaian', text: 'Status tiket diperbarui hingga selesai atau ditolak.' },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs font-semibold text-navy">{item.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
