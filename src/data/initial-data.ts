import type {
  AppNotification,
  AuditLog,
  Category,
  Complaint,
  MerchantProfile,
  MerchantVerification,
  Order,
  OrderItem,
  Payment,
  Product,
  PromoCode,
  PromoUsage,
  User,
} from '@/types';
import { BOOTSTRAP_ADMIN, DEFAULT_CATEGORIES } from '@/lib/constants';

export interface InitialData {
  users: User[];
  merchants: MerchantProfile[];
  verifications: MerchantVerification[];
  categories: Category[];
  products: Product[];
  promos: PromoCode[];
  promoUsages: PromoUsage[];
  orders: Order[];
  orderItems: OrderItem[];
  payments: Payment[];
  complaints: Complaint[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
}

export function createInitialData(): InitialData {
  const now = new Date().toISOString();

  const categories: Category[] = DEFAULT_CATEGORIES.map((category) => ({
    ...category,
    createdAt: now,
    updatedAt: now,
  }));

  const users: User[] = [
    {
      id: 'usr_admin',
      name: 'Admin Platform',
      email: BOOTSTRAP_ADMIN.email,
      phone: BOOTSTRAP_ADMIN.phone,
      passwordHash: BOOTSTRAP_ADMIN.passwordHash,
      role: 'admin',
      createdAt: now,
    },
  ];

  return {
    users,
    merchants: [],
    verifications: [],
    categories,
    products: [],
    promos: [],
    promoUsages: [],
    orders: [],
    orderItems: [],
    payments: [],
    complaints: [],
    notifications: [],
    auditLogs: [],
  };
}
