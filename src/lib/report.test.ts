import { describe, expect, it } from 'vitest';
import {
  buildReportRows,
  completedOrders,
  dailySeries,
  filterByPeriod,
  monthlySeries,
  previousPeriodRange,
  summarizeOrders,
  summarizeWithItems,
} from '@/lib/report';
import type { Order, OrderItem } from '@/types';

function order(id: string, overrides: Partial<Order> = {}): Order {
  return {
    id,
    invoice: `INV-260613-000${id === 'o1' ? 1 : 2}`,
    merchantId: 'mch_1',
    customerName: 'Rina',
    customerWhatsapp: '081234567890',
    customerAddress: 'Jl. Contoh',
    subtotal: 100_000,
    discount: 10_000,
    total: 90_000,
    status: 'PESANAN_SELESAI',
    paymentStatus: 'DISETUJUI',
    createdAt: '2026-06-10T10:00:00+07:00',
    completedAt: '2026-06-11T09:00:00+07:00',
    expiresAt: '2026-06-11T10:00:00+07:00',
    events: [],
    ...overrides,
  };
}

function item(id: string, orderId: string, qty: number, lineTotal: number): OrderItem {
  return {
    id,
    orderId,
    productId: 'prd_1',
    name: 'Nasi Goreng',
    price: 25_000,
    qty,
    lineTotal,
    image: '',
  };
}

describe('summaries', () => {
  it('menjumlahkan pendapatan dan transaksi', () => {
    const summary = summarizeOrders([order('o1'), order('o2', { total: 45_000 })]);
    expect(summary).toMatchObject({ revenue: 135_000, transactions: 2, averageOrder: 67_500 });
  });

  it('menangani daftar kosong tanpa pembagian nol', () => {
    expect(summarizeOrders([])).toEqual({ revenue: 0, transactions: 0, itemsSold: 0, averageOrder: 0 });
  });

  it('menghitung item terjual dari pesanan yang disertakan', () => {
    const summary = summarizeWithItems(
      [order('o1')],
      [item('i1', 'o1', 2, 50_000), item('i2', 'o2', 99, 99_000)],
    );
    expect(summary.itemsSold).toBe(2);
  });
});

describe('completedOrders', () => {
  it('hanya mengambil pesanan selesai milik toko', () => {
    const orders = [
      order('o1'),
      order('o2', { status: 'PESANAN_DIBUAT' }),
      order('o3', { merchantId: 'mch_2' }),
    ];
    expect(completedOrders(orders, 'mch_1').map((entry) => entry.id)).toEqual(['o1']);
  });
});

describe('filterByPeriod', () => {
  it('memakai completedAt sebagai dasar tanggal', () => {
    const orders = [
      order('o1', { completedAt: '2026-06-11T09:00:00+07:00' }),
      order('o2', { completedAt: '2026-06-20T09:00:00+07:00' }),
    ];
    const filtered = filterByPeriod(
      orders,
      new Date('2026-06-10T00:00:00+07:00'),
      new Date('2026-06-12T23:59:59+07:00'),
    );
    expect(filtered.map((entry) => entry.id)).toEqual(['o1']);
  });

  it('mengembalikan semua data tanpa batas', () => {
    expect(filterByPeriod([order('o1'), order('o2')])).toHaveLength(2);
  });

  it('menghitung rentang periode sebelumnya dengan durasi sama', () => {
    const range = previousPeriodRange(new Date('2026-06-10T00:00:00+07:00'), new Date('2026-06-16T00:00:00+07:00'));
    expect(range.from.getDate()).toBe(3);
    expect(range.to.getDate()).toBe(8);
  });
});

describe('chart series', () => {
  it('membuat satu titik per hari pada rentang', () => {
    const series = dailySeries(
      [order('o1'), order('o2', { completedAt: '2026-06-13T10:00:00+07:00', total: 45_000 })],
      new Date('2026-06-11T00:00:00+07:00'),
      new Date('2026-06-13T23:59:59+07:00'),
    );
    expect(series).toHaveLength(3);
    expect(series[0]).toMatchObject({ key: '2026-06-11', revenue: 90_000, transactions: 1 });
    expect(series[2]).toMatchObject({ key: '2026-06-13', revenue: 45_000, transactions: 1 });
  });

  it('membuat enam titik bulanan', () => {
    const series = monthlySeries([order('o1')], 6, new Date('2026-06-30T12:00:00+07:00'));
    expect(series).toHaveLength(6);
    expect(series[series.length - 1].key).toBe('2026-06');
  });
});

describe('buildReportRows', () => {
  it('menggabungkan item pesanan menjadi baris laporan', () => {
    const rows = buildReportRows(
      [order('o1')],
      [item('i1', 'o1', 2, 50_000), item('i2', 'o1', 1, 25_000)],
    );
    expect(rows[0]).toMatchObject({
      invoice: 'INV-260613-0001',
      customer: 'Rina',
      qty: 3,
      subtotal: 100_000,
      discount: 10_000,
      total: 90_000,
      status: 'PESANAN_SELESAI',
    });
    expect(rows[0].items).toBe('Nasi Goreng x2, Nasi Goreng x1');
  });
});
