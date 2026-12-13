import type { Order, OrderItem, Product } from '@/types';

export interface StockLine {
  productId: string;
  qty: number;
}

export interface StockIssue {
  productId: string;
  name: string;
  requested: number;
  available: number;
}

/**
 * Hanya order berstatus Menunggu Pembayaran yang menahan stok.
 * Saat pembayaran disetujui, stok fisik dipotong dan status berubah,
 * sehingga tidak ada penghitungan ganda.
 */
export function isHoldingStock(order: Order): boolean {
  return order.status === 'MENUNGGU_PEMBAYARAN';
}

export function activeReservations(orders: Order[], orderItems: OrderItem[]): Map<string, number> {
  const holdingOrderIds = new Set(orders.filter(isHoldingStock).map((order) => order.id));
  const reserved = new Map<string, number>();
  for (const item of orderItems) {
    if (!holdingOrderIds.has(item.orderId)) continue;
    reserved.set(item.productId, (reserved.get(item.productId) ?? 0) + item.qty);
  }
  return reserved;
}

export function reservedQty(productId: string, orders: Order[], orderItems: OrderItem[]): number {
  return activeReservations(orders, orderItems).get(productId) ?? 0;
}

export function availableStock(product: Product, orders: Order[], orderItems: OrderItem[]): number {
  return Math.max(0, product.stock - reservedQty(product.id, orders, orderItems));
}

export function availableStockMap(
  products: Product[],
  orders: Order[],
  orderItems: OrderItem[],
): Map<string, number> {
  const reserved = activeReservations(orders, orderItems);
  const map = new Map<string, number>();
  for (const product of products) {
    map.set(product.id, Math.max(0, product.stock - (reserved.get(product.id) ?? 0)));
  }
  return map;
}

export function validateStockLines(
  lines: StockLine[],
  products: Product[],
  orders: Order[],
  orderItems: OrderItem[],
): { ok: boolean; issues: StockIssue[] } {
  const available = availableStockMap(products, orders, orderItems);
  const issues: StockIssue[] = [];

  for (const line of lines) {
    const product = products.find((item) => item.id === line.productId);
    if (!product) {
      issues.push({ productId: line.productId, name: 'Produk tidak ditemukan', requested: line.qty, available: 0 });
      continue;
    }
    const stock = available.get(product.id) ?? 0;
    if (line.qty <= 0) {
      issues.push({ productId: product.id, name: product.name, requested: line.qty, available: stock });
    } else if (line.qty > stock) {
      issues.push({ productId: product.id, name: product.name, requested: line.qty, available: stock });
    }
  }

  return { ok: issues.length === 0, issues };
}
