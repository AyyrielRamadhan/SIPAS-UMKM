import { useMemo } from 'react';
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
  Activity,
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  ClipboardCheck,
  Clock,
  MessageSquareWarning,
  ShieldAlert,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState, PageHeader, StatCard, TextLink } from '@/components/shared/page';
import { Reveal } from '@/components/shared/motion';
import { ComplaintPriorityBadge, ComplaintStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { completedOrders, monthlySeries, summarizeOrders } from '@/lib/report';
import { formatCompactCurrency, formatCurrency, formatDateTime, relativeTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

export function AdminDashboardPage() {
  useDocumentTitle('Dashboard Admin');
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);
  const complaints = useAppStore((state) => state.complaints);
  const verifications = useAppStore((state) => state.verifications);
  const auditLogs = useAppStore((state) => state.auditLogs);

  const pendingVerifications = useMemo(() => {
    const pendingIds = new Set(
      verifications.filter((record) => record.status === 'pending').map((record) => record.merchantId),
    );
    return merchants.filter((merchant) => merchant.status === 'pending' && pendingIds.has(merchant.id));
  }, [merchants, verifications]);

  const openComplaints = complaints
    .filter((complaint) => complaint.status === 'open' || complaint.status === 'waiting')
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const allCompleted = useMemo(
    () => orders.filter((order) => order.status === 'PESANAN_SELESAI'),
    [orders],
  );
  const series = useMemo(() => monthlySeries(allCompleted, 6), [allCompleted]);
  const summary = summarizeOrders(allCompleted);
  const thisMonth = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return summarizeOrders(allCompleted.filter((order) => new Date(order.completedAt ?? order.createdAt).getTime() >= start));
  }, [allCompleted]);

  const topStores = useMemo(() => {
    return merchants
      .map((merchant) => {
        const sales = completedOrders(orders, merchant.id);
        return {
          merchant,
          revenue: sales.reduce((sum, order) => sum + order.total, 0),
          transactions: sales.length,
        };
      })
      .filter((item) => item.transactions > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [merchants, orders]);

  const recentLogs = auditLogs.slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ringkasan Platform"
        description="Pantau aktivitas UMKM, pengajuan verifikasi, keluhan pelanggan, dan transaksi dari seluruh toko."
        eyebrow={<Badge tone="default"><BadgeCheck className="size-3" /> Admin Platform</Badge>}
        actions={
          <>
            <Link to="/admin/verifikasi"><Button variant="outline"><ClipboardCheck /> Verifikasi {pendingVerifications.length > 0 ? `(${pendingVerifications.length})` : ''}</Button></Link>
            <Link to="/admin/keluhan"><Button><MessageSquareWarning /> Keluhan Masuk</Button></Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard index={0} label="Total UMKM" value={merchants.length} icon={Store} tone="primary" hint={`${merchants.filter((merchant) => merchant.status === 'verified').length} terverifikasi`} />
        <StatCard index={1} label="Menunggu verifikasi" value={pendingVerifications.length} icon={ClipboardCheck} tone="accent" hint="Pengajuan baru" />
        <StatCard index={2} label="Keluhan terbuka" value={openComplaints.length} icon={MessageSquareWarning} tone={openComplaints.length > 0 ? 'danger' : 'success'} hint="Perlu ditangani" />
        <StatCard index={3} label="GMV bulan ini" value={formatCurrency(thisMonth.revenue)} icon={CircleDollarSign} tone="success" hint={`${thisMonth.transactions} transaksi selesai`} />
      </div>

      <Reveal>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-navy">Pendapatan platform 6 bulan</p>
              <p className="text-[11px] text-muted-foreground">Akumulasi pesanan selesai dari seluruh toko.</p>
            </div>
            <Badge tone="muted"><TrendingUp className="size-3" /> {formatCompactCurrency(summary.revenue)}</Badge>
          </div>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: 0, right: 4, top: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3157d5" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#3157d5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(value / 1000)}k`} width={40} />
                <Tooltip formatter={(value: number) => [formatCurrency(value), 'Pendapatan']} contentStyle={{ borderRadius: 10, borderColor: '#e3e8f4', fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#3157d5" strokeWidth={2} fill="url(#adminFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-navy">Toko teratas</p>
            <Badge tone="muted"><Users className="size-3" /> {merchants.filter((merchant) => merchant.status === 'verified').length} aktif</Badge>
          </div>
          {topStores.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">Belum ada penjualan selesai.</p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {topStores.map((item, index) => (
                <li key={item.merchant.id} className="flex items-center gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-bold text-muted-foreground">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <Link to={`/toko/${item.merchant.slug}`} className="truncate text-xs font-semibold text-navy hover:text-primary">
                      {item.merchant.storeName}
                    </Link>
                    <p className="text-[10px] text-muted-foreground">{item.transactions} transaksi</p>
                  </div>
                  <p className="shrink-0 text-[11px] font-bold text-navy">{formatCurrency(item.revenue)}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
      </Reveal>

      <Reveal delay={0.05}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-navy">Pengajuan verifikasi</p>
              <p className="text-[11px] text-muted-foreground">{pendingVerifications.length} toko menunggu tinjauan.</p>
            </div>
            <TextLink to="/admin/verifikasi">Tinjau</TextLink>
          </div>
          {pendingVerifications.length === 0 ? (
            <EmptyState icon={ShieldAlert} title="Tidak ada pengajuan" description="Semua pengajuan verifikasi telah diproses." className="py-8" />
          ) : (
            <ul className="divide-y divide-border">
              {pendingVerifications.map((merchant) => (
                <li key={merchant.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><Store className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy">{merchant.storeName}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{merchant.ownerName} · {merchant.city}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <Badge tone="warning"><Clock className="size-3" /> Menunggu</Badge>
                    <span className="text-[10px] text-muted-foreground">{relativeTime(merchant.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-navy">Keluhan perlu ditangani</p>
              <p className="text-[11px] text-muted-foreground">{openComplaints.length} tiket terbuka atau menunggu klarifikasi.</p>
            </div>
            <TextLink to="/admin/keluhan">Kelola</TextLink>
          </div>
          {openComplaints.length === 0 ? (
            <EmptyState icon={MessageSquareWarning} title="Tidak ada keluhan terbuka" description="Semua keluhan pelanggan telah ditindaklanjuti." className="py-8" />
          ) : (
            <ul className="divide-y divide-border">
              {openComplaints.slice(0, 4).map((complaint) => (
                <li key={complaint.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-mono text-xs font-bold text-navy">{complaint.ticketNo}</p>
                    <div className="flex shrink-0 gap-1">
                      <ComplaintPriorityBadge priority={complaint.priority} />
                      <ComplaintStatusBadge status={complaint.status} />
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">{complaint.description}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{complaint.reporterName} · {relativeTime(complaint.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      </Reveal>

      <Reveal delay={0.05}>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-navy">Aktivitas terakhir</p>
            <p className="text-[11px] text-muted-foreground">Jejak audit tindakan admin dan sistem.</p>
          </div>
          <TextLink to="/admin/aktivitas">Semua log</TextLink>
        </div>
        {recentLogs.length === 0 ? (
          <EmptyState icon={Activity} title="Belum ada aktivitas" description="Aktivitas admin akan tercatat di sini." className="py-8" />
        ) : (
          <ul className="divide-y divide-border">
            {recentLogs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5">
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">{log.action}</span>
                <p className="min-w-0 flex-1 truncate text-xs text-navy">{log.description}</p>
                <span className="text-[10px] text-muted-foreground">{formatDateTime(log.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      </Reveal>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
        <p>Data platform pada peramban ini: {orders.length} pesanan · {complaints.length} keluhan · {auditLogs.length} log aktivitas.</p>
        <Link to="/admin/toko" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
          Kelola akun toko <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}
