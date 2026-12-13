import type {
  AppNotification,
  Category,
  Complaint,
  MerchantProfile,
  Order,
  OrderItem,
  Payment,
  Product,
  PromoCode,
  PromoUsage,
  Session,
  User,
} from '@/types';
import { availableStock } from '@/lib/stock';

export function merchantForUser(merchants: MerchantProfile[], userId?: string): MerchantProfile | undefined {
  if (!userId) return undefined;
  return merchants.find((merchant) => merchant.userId === userId);
}

export function merchantById(merchants: MerchantProfile[], merchantId?: string): MerchantProfile | undefined {
  if (!merchantId) return undefined;
  return merchants.find((merchant) => merchant.id === merchantId);
}

export function currentUser(users: User[], session: Session | null): User | undefined {
  if (!session) return undefined;
  return users.find((user) => user.id === session.userId);
}

export function productsForMerchant(products: Product[], merchantId?: string): Product[] {
  if (!merchantId) return [];
  return products.filter((product) => product.merchantId === merchantId);
}

export function categoryById(categories: Category[], categoryId?: string): Category | undefined {
  return categories.find((category) => category.id === categoryId);
}

export function categoryName(categories: Category[], categoryId?: string): string {
  return categoryById(categories, categoryId)?.name ?? 'Tanpa kategori';
}

export function orderItemsFor(orderItems: OrderItem[], orderId: string): OrderItem[] {
  return orderItems.filter((item) => item.orderId === orderId);
}

export function latestPayment(payments: Payment[], orderId: string): Payment | undefined {
  return payments
    .filter((payment) => payment.orderId === orderId)
    .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1))[0];
}

export function paymentHistory(payments: Payment[], orderId: string): Payment[] {
  return payments
    .filter((payment) => payment.orderId === orderId)
    .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
}

export function publicProducts(products: Product[], merchants: MerchantProfile[]): Product[] {
  return products.filter((product) => {
    if (!product.isActive) return false;
    const merchant = merchants.find((item) => item.id === product.merchantId);
    return merchant?.status === 'verified';
  });
}

export function notificationsFor(
  notifications: AppNotification[],
  role: Session['role'],
  recipientId?: string,
): AppNotification[] {
  return notifications
    .filter((notification) => {
      if (notification.role !== role) return false;
      if (role === 'admin') return true;
      return !notification.recipientId || notification.recipientId === recipientId;
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function unreadCount(
  notifications: AppNotification[],
  role: Session['role'],
  recipientId?: string,
): number {
  return notificationsFor(notifications, role, recipientId).filter((notification) => !notification.isRead).length;
}

export function merchantOrders(orders: Order[], merchantId?: string): Order[] {
  if (!merchantId) return [];
  return orders.filter((order) => order.merchantId === merchantId);
}

export function activePromoCount(promos: PromoCode[], merchantId?: string): number {
  if (!merchantId) return 0;
  const now = Date.now();
  return promos.filter(
    (promo) =>
      promo.merchantId === merchantId &&
      promo.isActive &&
      new Date(promo.startDate).getTime() <= now &&
      new Date(promo.endDate).getTime() >= now,
  ).length;
}

export function availableFor(product: Product, orders: Order[], orderItems: OrderItem[]): number {
  return availableStock(product, orders, orderItems);
}

export function merchantComplaints(complaints: Complaint[], merchantId?: string): Complaint[] {
  if (!merchantId) return [];
  return complaints.filter((complaint) => complaint.merchantId === merchantId);
}

export function hasPromoUsage(usages: PromoUsage[], promoId: string): boolean {
  return usages.some((usage) => usage.promoId === promoId);
}

export function productSalesCount(orderItems: OrderItem[], orders: Order[], productId: string): number {
  const paidOrDone = new Set(
    orders
      .filter((order) => ['PEMBAYARAN_BERHASIL', 'PESANAN_DIBUAT', 'PESANAN_SELESAI'].includes(order.status))
      .map((order) => order.id),
  );
  return orderItems
    .filter((item) => item.productId === productId && paidOrDone.has(item.orderId))
    .reduce((sum, item) => sum + item.qty, 0);
}
