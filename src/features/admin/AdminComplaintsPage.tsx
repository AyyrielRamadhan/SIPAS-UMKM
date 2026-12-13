import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  MessageSquareWarning,
  Send,
  Store,
  Ticket,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, Textarea } from '@/components/ui/input';
import { Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { ImageLightbox } from '@/components/shared/media';
import { ComplaintPriorityBadge, ComplaintStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { formatDateTime, relativeTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { Complaint, ComplaintStatus } from '@/types';

type FilterKey = 'semua' | ComplaintStatus;

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: 'semua', label: 'Semua' },
  { key: 'open', label: 'Terbuka' },
  { key: 'waiting', label: 'Menunggu Klarifikasi' },
  { key: 'resolved', label: 'Selesai' },
  { key: 'rejected', label: 'Ditolak' },
];

export function AdminComplaintsPage() {
  useDocumentTitle('Keluhan Pelanggan');
  const complaints = useAppStore((state) => state.complaints);
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);
  const updateComplaint = useAppStore((state) => state.updateComplaint);

  const [filter, setFilter] = useState<FilterKey>('semua');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [status, setStatus] = useState<ComplaintStatus>('resolved');
  const [resolution, setResolution] = useState('');
  const [lightbox, setLightbox] = useState(false);
  const [busy, setBusy] = useState(false);

  const sorted = useMemo(
    () => [...complaints].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [complaints],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return sorted
      .filter((complaint) => (filter === 'semua' ? true : complaint.status === filter))
      .filter((complaint) => {
        if (!term) return true;
        return (
          complaint.ticketNo.toLowerCase().includes(term) ||
          complaint.reporterName.toLowerCase().includes(term) ||
          complaint.whatsapp.includes(term) ||
          (complaint.invoice ?? '').toLowerCase().includes(term)
        );
      });
  }, [sorted, filter, search]);

  const counts = useMemo(
    () => ({
      open: complaints.filter((complaint) => complaint.status === 'open').length,
      waiting: complaints.filter((complaint) => complaint.status === 'waiting').length,
      resolved: complaints.filter((complaint) => complaint.status === 'resolved').length,
      rejected: complaints.filter((complaint) => complaint.status === 'rejected').length,
    }),
    [complaints],
  );

  const openComplaint = (complaint: Complaint) => {
    setSelected(complaint);
    setStatus(complaint.status === 'open' ? 'waiting' : complaint.status);
    setResolution(complaint.resolution ?? '');
    setDialogOpen(true);
  };

  const submit = () => {
    if (!selected) return;
    if (resolution.trim().length < 5) {
      toast.error('Catatan penanganan wajib diisi minimal 5 karakter.');
      return;
    }
    setBusy(true);
    const result = updateComplaint(selected.id, { status, resolution: resolution.trim() });
    setBusy(false);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal memperbarui tiket.');
      return;
    }
    toast.success(result.message ?? 'Tiket keluhan diperbarui.');
    setDialogOpen(false);
    setSelected(null);
  };

  const selectedMerchant = merchants.find((merchant) => merchant.id === selected?.merchantId);
  const selectedOrder = orders.find(
    (order) => order.invoice.toUpperCase() === selected?.invoice?.toUpperCase(),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Keluhan Pelanggan"
        description="Tindak lanjuti laporan pembeli, hubungi pihak terkait, dan catat penyelesaiannya sebelum menutup tiket."
        eyebrow={<Badge tone={counts.open + counts.waiting > 0 ? 'warning' : 'success'}><MessageSquareWarning className="size-3" /> {counts.open + counts.waiting} tiket perlu tindakan</Badge>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Terbuka" value={counts.open} icon={AlertTriangle} tone={counts.open ? 'danger' : 'success'} />
        <StatCard label="Menunggu klarifikasi" value={counts.waiting} icon={MessageSquareWarning} tone="accent" />
        <StatCard label="Selesai" value={counts.resolved} icon={CheckCircle2} tone="success" />
        <StatCard label="Ditolak" value={counts.rejected} icon={XCircle} tone="navy" />
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => {
          const count = item.key === 'semua' ? complaints.length : counts[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === item.key ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-muted-foreground hover:text-navy'
              }`}
            >
              {item.label}
              <span className={`rounded-full px-1.5 text-[10px] ${filter === item.key ? 'bg-white/20' : 'bg-muted text-muted-foreground'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-border bg-surface p-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari tiket, pelapor, WhatsApp, atau invoice…" className="max-w-md" />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="Tidak ada keluhan"
            description="Belum ada tiket yang sesuai filter. Keluhan baru akan muncul otomatis."
          />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((complaint) => {
              const merchant = merchants.find((item) => item.id === complaint.merchantId);
              return (
                <li key={complaint.id}>
                  <button
                    type="button"
                    onClick={() => openComplaint(complaint)}
                    className="w-full px-4 py-3.5 text-left transition-colors hover:bg-muted/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy">{complaint.ticketNo}</span>
                        <ComplaintPriorityBadge priority={complaint.priority} />
                        <ComplaintStatusBadge status={complaint.status} />
                      </div>
                      <span className="text-[10px] text-muted-foreground">{relativeTime(complaint.createdAt)}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{complaint.description}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
                      <span>{complaint.reporterName} · {complaint.whatsapp}</span>
                      {merchant ? <span className="inline-flex items-center gap-0.5"><Store className="size-3" /> {merchant.storeName}</span> : null}
                      {complaint.invoice ? <span className="font-mono">{complaint.invoice}</span> : null}
                    </div>
                    {complaint.status === 'resolved' && complaint.resolution ? (
                      <p className="mt-1.5 rounded bg-emerald-50 px-2 py-1 text-[10px] leading-relaxed text-emerald-800">
                        Penyelesaian: {complaint.resolution}
                      </p>
                    ) : null}
                  </button>
                </li>
              );
            })}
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
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="font-mono">{selected?.ticketNo}</DialogTitle>
            {selected ? <ComplaintPriorityBadge priority={selected.priority} /> : null}
            {selected ? <ComplaintStatusBadge status={selected.status} /> : null}
          </div>
          <DialogDescription>Dibuat {formatDateTime(selected?.createdAt)} oleh {selected?.reporterName}.</DialogDescription>
        </DialogHeader>

        {selected ? (
          <DialogBody className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Pelapor</p>
                <p className="mt-1 text-sm font-semibold text-navy">{selected.reporterName}</p>
                <p className="text-xs text-muted-foreground">{selected.whatsapp}</p>
                <a
                  href={`https://wa.me/${selected.whatsapp.replace(/^0/, '62')}?text=${encodeURIComponent(`Halo ${selected.reporterName}, kami dari Admin SIPAS-UMKM menindaklanjuti tiket ${selected.ticketNo}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-success hover:underline"
                >
                  Hubungi pelapor <ExternalLink className="size-3" />
                </a>
              </div>
              <div className="rounded-xl border border-border p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Terkait</p>
                {selectedMerchant ? (
                  <Link to={`/toko/${selectedMerchant.slug}`} target="_blank" className="mt-1 flex items-center gap-1 text-sm font-semibold text-navy hover:text-primary">
                    {selectedMerchant.storeName} <ExternalLink className="size-3" />
                  </Link>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">Tidak terkait toko tertentu</p>
                )}
                {selectedOrder ? (
                  <Link to={`/pesanan/${selectedOrder.invoice}`} target="_blank" className="mt-1 flex items-center gap-1 font-mono text-xs text-primary hover:underline">
                    {selectedOrder.invoice} <ExternalLink className="size-3" />
                  </Link>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">{selected.invoice ? `Invoice ${selected.invoice}` : 'Tanpa nomor invoice'}</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-border p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Uraian Keluhan</p>
              <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-navy">{selected.description}</p>
              {selected.evidence ? (
                <div className="mt-3">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Bukti pendukung</p>
                  <button type="button" onClick={() => setLightbox(true)} className="group relative overflow-hidden rounded-lg border border-border">
                    <img src={selected.evidence} alt="Bukti keluhan" width={640} height={480} className="max-h-52 w-full object-contain" />
                    <span className="absolute inset-0 flex items-center justify-center bg-navy/30 opacity-0 transition-opacity group-hover:opacity-100">
                      <ZoomIn className="size-5 text-white" />
                    </span>
                  </button>
                </div>
              ) : null}
            </div>

            {selected.status === 'resolved' || selected.status === 'rejected' ? (
              <div className="rounded-xl border border-border bg-muted/30 p-3.5 text-xs">
                <p className="font-semibold text-navy">Riwayat penyelesaian</p>
                <p className="mt-1 leading-relaxed text-muted-foreground">{selected.resolution ?? 'Tidak ada catatan.'}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {selected.resolvedBy ? `Oleh ${selected.resolvedBy}` : ''} {selected.resolvedAt ? `· ${formatDateTime(selected.resolvedAt)}` : ''}
                </p>
              </div>
            ) : null}

            <div className="grid gap-3 rounded-xl border border-border p-3.5 sm:grid-cols-[180px_1fr]">
              <div>
                <label htmlFor="complaint-status" className="mb-1.5 block text-sm font-medium text-navy">Status Tiket</label>
                <Select id="complaint-status" value={status} onChange={(event) => setStatus(event.target.value as ComplaintStatus)}>
                  <option value="open">Terbuka</option>
                  <option value="waiting">Menunggu Klarifikasi</option>
                  <option value="resolved">Selesai</option>
                  <option value="rejected">Ditolak</option>
                </Select>
              </div>
              <div>
                <label htmlFor="complaint-resolution" className="mb-1.5 block text-sm font-medium text-navy">
                  Catatan Penanganan <span className="text-danger">*</span>
                </label>
                <Textarea
                  id="complaint-resolution"
                  value={resolution}
                  onChange={(event) => setResolution(event.target.value)}
                  placeholder="Tuliskan hasil pengecekan, kesepakatan, atau alasan penolakan."
                  className="min-h-20"
                />
              </div>
            </div>
          </DialogBody>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={busy}>Batal</Button>
          <Button onClick={submit} loading={busy}>
            <Send /> Simpan Penanganan
          </Button>
        </DialogFooter>
      </Dialog>

      <ImageLightbox
        src={selected?.evidence}
        alt={selected ? `Bukti ${selected.ticketNo}` : 'Bukti keluhan'}
        open={lightbox}
        onOpenChange={setLightbox}
      />
    </div>
  );
}
