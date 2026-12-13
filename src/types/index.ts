export type Role = 'merchant' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export type MerchantStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

export interface PaymentInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qrisImage?: string;
}

export interface MerchantProfile {
  id: string;
  userId: string;
  storeName: string;
  slug: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  description: string;
  operatingHours: string;
  legalityType: 'NIB' | 'NPWP' | 'SKU' | 'Lainnya';
  legalityNumber: string;
  storePhoto: string;
  logo?: string;
  payment: PaymentInfo;
  status: MerchantStatus;
  statusNote?: string;
  suspendedReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MerchantVerification {
  id: string;
  merchantId: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedAt?: string;
  reviewedBy?: string;
  reviewerName?: string;
  note?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  merchantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  minStock: number;
  image: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PromoType = 'percentage' | 'fixed';

export interface PromoCode {
  id: string;
  merchantId: string;
  code: string;
  type: PromoType;
  value: number;
  minTransaction: number;
  quota: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PromoUsage {
  id: string;
  promoId: string;
  orderId: string;
  merchantId: string;
  discount: number;
  usedAt: string;
}

export type OrderStatus =
  | 'MENUNGGU_PEMBAYARAN'
  | 'PEMBAYARAN_BERHASIL'
  | 'PESANAN_DIBUAT'
  | 'PESANAN_SELESAI'
  | 'DIBATALKAN'
  | 'KEDALUWARSA';

export type PaymentStatus =
  | 'BELUM_UNGGAH'
  | 'MENUNGGU_VERIFIKASI'
  | 'DISETUJUI'
  | 'DITOLAK'
  | 'KEDALUWARSA';

export interface OrderEvent {
  at: string;
  status: string;
  note?: string;
  actor?: string;
}

export interface Order {
  id: string;
  invoice: string;
  merchantId: string;
  customerName: string;
  customerWhatsapp: string;
  customerAddress: string;
  subtotal: number;
  discount: number;
  total: number;
  promoId?: string;
  promoCode?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  expiresAt: string;
  paidAt?: string;
  processedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  rejectionReason?: string;
  events: OrderEvent[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  name: string;
  price: number;
  qty: number;
  lineTotal: number;
  image: string;
}

export interface Payment {
  id: string;
  orderId: string;
  method: 'transfer' | 'qris';
  proofImage: string;
  amount: number;
  status: PaymentStatus;
  uploadedAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
}

export type ComplaintStatus = 'open' | 'waiting' | 'resolved' | 'rejected';
export type ComplaintPriority = 'low' | 'medium' | 'high';

export interface Complaint {
  id: string;
  ticketNo: string;
  invoice?: string;
  merchantId?: string;
  reporterName: string;
  whatsapp: string;
  description: string;
  priority: ComplaintPriority;
  evidence?: string;
  status: ComplaintStatus;
  resolution?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface AppNotification {
  id: string;
  role: Role;
  recipientId?: string;
  type: 'order' | 'payment' | 'verification' | 'complaint' | 'system';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entity: string;
  entityId: string;
  description: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface Cart {
  merchantId: string | null;
  items: CartItem[];
  promoCode?: string;
}

export interface LoginAttempt {
  count: number;
  firstAt: number;
  lockedUntil?: number;
}

export interface Session {
  userId: string;
  role: Role;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  data?: T;
}

export interface RegisterStoreInput {
  ownerName: string;
  email: string;
  phone: string;
  password: string;
  storeName: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  description: string;
  operatingHours: string;
  legalityType: MerchantProfile['legalityType'];
  legalityNumber: string;
  storePhoto: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface CheckoutInput {
  customerName: string;
  customerWhatsapp: string;
  customerAddress: string;
  promoCode?: string;
}
