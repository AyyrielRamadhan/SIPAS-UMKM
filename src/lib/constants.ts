import type {
  AuditLog,
  Category,
  ComplaintPriority,
  ComplaintStatus,
  MerchantStatus,
  OrderStatus,
  PaymentStatus,
  PromoType,
} from '@/types';

export const STORAGE_KEY = 'sipas-umkm-store-v1';
// Sesi login disimpan per tab agar beberapa akun dapat dipakai bersamaan.
export const SESSION_STORAGE_KEY = `${STORAGE_KEY}-session`;
export const STORE_VERSION = 2;
export const RESERVATION_HOURS = 24;
export const MAX_UPLOAD_MB = 2;

// Akun admin awal dibuat sekali saat data awal dibentuk. Aplikasi berjalan
// sepenuhnya di peramban, jadi hash ini bukan rahasia produksi.
export const BOOTSTRAP_ADMIN = {
  email: 'admin@sipas.id',
  phone: '081200000000',
  passwordHash: '$2b$10$e7SOcqxHMH.bfdxhSYVbnO6TCF8zQT9DfR4SGr6bLVTOUKLlLhDV2',
} as const;

export const PRODUCT_IMAGE_MAX_KB = 500;

export interface StatusMeta {
  label: string;
  tone: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'accent';
  description?: string;
  step?: number;
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  MENUNGGU_PEMBAYARAN: {
    label: 'Menunggu Pembayaran',
    tone: 'warning',
    description: 'Invoice terbit dan stok ditahan selama 24 jam.',
    step: 1,
  },
  PEMBAYARAN_BERHASIL: {
    label: 'Pembayaran Berhasil',
    tone: 'success',
    description: 'Bukti pembayaran telah diverifikasi. Struk digital diterbitkan.',
    step: 2,
  },
  PESANAN_DIBUAT: {
    label: 'Pesanan Dibuat',
    tone: 'info',
    description: 'Pesanan sedang disiapkan atau dikirim oleh toko.',
    step: 3,
  },
  PESANAN_SELESAI: {
    label: 'Pesanan Selesai',
    tone: 'success',
    description: 'Pesanan telah diterima pembeli dan masuk ke laporan penjualan.',
    step: 4,
  },
  DIBATALKAN: { label: 'Dibatalkan', tone: 'danger', description: 'Pesanan dibatalkan oleh pemilik toko.' },
  KEDALUWARSA: {
    label: 'Kedaluwarsa',
    tone: 'muted',
    description: 'Pembayaran tidak diselesaikan dalam 24 jam. Stok telah dilepas.',
  },
};

export const ORDER_FLOW: OrderStatus[] = [
  'MENUNGGU_PEMBAYARAN',
  'PEMBAYARAN_BERHASIL',
  'PESANAN_DIBUAT',
  'PESANAN_SELESAI',
];

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusMeta> = {
  BELUM_UNGGAH: { label: 'Belum Diunggah', tone: 'muted' },
  MENUNGGU_VERIFIKASI: { label: 'Menunggu Verifikasi', tone: 'warning' },
  DISETUJUI: { label: 'Disetujui', tone: 'success' },
  DITOLAK: { label: 'Ditolak', tone: 'danger' },
  KEDALUWARSA: { label: 'Kedaluwarsa', tone: 'muted' },
};

export const MERCHANT_STATUS_META: Record<MerchantStatus, StatusMeta> = {
  pending: { label: 'Menunggu Verifikasi', tone: 'warning' },
  verified: { label: 'Terverifikasi Aktif', tone: 'success' },
  rejected: { label: 'Ditolak', tone: 'danger' },
  suspended: { label: 'Dibekukan', tone: 'danger' },
};

export const COMPLAINT_STATUS_META: Record<ComplaintStatus, StatusMeta> = {
  open: { label: 'Terbuka', tone: 'warning' },
  waiting: { label: 'Menunggu Klarifikasi', tone: 'info' },
  resolved: { label: 'Selesai', tone: 'success' },
  rejected: { label: 'Ditolak', tone: 'danger' },
};

export const COMPLAINT_PRIORITY_META: Record<ComplaintPriority, StatusMeta> = {
  low: { label: 'Rendah', tone: 'muted' },
  medium: { label: 'Sedang', tone: 'info' },
  high: { label: 'Tinggi', tone: 'danger' },
};

export const PROMO_TYPE_LABEL: Record<PromoType, string> = {
  percentage: 'Persentase (%)',
  fixed: 'Nominal (Rp)',
};

export const DEFAULT_CATEGORIES: Array<Omit<Category, 'createdAt' | 'updatedAt'>> = [
  { id: 'cat_kuliner', name: 'Kuliner', slug: 'kuliner', description: 'Makanan, minuman, dan oleh-oleh khas.', isActive: true },
  { id: 'cat_fashion', name: 'Fashion', slug: 'fashion', description: 'Pakaian, sepatu, tas, dan aksesori.', isActive: true },
  { id: 'cat_kerajinan', name: 'Kerajinan', slug: 'kerajinan', description: 'Produk tangan, dekorasi, dan suvenir.', isActive: true },
  { id: 'cat_jasa', name: 'Jasa', slug: 'jasa', description: 'Layanan perawatan, desain, dan lainnya.', isActive: true },
  { id: 'cat_kecantikan', name: 'Kecantikan', slug: 'kecantikan', description: 'Perawatan kulit, kosmetik, dan aromaterapi.', isActive: true },
  { id: 'cat_pertanian', name: 'Pertanian', slug: 'pertanian', description: 'Hasil tani, tanaman, dan produk organik.', isActive: true },
];

export const PROVINCES = [
  'DI Yogyakarta',
  'Jawa Tengah',
  'Jawa Barat',
  'Jawa Timur',
  'DKI Jakarta',
  'Banten',
  'Bali',
  'Sumatera Utara',
  'Sumatera Barat',
  'Kalimantan Selatan',
  'Sulawesi Selatan',
  'Lainnya',
];

export const BANK_OPTIONS = ['BCA', 'BRI', 'BNI', 'Mandiri', 'BSI', 'CIMB Niaga', 'Permata'];
export const LEGALITY_OPTIONS = ['NIB', 'NPWP', 'SKU', 'Lainnya'] as const;

export const DEFAULT_PAGE_SIZE = 10;

export function newAuditLog(
  actorId: string,
  actorName: string,
  action: string,
  entity: string,
  entityId: string,
  description: string,
): AuditLog {
  return {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actorId,
    actorName,
    action,
    entity,
    entityId,
    description,
    createdAt: new Date().toISOString(),
  };
}

