import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  MapPin,
  Store,
  ThumbsDown,
  ThumbsUp,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea } from '@/components/ui/input';
import { Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert } from '@/components/ui/alert';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { ImageLightbox, SafeImage } from '@/components/shared/media';
import { MerchantStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { formatDateTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { MerchantProfile } from '@/types';

export function AdminVerificationsPage() {
  useDocumentTitle('Verifikasi UMKM');
  const merchants = useAppStore((state) => state.merchants);
  const verifications = useAppStore((state) => state.verifications);
  const products = useAppStore((state) => state.products);
  const reviewMerchant = useAppStore((state) => state.reviewMerchant);

  const [selected, setSelected] = useState<MerchantProfile | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [note, setNote] = useState('');
  const [lightbox, setLightbox] = useState(false);
  const [busy, setBusy] = useState(false);

  const pendingIds = useMemo(
    () => new Set(verifications.filter((record) => record.status === 'pending').map((record) => record.merchantId)),
    [verifications],
  );
  const pending = useMemo(
    () => merchants.filter((merchant) => merchant.status === 'pending' && pendingIds.has(merchant.id)),
    [merchants, pendingIds],
  );
  const history = useMemo(
    () =>
      verifications
        .map((record) => ({ record, merchant: merchants.find((merchant) => merchant.id === record.merchantId) }))
        .filter((item) => item.merchant)
        .sort((a, b) => (a.record.submittedAt < b.record.submittedAt ? 1 : -1)),
    [verifications, merchants],
  );

  const approved = verifications.filter((record) => record.status === 'approved').length;
  const rejected = verifications.filter((record) => record.status === 'rejected').length;

  const openReview = (merchant: MerchantProfile) => {
    setSelected(merchant);
    setNote('');
    setDialogOpen(true);
  };

  const approve = () => {
    if (!selected) return;
    setBusy(true);
    const result = reviewMerchant(selected.id, true, note.trim() || undefined);
    setBusy(false);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menyetujui verifikasi.');
      return;
    }
    toast.success(result.message ?? 'Toko berhasil diverifikasi.');
    setDialogOpen(false);
    setSelected(null);
  };

  const reject = () => {
    if (!selected) return;
    if (note.trim().length < 5) {
      toast.error('Alasan penolakan wajib diisi minimal 5 karakter.');
      return;
    }
    setBusy(true);
    const result = reviewMerchant(selected.id, false, note.trim());
    setBusy(false);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menolak verifikasi.');
      return;
    }
    toast.success(result.message ?? 'Pengajuan ditolak.');
    setDialogOpen(false);
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Verifikasi UMKM"
        description="Periksa kelengkapan data toko sebelum ditampilkan di katalog publik. Pastikan legalitas, alamat, dan rekening terisi benar."
        eyebrow={<Badge tone="warning"><Clock className="size-3" /> {pending.length} menunggu tinjauan</Badge>}
      />

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Menunggu" value={pending.length} icon={Clock} tone="accent" />
        <StatCard label="Disetujui" value={approved} icon={CheckCircle2} tone="success" />
        <StatCard label="Ditolak" value={rejected} icon={XCircle} tone="danger" />
      </div>

      {pending.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface">
          <EmptyState
            icon={BadgeCheck}
            title="Tidak ada pengajuan menunggu"
            description="Semua pengajuan verifikasi telah diproses. Pengajuan baru dari pemilik UMKM akan muncul di sini."
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pending.map((merchant) => {
            const pendingRecord = verifications.find(
              (record) => record.merchantId === merchant.id && record.status === 'pending',
            );
            const productCount = products.filter((product) => product.merchantId === merchant.id).length;
            return (
              <div key={merchant.id} className="overflow-hidden rounded-xl border border-border bg-surface">
                <div className="flex gap-3 border-b border-border p-4">
                  <SafeImage src={merchant.storePhoto} alt={merchant.storeName} className="size-20 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-bold text-navy">{merchant.storeName}</p>
                      <MerchantStatusBadge status={merchant.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{merchant.ownerName}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <MapPin className="size-3" /> {merchant.city}, {merchant.province}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Diajukan {pendingRecord ? formatDateTime(pendingRecord.submittedAt) : formatDateTime(merchant.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 p-4 text-[11px] text-muted-foreground">
                  <p className="flex items-center gap-1.5"><FileText className="size-3.5 shrink-0 text-primary" /> {merchant.legalityType} · {merchant.legalityNumber}</p>
                  <p className="flex items-center gap-1.5"><Building2 className="size-3.5 shrink-0 text-primary" /> {merchant.payment.bankName} · {merchant.payment.accountNumber} a.n. {merchant.payment.accountHolder}</p>
                  <p className="flex items-center gap-1.5"><Store className="size-3.5 shrink-0 text-primary" /> {productCount} produk terdaftar</p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/20 px-4 py-2.5">
                  <Link to={`/toko/${merchant.slug}`} target="_blank" className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline">
                    Pratinjau publik <ExternalLink className="size-3" />
                  </Link>
                  <Button size="sm" onClick={() => openReview(merchant)}>
                    <ZoomIn /> Periksa Pengajuan
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-navy">Riwayat verifikasi</p>
          <p className="text-[11px] text-muted-foreground">Seluruh keputusan admin terhadap pengajuan toko.</p>
        </div>
        {history.length === 0 ? (
          <EmptyState icon={FileText} title="Belum ada riwayat" description="Riwayat verifikasi akan tercatat setelah admin memproses pengajuan." className="py-8" />
        ) : (
          <ul className="divide-y divide-border">
            {history.map(({ record, merchant }) => (
              <li key={record.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                  record.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : record.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {record.status === 'approved' ? <CheckCircle2 className="size-4" /> : record.status === 'rejected' ? <XCircle className="size-4" /> : <Clock className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-navy">{merchant?.storeName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Diajukan {formatDateTime(record.submittedAt)}
                    {record.reviewedAt ? ` · ditinjau ${formatDateTime(record.reviewedAt)}` : ''}
                    {record.reviewerName ? ` oleh ${record.reviewerName}` : ''}
                  </p>
                  {record.note ? <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">Catatan: {record.note}</p> : null}
                </div>
                <Badge tone={record.status === 'approved' ? 'success' : record.status === 'rejected' ? 'danger' : 'warning'}>
                  {record.status === 'approved' ? 'Disetujui' : record.status === 'rejected' ? 'Ditolak' : 'Menunggu'}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setSelected(null);
        }}
        size="lg"
      >
        <DialogHeader>
          <DialogTitle>Periksa Pengajuan Toko</DialogTitle>
          <DialogDescription>Verifikasi data berikut sebelum menyetujui toko tampil di katalog publik.</DialogDescription>
        </DialogHeader>

        {selected ? (
          <DialogBody className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
              <div>
                <button type="button" onClick={() => setLightbox(true)} className="group relative block w-full overflow-hidden rounded-xl border border-border">
                  <SafeImage src={selected.storePhoto} alt={`Foto ${selected.storeName}`} className="aspect-square w-full" />
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-navy/70 py-1.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <ZoomIn className="size-3" /> Perbesar
                  </span>
                </button>
                <p className="mt-1.5 text-center text-[10px] text-muted-foreground">Foto tempat usaha</p>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-bold text-navy">{selected.storeName}</p>
                  <MerchantStatusBadge status={selected.status} />
                </div>
                <p className="text-xs text-muted-foreground">Pemilik: {selected.ownerName}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{selected.description}</p>
                <dl className="mt-3 grid gap-2 text-[11px] sm:grid-cols-2">
                  <div><dt className="text-muted-foreground">Alamat</dt><dd className="font-medium leading-relaxed text-navy">{selected.address}, {selected.city}, {selected.province} {selected.postalCode}</dd></div>
                  <div><dt className="text-muted-foreground">Kontak</dt><dd className="font-medium text-navy">{selected.phone} · {selected.email}</dd></div>
                  <div><dt className="text-muted-foreground">Legalitas</dt><dd className="font-medium text-navy">{selected.legalityType} · {selected.legalityNumber}</dd></div>
                  <div><dt className="text-muted-foreground">Rekening</dt><dd className="font-medium text-navy">{selected.payment.bankName} · {selected.payment.accountNumber} a.n. {selected.payment.accountHolder}</dd></div>
                  <div><dt className="text-muted-foreground">Jam operasional</dt><dd className="font-medium text-navy">{selected.operatingHours}</dd></div>
                  <div><dt className="text-muted-foreground">Terdaftar</dt><dd className="font-medium text-navy">{formatDateTime(selected.createdAt)}</dd></div>
                </dl>
              </div>
            </div>

            <Alert variant="info">
              Pastikan nomor legalitas dan rekening benar. Menolak pengajuan wajib menyertakan catatan agar pemilik toko dapat memperbaiki data.
            </Alert>

            <div>
              <label htmlFor="verification-note" className="mb-1.5 block text-sm font-medium text-navy">
                Catatan Admin <span className="text-muted-foreground">(wajib untuk penolakan)</span>
              </label>
              <Textarea
                id="verification-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Contoh: Foto tempat usaha tidak jelas, mohon unggah ulang. / Dokumen legalitas sesuai."
                className="min-h-24"
              />
            </div>
          </DialogBody>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={busy}>Batal</Button>
          <Button variant="destructive" onClick={reject} loading={busy}>
            <ThumbsDown /> Tolak Pengajuan
          </Button>
          <Button variant="success" onClick={approve} loading={busy}>
            <ThumbsUp /> Setujui & Verifikasi
          </Button>
        </DialogFooter>
      </Dialog>

      <ImageLightbox
        src={selected?.storePhoto}
        alt={selected ? `Foto ${selected.storeName}` : 'Foto toko'}
        open={lightbox}
        onOpenChange={setLightbox}
      />
    </div>
  );
}
