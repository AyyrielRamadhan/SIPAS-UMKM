import { describe, expect, it } from 'vitest';
import {
  activeReservations,
  availableStock,
  availableStockMap,
  isHoldingStock,
  reservedQty,
  validateStockLines,
} from '@/lib/stock';
import type { Order, OrderItem, Product } from '@/types';

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prd_1',
    merchantId: 'mch_1',
    categoryId: 'cat_1',
    name: 'Nasi Goreng',
    description: 'Nasi goreng kampung',
    price: 25_000,
    stock: 10,
    minStock: 2,
    image: '',
    isActive: true,
    createdAt: '2026-06-01T00:00:00+07:00',
    updatedAt: '2026-06-01T00:00:00+07:00',
    ...overrides,
  };
}

function order(id: string, status: Order['status']): Order {
  return {
    id,
    invoice: `INV-260613-000${id === 'o1' ? 1 : 2}`,
    merchantId: 'mch_1',
    customerName: 'Pembeli',
    customerWhatsapp: '081234567890',
    customerAddress: 'Jl. Contoh No. 1',
    subtotal: 25_000,
    discount: 0,
    total: 25_000,
    status,
    paymentStatus: 'BELUM_UNGGAH',
    createdAt: '2026-06-13T10:00:00+07:00',
    expiresAt: '2026-06-14T10:00:00+07:00',
    events: [],
  };
}

function item(id: string, orderId: string, qty: number): OrderItem {
  return {
    id,
    orderId,
    productId: 'prd_1',
    name: 'Nasi Goreng',
    price: 25_000,
    qty,
    lineTotal: 25_000 * qty,
    image: '',
  };
}

describe('stock reservation', () => {
  it('hanya pesanan menunggu pembayaran yang menahan stok', () => {
    expect(isHoldingStock(order('o1', 'MENUNGGU_PEMBAYARAN'))).toBe(true);
    expect(isHoldingStock(order('o2', 'PEMBAYARAN_BERHASIL'))).toBe(false);
    expect(isHoldingStock(order('o3', 'KEDALUWARSA'))).toBe(false);

    const orders = [
      order('o1', 'MENUNGGU_PEMBAYARAN'),
      order('o2', 'PESANAN_SELESAI'),
    ];
    const items = [item('i1', 'o1', 3), item('i2', 'o2', 99)];
    expect(activeReservations(orders, items).get('prd_1')).toBe(3);
    expect(reservedQty('prd_1', orders, items)).toBe(3);
    expect(availableStock(product(), orders, items)).toBe(7);
  });

  it('stok tersedia tidak pernah negatif', () => {
    const orders = [order('o1', 'MENUNGGU_PEMBAYARAN')];
    const items = [item('i1', 'o1', 15)];
    expect(availableStock(product({ stock: 10 }), orders, items)).toBe(0);
  });

  it('membuat peta stok tersedia untuk semua produk', () => {
    const products = [product(), product({ id: 'prd_2', stock: 3 })];
    const orders = [order('o1', 'MENUNGGU_PEMBAYARAN')];
    const items = [item('i1', 'o1', 2)];
    const map = availableStockMap(products, orders, items);
    expect(map.get('prd_1')).toBe(8);
    expect(map.get('prd_2')).toBe(3);
  });
});

describe('validateStockLines', () => {
  const products = [product({ stock: 5 })];
  const orders: Order[] = [];
  const items: OrderItem[] = [];

  it('menerima permintaan yang mencukupi', () => {
    const result = validateStockLines([{ productId: 'prd_1', qty: 5 }], products, orders, items);
    expect(result.ok).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it('menolak permintaan melebihi stok', () => {
    const result = validateStockLines([{ productId: 'prd_1', qty: 6 }], products, orders, items);
    expect(result.ok).toBe(false);
    expect(result.issues[0]).toMatchObject({ productId: 'prd_1', requested: 6, available: 5 });
  });

  it('menolak produk tidak dikenal dan jumlah tidak positif', () => {
    const unknown = validateStockLines([{ productId: 'prd_x', qty: 1 }], products, orders, items);
    expect(unknown.ok).toBe(false);
    expect(unknown.issues[0].name).toBe('Produk tidak ditemukan');

    const zero = validateStockLines([{ productId: 'prd_1', qty: 0 }], products, orders, items);
    expect(zero.ok).toBe(false);
    expect(zero.issues[0].requested).toBe(0);
  });
});
