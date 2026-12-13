import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  ClipboardList,
  Clock,
  PackagePlus,
  ShoppingCart,
  TicketPercent,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState, PageHeader, StatCard, TextLink } from '@/components/shared/page';
import { Reveal } from '@/components/shared/motion';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import { lastNDays, previousPeriodRange, summarizeOrders, filterByPeriod } from '@/lib/report';
import { availableStock } from '@/lib/stock';
import { formatCompactCurrency, formatCurrency, formatDateTime, percentChange } from '@/lib/utils';
import { MerchantOrderDialog } from '@/features/merchant/MerchantOrderDialog';
import { useDocumentTitle } from '@/hooks';
import type { Order } from '@/types';

export function MerchantDashboardPage() {
  useDocumentTitle('Dashboard');
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const products = useAppStore((state) => state.products);
  const promos = useAppStore((state) => state.promos);
  const merchant = merchantForUser(merchants, session?.userId);
  const [selected, setSelected] = useState<Order | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const myOrders = useMemo(
    () => orders.filter((order) => order.merchantId === merchant?.id),
    [orders, merchant?.id],
  );
  const completed = myOrders.filter((order) => order.status === 'PESANAN_SELESAI');

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
  const thisMonth = summarizeOrders(filterByPeriod(completed, monthStart, now));
  const prevMonth = summarizeOrders(filterByPeriod(completed, prevStart, prevEnd));
  const revenueTrend = percentChange(thisMonth.revenue, prevMonth.revenue);

  const series = lastNDays(completed, 14);
  const pendingVerification = myOrders.filter(
    (order) => order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus === 'MENUNGGU_VERIFIKASI',
  );
  const waitingPayment = myOrders.filter(
    (order) => order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus !== 'MENUNGGU_VERIFIKASI',
  );
  const processing = myOrders.filter(
    (order) => order.status === 'PEMBAYARAN_BERHASIL' || order.status === 'PESANAN_DIBUAT',
  );

  const myProducts = products.filter((product) => product.merchantId === merchant?.id);
  const lowStock = myProducts
    .map((product) => ({ product, available: availableStock(product, orders, orderItems) }))
    .filter((item) => item.available <= item.product.minStock)
    .sort((a, b) => a.available - b.available);

  const topProducts = useMemo(() => {
    const completedIds = new Set(completed.map((order) => order.id));
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const item of orderItems) {
      if (!completedIds.has(item.orderId)) continue;
      const current = map.get(item.productId) ?? { name: item.name, qty: 0, revenue: 0 };
      current.qty += item.qty;
      current.revenue += item.lineTotal;
      map.set(item.productId, current);
    }
    return [...map.entries()]
      .map(([id, value]) => ({ id, ...value }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [completed, orderItems]);

  const recent = myOrders.slice(0, 6);
  const activePromos = promos.filter((promo) => promo.merchantId === merchant?.id && promo.isActive);

  const openOrder = (order: Order) => {
    setSelected(order);
    setDialogOpen(true);
  };

  const liveSelected = selected ? myOrders.find((order) => order.id === selected.id) ?? selected : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Halo, ${merchant?.ownerName.split(' ')[0] ?? 'Pemilik'}`}
        description={`Ringkasan operasional ${merchant?.storeName ?? 'toko Anda'} hari ini.`}
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success"><BadgeCheck className="size-3" /> Terverifikasi</Badge>
            <span className="text-[11px] text-muted-foreground">{formatDateTime(new Date().toISOString())}</span>
          </div>
        }
        actions={
          <>
            <Link to="/merchant/produk"><Button variant="outline"><PackagePlus /> Tambah Produk</Button></Link>
            <Link to="/merchant/pesanan"><Button><ShoppingCart /> Pesanan Masuk</Button></Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          index={0}
          label="Pendapatan bulan ini"
          value={formatCurrency(thisMonth.revenue)}
          icon={Wallet}
          tone="primary"
          trend={{ value: revenueTrend, label: 'vs bulan lalu' }}
        />
        <StatCard index={1} label="Pesanan selesai" value={thisMonth.transactions} icon={ClipboardList} hint={`${prevMonth.transactions} bulan lalu`} tone="success" />
        <StatCard index={2} label="Perlu verifikasi" value={pendingVerification.length} icon={Clock} hint="Bukti pembayaran baru" tone="accent" />
        <StatCard index={3} label="Stok menipis" value={lowStock.length} icon={AlertTriangle} hint="Produk di bawah minimum" tone={lowStock.length > 0 ? 'danger' : 'navy'} />
      </div>

      <Reveal>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-navy">Tren pendapatan 14 hari</p>
              <p className="text-[11px] text-muted-foreground">Berdasarkan pesanan berstatus selesai.</p>
            </div>
            <Badge tone="muted"><TrendingUp className="size-3" /> {formatCompactCurrency(series.reduce((sum, point) => sum + point.revenue, 0))}</Badge>
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: 0, right: 4, top: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3157d5" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#3157d5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} interval={1} />
                <YAxis tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(value / 1000)}k`} width={38} />
                <Tooltip
                  formatter={(value: number) => [formatCurrency(value), 'Pendapatan']}
                  contentStyle={{ borderRadius: 10, borderColor: '#e3e8f4', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3157d5" strokeWidth={2} fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-navy">Perlu tindakan</p>
              <Badge tone="warning">{pendingVerification.length + waitingPayment.length + processing.length}</Badge>
            </div>
            <div className="mt-3 space-y-2">
              {[
                { label: 'Bukti bayar menunggu verifikasi', value: pendingVerification.length, to: '/merchant/pesanan?status=verifikasi', tone: 'text-amber-700' },
                { label: 'Pesanan belum dibayar', value: waitingPayment.length, to: '/merchant/pesanan?status=menunggu', tone: 'text-muted-foreground' },
                { label: 'Pesanan sedang diproses', value: processing.length, to: '/merchant/pesanan?status=diproses', tone: 'text-primary' },
              ].map((row) => (
                <Link key={row.label} to={row.to} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs transition-colors hover:bg-muted/50">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className={`font-bold ${row.tone}`}>{row.value} <ArrowUpRight className="inline size-3" /></span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-navy">Stok menipis</p>
              <Link to="/merchant/stok" className="text-[11px] font-semibold text-primary hover:underline">Kelola</Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">Semua stok di atas batas minimum.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {lowStock.slice(0, 4).map(({ product, available }) => (
                  <li key={product.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-muted-foreground">{product.name}</span>
                    <span className={available === 0 ? 'font-bold text-danger' : 'font-bold text-amber-700'}>{available} unit</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      </Reveal>

      <Reveal delay={0.05}>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-navy">Pesanan terbaru</p>
              <p className="text-[11px] text-muted-foreground">{myOrders.length} total pesanan tercatat.</p>
            </div>
            <TextLink to="/merchant/pesanan">Semua pesanan</TextLink>
          </div>
          {recent.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="Belum ada pesanan" description="Pesanan baru akan muncul di sini setelah pelanggan memesan." />
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((order) => (
                <li key={order.id}>
                  <button
                    type="button"
                    onClick={() => openOrder(order)}
                    className="flex w-full flex-wrap items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-bold text-navy">{order.invoice}</p>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{order.customerName} · {formatDateTime(order.createdAt)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="w-24 text-right text-xs font-bold text-navy">{formatCurrency(order.total)}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-navy">Produk terlaris</p>
              <Link to="/merchant/laporan" className="text-[11px] font-semibold text-primary hover:underline">Laporan</Link>
            </div>
            {topProducts.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">Belum ada penjualan selesai.</p>
            ) : (
              <ol className="mt-3 space-y-2.5">
                {topProducts.map((item, index) => (
                  <li key={item.id} className="flex items-center gap-2.5">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-bold text-muted-foreground">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-navy">{item.name}</p>
                      <p className="text-[10px] text-muted-foreground">{item.qty} unit terjual</p>
                    </div>
                    <p className="shrink-0 text-[11px] font-semibold text-navy">{formatCurrency(item.revenue)}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-navy">Promo aktif</p>
              <Link to="/merchant/promo" className="text-[11px] font-semibold text-primary hover:underline">Kelola</Link>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><TicketPercent className="size-4" /></span>
              <div>
                <p className="text-lg font-bold text-navy">{activePromos.length}</p>
                <p className="text-[10px] text-muted-foreground">kode promo aktif</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-navy">Produk aktif</p>
              <Link to="/merchant/produk" className="text-[11px] font-semibold text-primary hover:underline">Kelola</Link>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary-50 text-primary"><Boxes className="size-4" /></span>
              <div>
                <p className="text-lg font-bold text-navy">{myProducts.filter((product) => product.isActive).length}</p>
                <p className="text-[10px] text-muted-foreground">dari {myProducts.length} produk</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </Reveal>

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
