import { addDays, addMonths, eachDayOfInterval, endOfDay, format, isWithinInterval, parseISO, startOfDay, startOfMonth, subDays, subMonths } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import type { Order, OrderItem } from '@/types';

export interface ReportSummary {
  revenue: number;
  transactions: number;
  itemsSold: number;
  averageOrder: number;
}

export interface SeriesPoint {
  key: string;
  label: string;
  revenue: number;
  transactions: number;
}

export interface ReportRow {
  invoice: string;
  date: string;
  customer: string;
  whatsapp: string;
  items: string;
  qty: number;
  subtotal: number;
  discount: number;
  total: number;
  status: string;
}

export function completedOrders(orders: Order[], merchantId: string): Order[] {
  return orders.filter((order) => order.merchantId === merchantId && order.status === 'PESANAN_SELESAI');
}

export function filterByPeriod(orders: Order[], from?: Date, to?: Date): Order[] {
  if (!from && !to) return orders;
  const start = from ? startOfDay(from) : new Date(0);
  const end = to ? endOfDay(to) : new Date(8.64e15);
  return orders.filter((order) => {
    const basis = order.completedAt ?? order.createdAt;
    const date = parseISO(basis);
    return isWithinInterval(date, { start, end });
  });
}

export function summarizeOrders(orders: Order[]): ReportSummary {
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const transactions = orders.length;
  return {
    revenue,
    transactions,
    itemsSold: 0,
    averageOrder: transactions === 0 ? 0 : Math.round(revenue / transactions),
  };
}

export function summarizeWithItems(orders: Order[], items: OrderItem[]): ReportSummary {
  const base = summarizeOrders(orders);
  const orderIds = new Set(orders.map((order) => order.id));
  const itemsSold = items.filter((item) => orderIds.has(item.orderId)).reduce((sum, item) => sum + item.qty, 0);
  return { ...base, itemsSold };
}

export function dailySeries(orders: Order[], from: Date, to: Date): SeriesPoint[] {
  const days = eachDayOfInterval({ start: startOfDay(from), end: endOfDay(to) });
  const map = new Map<string, { revenue: number; transactions: number }>();
  for (const day of days) {
    map.set(format(day, 'yyyy-MM-dd'), { revenue: 0, transactions: 0 });
  }
  for (const order of orders) {
    const date = parseISO(order.completedAt ?? order.createdAt);
    const key = format(date, 'yyyy-MM-dd');
    const bucket = map.get(key);
    if (!bucket) continue;
    bucket.revenue += order.total;
    bucket.transactions += 1;
  }
  return days.map((day) => {
    const key = format(day, 'yyyy-MM-dd');
    const bucket = map.get(key) ?? { revenue: 0, transactions: 0 };
    return { key, label: format(day, 'd MMM', { locale: localeId }), ...bucket };
  });
}

export function lastNDays(orders: Order[], days = 30, end: Date = new Date()): SeriesPoint[] {
  return dailySeries(orders, subDays(end, days - 1), end);
}

export function monthlySeries(orders: Order[], months = 6, end: Date = new Date()): SeriesPoint[] {
  const points: SeriesPoint[] = [];
  for (let index = months - 1; index >= 0; index -= 1) {
    const monthStart = startOfMonth(subMonths(end, index));
    const monthEnd = endOfDay(addDays(addMonths(monthStart, 1), -1));
    const monthOrders = orders.filter((order) => {
      const date = parseISO(order.completedAt ?? order.createdAt);
      return isWithinInterval(date, { start: monthStart, end: monthEnd });
    });
    points.push({
      key: format(monthStart, 'yyyy-MM'),
      label: format(monthStart, 'MMM yy', { locale: localeId }),
      revenue: monthOrders.reduce((sum, order) => sum + order.total, 0),
      transactions: monthOrders.length,
    });
  }
  return points;
}

export function previousPeriodRange(from: Date, to: Date): { from: Date; to: Date } {
  const duration = Math.max(1, Math.round((endOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000));
  return { from: subDays(from, duration), to: subDays(to, duration + 1) };
}

export function buildReportRows(orders: Order[], items: OrderItem[]): ReportRow[] {
  return orders.map((order) => {
    const orderItems = items.filter((item) => item.orderId === order.id);
    return {
      invoice: order.invoice,
      date: order.completedAt ?? order.createdAt,
      customer: order.customerName,
      whatsapp: order.customerWhatsapp,
      items: orderItems.map((item) => `${item.name} x${item.qty}`).join(', '),
      qty: orderItems.reduce((sum, item) => sum + item.qty, 0),
      subtotal: order.subtotal,
      discount: order.discount,
      total: order.total,
      status: order.status,
    };
  });
}

export function seriesTotals(points: SeriesPoint[]): { revenue: number; transactions: number } {
  return points.reduce(
    (acc, point) => ({ revenue: acc.revenue + point.revenue, transactions: acc.transactions + point.transactions }),
    { revenue: 0, transactions: 0 },
  );
}
