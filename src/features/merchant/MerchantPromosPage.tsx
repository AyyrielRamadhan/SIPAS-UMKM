import { useMemo, useState } from 'react';
import { Pencil, Plus, TicketPercent, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { PromoStatusBadge } from '@/components/shared/status-badge';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { PromoFormDialog } from '@/features/merchant/PromoFormDialog';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import { countPromoUsage, getPromoStatus } from '@/lib/promo';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { PromoCode } from '@/types';

export function MerchantPromosPage() {
  useDocumentTitle('Kode Promo');
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const promos = useAppStore((state) => state.promos);
  const promoUsages = useAppStore((state) => state.promoUsages);
  const togglePromo = useAppStore((state) => state.togglePromo);
  const deletePromo = useAppStore((state) => state.deletePromo);
  const merchant = merchantForUser(merchants, session?.userId);

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [deleting, setDeleting] = useState<PromoCode | null>(null);

  const myPromos = useMemo(
    () => promos.filter((promo) => promo.merchantId === merchant?.id),
    [promos, merchant?.id],
  );

  const filtered = myPromos.filter((promo) => promo.code.toLowerCase().includes(search.trim().toLowerCase()));
  const activeCount = myPromos.filter((promo) => getPromoStatus(promo, promoUsages) === 'active').length;
  const totalUsage = myPromos.reduce((sum, promo) => sum + countPromoUsage(promo.id, promoUsages), 0);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleting) return;
    const result = deletePromo(deleting.id);
    if (result.ok) toast.success(result.message ?? 'Promo dihapus.');
    else toast.error(result.message ?? 'Gagal menghapus promo.');
    setDeleting(null);
  };

  if (!merchant) return null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Kode Promo"
        description="Buat potongan harga untuk meningkatkan penjualan dan mengukur efektivitas kampanye."
        actions={<Button onClick={openCreate}><Plus /> Buat Promo</Button>}
      />

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Promo aktif" value={activeCount} icon={TicketPercent} tone="success" />
        <StatCard label="Total promo" value={myPromos.length} icon={TicketPercent} tone="primary" />
        <StatCard label="Total pemakaian" value={totalUsage} icon={Users} tone="accent" />
      </div>

      <div className="rounded-xl border border-border bg-surface p-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari kode promo…" className="max-w-sm" />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {filtered.length === 0 ? (
          <EmptyState
            icon={TicketPercent}
            title={myPromos.length === 0 ? 'Belum ada kode promo' : 'Promo tidak ditemukan'}
            description={myPromos.length === 0 ? 'Buat kode promo pertama untuk menarik pembeli.' : 'Coba kata kunci lain.'}
            action={myPromos.length === 0 ? <Button onClick={openCreate}><Plus /> Buat Promo</Button> : null}
          />
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Potongan</TableHead>
                    <TableHead>Min. Transaksi</TableHead>
                    <TableHead>Kuota</TableHead>
                    <TableHead>Masa Berlaku</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((promo) => {
                    const used = countPromoUsage(promo.id, promoUsages);
                    return (
                      <TableRow key={promo.id}>
                        <TableCell className="font-mono text-xs font-bold tracking-wider">{promo.code}</TableCell>
                        <TableCell className="font-semibold">
                          {promo.type === 'percentage' ? `${promo.value}%` : formatCurrency(promo.value)}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{formatCurrency(promo.minTransaction)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-navy">{used}</span>
                            <span className="text-muted-foreground">/ {promo.quota}</span>
                            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
                              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (used / promo.quota) * 100)}%` }} />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-[11px] text-muted-foreground">
                          {formatDate(promo.startDate)} – {formatDate(promo.endDate)}
                        </TableCell>
                        <TableCell><PromoStatusBadge promo={promo} usages={promoUsages} /></TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Switch
                              checked={promo.isActive}
                              onCheckedChange={() => {
                                const result = togglePromo(promo.id);
                                if (result.ok) toast.success(result.message ?? 'Status promo diperbarui.');
                              }}
                              label={`Aktifkan ${promo.code}`}
                            />
                            <Button size="icon-sm" variant="ghost" onClick={() => { setEditing(promo); setFormOpen(true); }} aria-label={`Ubah ${promo.code}`}><Pencil /></Button>
                            <Button size="icon-sm" variant="ghost" className="text-danger hover:bg-red-50" onClick={() => setDeleting(promo)} aria-label={`Hapus ${promo.code}`}><Trash2 /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y divide-border md:hidden">
              {filtered.map((promo) => {
                const used = countPromoUsage(promo.id, promoUsages);
                return (
                  <li key={promo.id} className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-bold text-navy">{promo.code}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {promo.type === 'percentage' ? `${promo.value}%` : formatCurrency(promo.value)} · min {formatCurrency(promo.minTransaction)}
                        </p>
                      </div>
                      <PromoStatusBadge promo={promo} usages={promoUsages} />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-[11px] text-muted-foreground">Dipakai {used}/{promo.quota} · {formatDate(promo.startDate)} – {formatDate(promo.endDate)}</p>
                      <div className="flex items-center gap-1">
                        <Switch checked={promo.isActive} onCheckedChange={() => togglePromo(promo.id)} label={`Aktifkan ${promo.code}`} />
                        <Button size="icon-sm" variant="outline" onClick={() => { setEditing(promo); setFormOpen(true); }} aria-label={`Ubah ${promo.code}`}><Pencil /></Button>
                        <Button size="icon-sm" variant="outline" className="text-danger" onClick={() => setDeleting(promo)} aria-label={`Hapus ${promo.code}`}><Trash2 /></Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
        <p className="font-semibold text-navy">Ketentuan promo</p>
        <p className="mt-1">
          Satu kode promo hanya dapat digunakan sekali per pesanan dan hanya untuk produk dari toko ini.
          Kuota berkurang saat pesanan dibuat; jika pesanan kedaluwarsa atau dibatalkan, kuota dikembalikan.
          Promo yang sudah pernah dipakai tidak dapat dihapus permanen agar riwayat laporan tetap utuh.
        </p>
        <Badge tone="muted" className="mt-2">Tidak dapat digabung dengan promo lain</Badge>
      </div>

      <PromoFormDialog open={formOpen} onOpenChange={setFormOpen} merchantId={merchant.id} promo={editing} />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        title="Hapus kode promo?"
        description={deleting ? `Kode "${deleting.code}" akan dihapus. Jika sudah pernah dipakai, kode hanya dinonaktifkan.` : undefined}
        confirmLabel="Hapus promo"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
