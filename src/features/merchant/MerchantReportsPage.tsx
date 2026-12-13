import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  CalendarDays,
  Download,
  FileSpreadsheet,
  FileText,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { format, startOfDay, endOfDay, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import {
  buildReportRows,
  completedOrders,
  dailySeries,
  filterByPeriod,
  previousPeriodRange,
  summarizeWithItems,
} from '@/lib/report';
import { downloadCsv } from '@/lib/csv';
import { downloadXlsx } from '@/lib/xlsx';
import { formatCompactCurrency, formatCurrency, formatDateShort, formatNumber, percentChange } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

type PresetKey = '7' | '30' | 'month' | '90' | 'custom';

const presets: Array<{ key: PresetKey; label: string }> = [
  { key: '7', label: '7 Hari' },
  { key: '30', label: '30 Hari' },
  { key: 'month', label: 'Bulan Ini' },
  { key: '90', label: '90 Hari' },
];

const colors = ['#3157d5', '#e9b44c', '#16a34a', '#0e7490', '#dc2626'];

function dateInput(value: Date): string {
  return format(value, 'yyyy-MM-dd');
}

export function MerchantReportsPage() {
  useDocumentTitle('Laporan Penjualan');
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const orders = useAppStore((state) => state.orders);
  const orderItems = useAppStore((state) => state.orderItems);
  const products = useAppStore((state) => state.products);
  const merchant = merchantForUser(merchants, session?.userId);

  const [preset, setPreset] = useState<PresetKey>('30');
  const [from, setFrom] = useState(dateInput(new Date(Date.now() - 29 * 86_400_000)));
  const [to, setTo] = useState(dateInput(new Date()));
  const [topMetric, setTopMetric] = useState<'revenue' | 'qty'>('revenue');
  const [exporting, setExporting] = useState(false);

  const completed = useMemo(
    () => (merchant ? completedOrders(orders, merchant.id) : []),
    [orders, merchant],
  );

  const range = useMemo(() => {
    if (preset === 'custom') {
      return { from: parseISO(from), to: parseISO(to) };
    }
    if (preset === 'month') {
      const now = new Date();
      return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
    }
    const days = Number(preset);
    return { from: new Date(Date.now() - (days - 1) * 86_400_000), to: new Date() };
  }, [preset, from, to]);

  const filtered = useMemo(
    () => filterByPeriod(completed, startOfDay(range.from), endOfDay(range.to)),
    [completed, range],
  );
  const summary = summarizeWithItems(filtered, orderItems);
  const previous = useMemo(() => {
    const prev = previousPeriodRange(range.from, range.to);
    return filterByPeriod(completed, startOfDay(prev.from), endOfDay(prev.to));
  }, [completed, range]);
  const prevSummary = summarizeWithItems(previous, orderItems);

  const series = useMemo(
    () => dailySeries(filtered, startOfDay(range.from), endOfDay(range.to)),
    [filtered, range],
  );

  const topProducts = useMemo(() => {
    const ids = new Set(filtered.map((order) => order.id));
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const item of orderItems) {
      if (!ids.has(item.orderId)) continue;
      const current = map.get(item.productId) ?? { name: item.name, qty: 0, revenue: 0 };
      current.qty += item.qty;
      current.revenue += item.lineTotal;
      map.set(item.productId, current);
    }
    return [...map.entries()]
      .map(([id, value]) => ({ id, ...value }))
      .sort((a, b) => (topMetric === 'revenue' ? b.revenue - a.revenue : b.qty - a.qty))
      .slice(0, 8);
  }, [filtered, orderItems, topMetric]);

  const rows = useMemo(() => buildReportRows(filtered, orderItems), [filtered, orderItems]);
  const details = [...filtered].sort((a, b) => ((a.completedAt ?? a.createdAt) < (b.completedAt ?? b.createdAt) ? 1 : -1));

  const exportBase = `laporan-${merchant?.slug ?? 'toko'}-${format(range.from, 'yyyyMMdd')}-${format(range.to, 'yyyyMMdd')}`;

  const exportCsv = () => {
    const content: Array<Array<string | number>> = [
      ['Laporan Penjualan SIPAS-UMKM'],
      ['Toko', merchant?.storeName ?? ''],
      ['Periode', `${formatDateShort(range.from.toISOString())} - ${formatDateShort(range.to.toISOString())}`],
      ['Dasar perhitungan', 'Pesanan berstatus selesai (completedAt)'],
      [],
      ['Total Pendapatan', summary.revenue],
      ['Jumlah Transaksi', summary.transactions],
      ['Item Terjual', summary.itemsSold],
      ['Rata-rata Nilai Pesanan', summary.averageOrder],
      [],
      ['Invoice', 'Tanggal Selesai', 'Pembeli', 'WhatsApp', 'Produk', 'Qty', 'Subtotal', 'Diskon', 'Total'],
      ...rows.map((row) => [row.invoice, formatDateShort(row.date), row.customer, row.whatsapp, row.items, row.qty, row.subtotal, row.discount, row.total]),
    ];
    downloadCsv(`${exportBase}.csv`, content);
    toast.success('Laporan CSV diunduh.');
  };

  const exportXlsx = async () => {
    setExporting(true);
    try {
      const content: Array<Array<string | number>> = [
        ['Laporan Penjualan SIPAS-UMKM'],
        ['Toko', merchant?.storeName ?? ''],
        ['Periode', `${formatDateShort(range.from.toISOString())} - ${formatDateShort(range.to.toISOString())}`],
        ['Total Pendapatan', summary.revenue],
        ['Jumlah Transaksi', summary.transactions],
        ['Item Terjual', summary.itemsSold],
        ['Rata-rata Nilai Pesanan', summary.averageOrder],
        [],
        ['Invoice', 'Tanggal Selesai', 'Pembeli', 'WhatsApp', 'Produk', 'Qty', 'Subtotal', 'Diskon', 'Total'],
        ...rows.map((row) => [row.invoice, formatDateShort(row.date), row.customer, row.whatsapp, row.items, row.qty, row.subtotal, row.discount, row.total]),
      ];
      await downloadXlsx(`${exportBase}.xlsx`, 'Laporan', content);
      toast.success('Laporan Excel diunduh.');
    } catch {
      toast.error('Gagal membuat berkas Excel.');
    } finally {
      setExporting(false);
    }
  };

  if (!merchant) return null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Laporan Penjualan"
        description="Rekap pendapatan dari pesanan selesai. Unduh sebagai CSV atau Excel untuk arsip dan analisis."
        eyebrow={<Badge tone="muted"><BarChart3 className="size-3" /> Basis: pesanan selesai</Badge>}
        actions={
          <>
            <Button variant="outline" onClick={exportCsv}><FileText /> CSV</Button>
            <Button onClick={() => void exportXlsx()} loading={exporting}><FileSpreadsheet /> Excel</Button>
          </>
        }
      />

      <div className="rounded-xl border border-border bg-surface p-3">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="size-4 text-muted-foreground" />
          {presets.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPreset(item.key)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                preset === item.key ? 'border-primary bg-primary text-white' : 'border-border text-muted-foreground hover:text-navy'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPreset('custom')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              preset === 'custom' ? 'border-primary bg-primary text-white' : 'border-border text-muted-foreground hover:text-navy'
            }`}
          >
            Kustom
          </button>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <Input type="date" value={preset === 'custom' ? from : dateInput(range.from)} onChange={(event) => { setPreset('custom'); setFrom(event.target.value); }} className="h-9 w-auto text-xs" aria-label="Tanggal mulai" />
            <span className="text-xs text-muted-foreground">s.d.</span>
            <Input type="date" value={preset === 'custom' ? to : dateInput(range.to)} onChange={(event) => { setPreset('custom'); setTo(event.target.value); }} className="h-9 w-auto text-xs" aria-label="Tanggal akhir" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total Pendapatan" value={formatCurrency(summary.revenue)} icon={Wallet} tone="primary" trend={{ value: percentChange(summary.revenue, prevSummary.revenue), label: 'vs periode sebelumnya' }} />
        <StatCard label="Transaksi Selesai" value={formatNumber(summary.transactions)} icon={Receipt} tone="success" hint={`${prevSummary.transactions} periode lalu`} />
        <StatCard label="Item Terjual" value={formatNumber(summary.itemsSold)} icon={ShoppingBag} tone="accent" />
        <StatCard label="Rata-rata / Pesanan" value={formatCurrency(summary.averageOrder)} icon={TrendingUp} tone="navy" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-navy">Pendapatan Harian</p>
              <p className="text-[11px] text-muted-foreground">Periode {formatDateShort(range.from.toISOString())} – {formatDateShort(range.to.toISOString())}</p>
            </div>
            <Badge tone="muted">{formatCompactCurrency(summary.revenue)}</Badge>
          </div>
          <div className="mt-3 h-64">
            {series.length === 0 ? (
              <EmptyState icon={BarChart3} title="Belum ada data" description="Tidak ada pesanan selesai pada periode ini." className="py-10" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ left: 0, right: 4, top: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="reportFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3157d5" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#3157d5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(value / 1000)}k`} width={40} />
                  <Tooltip formatter={(value: number) => [formatCurrency(value), 'Pendapatan']} contentStyle={{ borderRadius: 10, borderColor: '#e3e8f4', fontSize: 12 }} />
                  <Area type="monotone" dataKey="revenue" stroke="#3157d5" strokeWidth={2} fill="url(#reportFill)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-navy">Transaksi per Hari</p>
            <Badge tone="muted">{formatNumber(summary.transactions)}</Badge>
          </div>
          <div className="mt-3 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ left: 0, right: 4, top: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
                <Tooltip formatter={(value: number) => [value, 'Transaksi']} contentStyle={{ borderRadius: 10, borderColor: '#e3e8f4', fontSize: 12 }} />
                <Bar dataKey="transactions" radius={[4, 4, 0, 0]} fill="#e9b44c" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-navy">Produk Terlaris</p>
            <Select value={topMetric} onChange={(event) => setTopMetric(event.target.value as typeof topMetric)} className="h-8 w-auto text-xs" aria-label="Metrik produk terlaris">
              <option value="revenue">Berdasarkan pendapatan</option>
              <option value="qty">Berdasarkan unit</option>
            </Select>
          </div>
          {topProducts.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">Belum ada penjualan.</p>
          ) : (
            <div className="mt-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical" margin={{ left: 4, right: 12, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#64708c' }} axisLine={false} tickLine={false} tickFormatter={(value) => topMetric === 'revenue' ? `${Math.round(value / 1000)}k` : String(value)} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10, fill: '#14213d' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value: number) => topMetric === 'revenue' ? formatCurrency(value) : `${value} unit`} contentStyle={{ borderRadius: 10, borderColor: '#e3e8f4', fontSize: 12 }} />
                  <Bar dataKey={topMetric} radius={[0, 4, 4, 0]}>
                    {topProducts.map((_, index) => (
                      <Cell key={index} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-navy">Rincian Produk</p>
            <Badge tone="muted">{topProducts.length} produk</Badge>
          </div>
          {topProducts.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">Belum ada data.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {topProducts.map((item, index) => (
                <li key={item.id} className="flex items-center gap-2.5 py-2">
                  <span className="flex size-6 items-center justify-center rounded bg-muted text-[10px] font-bold text-muted-foreground">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-navy">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground">{item.qty} unit · {products.find((product) => product.id === item.id)?.stock ?? 0} stok fisik</p>
                  </div>
                  <p className="text-xs font-bold text-navy">{formatCurrency(item.revenue)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-navy">Rincian Transaksi</p>
            <p className="text-[11px] text-muted-foreground">{details.length} pesanan selesai pada periode ini.</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={exportCsv}><Download /> CSV</Button>
            <Button size="sm" variant="outline" onClick={() => void exportXlsx()} disabled={exporting}><Download /> Excel</Button>
          </div>
        </div>
        {details.length === 0 ? (
          <EmptyState icon={Receipt} title="Belum ada transaksi" description="Pilih periode lain atau selesaikan pesanan terlebih dahulu." />
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Tanggal Selesai</TableHead>
                    <TableHead>Pembeli</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="text-right">Diskon</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {details.slice(0, 20).map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs font-semibold">{order.invoice}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDateShort(order.completedAt ?? order.createdAt)}</TableCell>
                      <TableCell className="text-xs">{order.customerName}</TableCell>
                      <TableCell className="text-right text-xs">{formatCurrency(order.subtotal)}</TableCell>
                      <TableCell className="text-right text-xs text-emerald-700">{order.discount > 0 ? `− ${formatCurrency(order.discount)}` : '-'}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(order.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <ul className="divide-y divide-border md:hidden">
              {details.slice(0, 20).map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-2 p-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-navy">{order.invoice}</p>
                    <p className="text-[11px] text-muted-foreground">{order.customerName} · {formatDateShort(order.completedAt ?? order.createdAt)}</p>
                  </div>
                  <p className="text-sm font-bold text-navy">{formatCurrency(order.total)}</p>
                </li>
              ))}
            </ul>
            {details.length > 20 ? (
              <p className="border-t border-border px-4 py-2 text-center text-[11px] text-muted-foreground">
                Menampilkan 20 dari {details.length} transaksi. Unduh berkas untuk data lengkap.
              </p>
            ) : null}
          </>
        )}
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
        <p className="font-semibold text-navy">Catatan metodologi</p>
        <p className="mt-1">
          Pendapatan dihitung dari pesanan berstatus <strong className="text-navy">Pesanan Selesai</strong> menggunakan
          tanggal <strong className="text-navy">completedAt</strong>. Pesanan batal, kedaluwarsa, atau belum selesai
          tidak dihitung. Sesuai implementasi sistem, reservasi stok berlaku <strong>24 jam</strong> (bukan 5 menit
          seperti pada salah satu catatan laporan) agar konsisten di seluruh modul.
        </p>
      </div>
    </div>
  );
}
