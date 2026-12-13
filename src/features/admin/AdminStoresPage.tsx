import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  ExternalLink,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, Textarea } from '@/components/ui/input';
import { Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { SafeImage } from '@/components/shared/media';
import { MerchantStatusBadge } from '@/components/shared/status-badge';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAppStore } from '@/store';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { MerchantProfile, MerchantStatus } from '@/types';

type FilterKey = 'semua' | MerchantStatus;

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: 'semua', label: 'Semua' },
  { key: 'verified', label: 'Terverifikasi' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'rejected', label: 'Ditolak' },
  { key: 'suspended', label: 'Dibekukan' },
];

export function AdminStoresPage() {
  useDocumentTitle('Akun Toko');
  const merchants = useAppStore((state) => state.merchants);
  const products = useAppStore((state) => state.products);
  const orders = useAppStore((state) => state.orders);
  const suspendMerchant = useAppStore((state) => state.suspendMerchant);
  const activateMerchant = useAppStore((state) => state.activateMerchant);

  const [filter, setFilter] = useState<FilterKey>('semua');
  const [search, setSearch] = useState('');
  const [freezeTarget, setFreezeTarget] = useState<MerchantProfile | null>(null);
  const [reason, setReason] = useState('');
  const [activateTarget, setActivateTarget] = useState<MerchantProfile | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return merchants
      .filter((merchant) => (filter === 'semua' ? true : merchant.status === filter))
      .filter((merchant) => {
        if (!term) return true;
        return (
          merchant.storeName.toLowerCase().includes(term) ||
          merchant.ownerName.toLowerCase().includes(term) ||
          merchant.email.toLowerCase().includes(term) ||
          merchant.city.toLowerCase().includes(term)
        );
      })
      .map((merchant) => {
        const merchantOrders = orders.filter((order) => order.merchantId === merchant.id);
        return {
          merchant,
          productCount: products.filter((product) => product.merchantId === merchant.id).length,
          orderCount: merchantOrders.length,
          revenue: merchantOrders
            .filter((order) => order.status === 'PESANAN_SELESAI')
            .reduce((sum, order) => sum + order.total, 0),
        };
      })
      .sort((a, b) => a.merchant.storeName.localeCompare(b.merchant.storeName));
  }, [merchants, products, orders, filter, search]);

  const counts = useMemo(
    () => ({
      verified: merchants.filter((merchant) => merchant.status === 'verified').length,
      pending: merchants.filter((merchant) => merchant.status === 'pending').length,
      rejected: merchants.filter((merchant) => merchant.status === 'rejected').length,
      suspended: merchants.filter((merchant) => merchant.status === 'suspended').length,
    }),
    [merchants],
  );

  const submitFreeze = () => {
    if (!freezeTarget) return;
    if (reason.trim().length < 5) {
      toast.error('Alasan pembekuan wajib diisi minimal 5 karakter.');
      return;
    }
    setBusy(true);
    const result = suspendMerchant(freezeTarget.id, reason.trim());
    setBusy(false);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal membekukan toko.');
      return;
    }
    toast.success(result.message ?? 'Toko dibekukan.');
    setFreezeTarget(null);
    setReason('');
  };

  const confirmActivate = () => {
    if (!activateTarget) return;
    const result = activateMerchant(activateTarget.id);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal mengaktifkan toko.');
      return;
    }
    toast.success(result.message ?? 'Toko diaktifkan kembali.');
    setActivateTarget(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Akun Toko"
        description="Pantau seluruh UMKM terdaftar. Bekukan akun yang melanggar ketentuan atau aktifkan kembali setelah banding disetujui."
        eyebrow={<Badge tone="muted"><Store className="size-3" /> {merchants.length} toko terdaftar</Badge>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Terverifikasi" value={counts.verified} icon={BadgeCheck} tone="success" />
        <StatCard label="Menunggu" value={counts.pending} icon={ShieldCheck} tone="accent" />
        <StatCard label="Ditolak" value={counts.rejected} icon={ShieldAlert} tone="navy" />
        <StatCard label="Dibekukan" value={counts.suspended} icon={Ban} tone="danger" />
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => {
          const count = item.key === 'semua' ? merchants.length : counts[item.key];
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
        <SearchInput value={search} onChange={setSearch} placeholder="Cari toko, pemilik, email, atau kota…" className="max-w-md" />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {rows.length === 0 ? (
          <EmptyState icon={Store} title="Toko tidak ditemukan" description="Ubah filter atau kata kunci pencarian." />
        ) : (
          <>
            <div className="hidden lg:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Toko</TableHead>
                    <TableHead>Pemilik</TableHead>
                    <TableHead>Kota</TableHead>
                    <TableHead className="text-right">Produk</TableHead>
                    <TableHead className="text-right">Pesanan</TableHead>
                    <TableHead className="text-right">Pendapatan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map(({ merchant, productCount, orderCount, revenue }) => (
                    <TableRow key={merchant.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <SafeImage src={merchant.storePhoto} alt={merchant.storeName} className="size-9 shrink-0 rounded-lg" />
                          <div className="min-w-0">
                            <p className="max-w-48 truncate text-sm font-semibold text-navy">{merchant.storeName}</p>
                            <p className="text-[10px] text-muted-foreground">Bergabung {formatDate(merchant.createdAt)}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-medium text-navy">{merchant.ownerName}</p>
                        <p className="max-w-40 truncate text-[10px] text-muted-foreground">{merchant.email}</p>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{merchant.city}</TableCell>
                      <TableCell className="text-right text-xs">{productCount}</TableCell>
                      <TableCell className="text-right text-xs">{orderCount}</TableCell>
                      <TableCell className="text-right text-xs font-semibold">{formatCurrency(revenue)}</TableCell>
                      <TableCell><MerchantStatusBadge status={merchant.status} /></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Link to={`/toko/${merchant.slug}`} target="_blank">
                            <Button size="icon-sm" variant="ghost" aria-label={`Lihat ${merchant.storeName}`}><ExternalLink /></Button>
                          </Link>
                          {merchant.status === 'suspended' || merchant.status === 'rejected' ? (
                            <Button size="sm" variant="outline" onClick={() => setActivateTarget(merchant)}>
                              <CheckCircle2 /> Aktifkan
                            </Button>
                          ) : merchant.status === 'pending' ? (
                            <Link to="/admin/verifikasi"><Button size="sm" variant="soft">Tinjau</Button></Link>
                          ) : (
                            <Button size="sm" variant="outline" className="text-danger hover:bg-red-50" onClick={() => { setFreezeTarget(merchant); setReason(''); }}>
                              <Ban /> Bekukan
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y divide-border lg:hidden">
              {rows.map(({ merchant, productCount, revenue }) => (
                <li key={merchant.id} className="p-3">
                  <div className="flex gap-3">
                    <SafeImage src={merchant.storePhoto} alt={merchant.storeName} className="size-14 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy">{merchant.storeName}</p>
                          <p className="truncate text-[11px] text-muted-foreground">{merchant.ownerName} · {merchant.city}</p>
                        </div>
                        <MerchantStatusBadge status={merchant.status} />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{productCount} produk</span>
                        <span className="inline-flex items-center gap-0.5 font-semibold text-navy"><Wallet className="size-3" /> {formatCurrency(revenue)}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Link to={`/toko/${merchant.slug}`} target="_blank">
                          <Button size="sm" variant="outline"><ExternalLink /> Lihat</Button>
                        </Link>
                        {merchant.status === 'suspended' || merchant.status === 'rejected' ? (
                          <Button size="sm" variant="soft" onClick={() => setActivateTarget(merchant)}><CheckCircle2 /> Aktifkan</Button>
                        ) : merchant.status === 'pending' ? (
                          <Link to="/admin/verifikasi"><Button size="sm" variant="soft">Tinjau</Button></Link>
                        ) : (
                          <Button size="sm" variant="outline" className="text-danger" onClick={() => { setFreezeTarget(merchant); setReason(''); }}><Ban /> Bekukan</Button>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
        <p className="font-semibold text-navy">Kebijakan pembekuan</p>
        <p className="mt-1">
          Toko yang dibekukan tidak tampil di katalog dan tidak dapat menerima pesanan baru. Data pesanan,
          laporan, dan riwayat tetap tersimpan. Aktifkan kembali hanya setelah masalah dengan pembeli diselesaikan.
        </p>
      </div>

      <Dialog open={freezeTarget !== null} onOpenChange={(open) => { if (!open) setFreezeTarget(null); }} size="sm">
        <DialogHeader>
          <DialogTitle>Bekukan akun toko?</DialogTitle>
          <DialogDescription>
            {freezeTarget?.storeName} akan disembunyikan dari katalog. Produk dan pesanan aktif toko ini tidak dapat diproses.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3">
          <Alert variant="warning">
            Pastikan pelanggaran sudah diverifikasi. Pembekuan dapat menimbulkan kerugian bagi pemilik toko.
          </Alert>
          <div>
            <label htmlFor="freeze-reason" className="mb-1.5 block text-sm font-medium text-navy">
              Alasan Pembekuan <span className="text-danger">*</span>
            </label>
            <Textarea
              id="freeze-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Contoh: Pesanan tidak dikirim setelah pembayaran diverifikasi."
              className="min-h-24"
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setFreezeTarget(null)} disabled={busy}>Batal</Button>
          <Button variant="destructive" onClick={submitFreeze} loading={busy}><Ban /> Bekukan Toko</Button>
        </DialogFooter>
      </Dialog>

      <ConfirmDialog
        open={activateTarget !== null}
        onOpenChange={(open) => { if (!open) setActivateTarget(null); }}
        title="Aktifkan kembali toko?"
        description={activateTarget ? `${activateTarget.storeName} akan berstatus Terverifikasi Aktif dan produknya kembali tampil di katalog.` : undefined}
        confirmLabel="Aktifkan toko"
        onConfirm={confirmActivate}
      />
    </div>
  );
}
