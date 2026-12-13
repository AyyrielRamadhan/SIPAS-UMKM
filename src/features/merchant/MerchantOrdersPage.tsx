import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, Download, Eye, Filter, ShoppingCart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { SearchInput } from '@/components/shared/misc';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared/status-badge';
import { MerchantOrderDialog } from '@/features/merchant/MerchantOrderDialog';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import { downloadCsv } from '@/lib/csv';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';
import type { Order } from '@/types';

type FilterKey = 'semua' | 'verifikasi' | 'menunggu' | 'diproses' | 'selesai' | 'batal';

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: 'semua', label: 'Semua' },
  { key: 'verifikasi', label: 'Perlu Verifikasi' },
  { key: 'menunggu', label: 'Belum Dibayar' },
  { key: 'diproses', label: 'Diproses' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'batal', label: 'Batal / Kedaluwarsa' },
];

function matchesFilter(order: Order, key: FilterKey): boolean {
  switch (key) {
    case 'verifikasi':
      return order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus === 'MENUNGGU_VERIFIKASI';
    case 'menunggu':
      return order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus !== 'MENUNGGU_VERIFIKASI';
    case 'diproses':
      return order.status === 'PEMBAYARAN_BERHASIL' || order.status === 'PESANAN_DIBUAT';
    case 'selesai':
      return order.status === 'PESANAN_SELESAI';
    case 'batal':
      return order.status === 'DIBATALKAN' || order.status === 'KEDALUWARSA';
    default:
      return true;
  }
}

const paramToFilter: Record<string, FilterKey> = {
  verifikasi: 'verifikasi',
  menunggu: 'menunggu',
  diproses: 'diproses',
  selesai: 'selesai',
  batal: 'batal',
};

export function MerchantOrdersPage() {
  useDocumentTitle('Pesanan');
  const [searchParams] = useSearchParams();
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);
  const merchant = merchantForUser(merchants, session?.userId);
  const [filter, setFilter] = useState<FilterKey>(paramToFilter[searchParams.get('status') ?? ''] ?? 'semua');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'baru' | 'lama' | 'tinggi'>('baru');
  const [selected, setSelected] = useState<Order | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const myOrders = useMemo(
    () => orders.filter((order) => order.merchantId === merchant?.id),
    [orders, merchant?.id],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return myOrders
      .filter((order) => matchesFilter(order, filter))
      .filter((order) => {
        if (!term) return true;
        return (
          order.invoice.toLowerCase().includes(term) ||
          order.customerName.toLowerCase().includes(term) ||
          order.customerWhatsapp.includes(term)
        );
      })
      .sort((a, b) => {
        if (sort === 'tinggi') return b.total - a.total;
        if (sort === 'lama') return a.createdAt < b.createdAt ? -1 : 1;
        return a.createdAt < b.createdAt ? 1 : -1;
      });
  }, [myOrders, filter, search, sort]);

  const counts = filters.reduce<Record<FilterKey, number>>(
    (acc, item) => {
      acc[item.key] = myOrders.filter((order) => matchesFilter(order, item.key)).length;
      return acc;
    },
    { semua: 0, verifikasi: 0, menunggu: 0, diproses: 0, selesai: 0, batal: 0 },
  );

  const openOrder = (order: Order) => {
    setSelected(order);
    setDialogOpen(true);
  };

  const liveSelected = selected ? myOrders.find((order) => order.id === selected.id) ?? selected : null;

  const exportOrders = () => {
    const rows: Array<Array<string | number>> = [
      ['Invoice', 'Tanggal', 'Pembeli', 'WhatsApp', 'Status', 'Pembayaran', 'Subtotal', 'Diskon', 'Total'],
      ...filtered.map((order) => [
        order.invoice,
        formatDateTime(order.createdAt),
        order.customerName,
        order.customerWhatsapp,
        order.status,
        order.paymentStatus,
        order.subtotal,
        order.discount,
        order.total,
      ]),
    ];
    downloadCsv(`pesanan-${merchant?.slug ?? 'toko'}-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Manajemen Pesanan"
        description="Verifikasi pembayaran, proses pesanan, dan pantau status pengiriman."
        eyebrow={<Badge tone="muted"><ClipboardList className="size-3" /> {myOrders.length} pesanan</Badge>}
        actions={
          <>
            <Button variant="outline" onClick={exportOrders}><Download /> Ekspor CSV</Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === item.key ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-muted-foreground hover:text-navy'
            }`}
          >
            {item.label}
            <span className={`rounded-full px-1.5 text-[10px] ${filter === item.key ? 'bg-white/20' : 'bg-muted text-muted-foreground'}`}>{counts[item.key]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari invoice, nama, atau WhatsApp…" className="flex-1" />
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground" />
          <Select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className="h-10 w-auto text-xs" aria-label="Urutkan pesanan">
            <option value="baru">Terbaru</option>
            <option value="lama">Terlama</option>
            <option value="tinggi">Nilai tertinggi</option>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Tidak ada pesanan"
            description="Belum ada pesanan yang sesuai filter. Pesanan baru akan tampil otomatis."
          />
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Pembeli</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Pembayaran</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs font-semibold">{order.invoice}</TableCell>
                      <TableCell>
                        <p className="text-sm font-medium text-navy">{order.customerName}</p>
                        <p className="text-[11px] text-muted-foreground">{order.customerWhatsapp}</p>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</TableCell>
                      <TableCell><OrderStatusBadge status={order.status} /></TableCell>
                      <TableCell><PaymentStatusBadge status={order.paymentStatus} /></TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(order.total)}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => openOrder(order)}><Eye /> Detail</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y divide-border md:hidden">
              {filtered.map((order) => (
                <li key={order.id}>
                  <button type="button" onClick={() => openOrder(order)} className="w-full px-4 py-3 text-left hover:bg-muted/40">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-navy">{order.invoice}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{order.customerName} · {formatDateTime(order.createdAt)}</p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-navy">{formatCurrency(order.total)}</p>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <MerchantOrderDialog
        order={liveSelected}
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setSelected(null);
        }}
      />
    </div>
  );
}
