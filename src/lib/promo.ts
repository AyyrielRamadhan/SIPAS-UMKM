import type { PromoCode, PromoUsage } from '@/types';

export type PromoStatus = 'active' | 'scheduled' | 'expired' | 'inactive' | 'quota';

export type PromoErrorCode =
  | 'NOT_FOUND'
  | 'INACTIVE'
  | 'NOT_STARTED'
  | 'EXPIRED'
  | 'MIN_TRANSACTION'
  | 'QUOTA'
  | 'INVALID';

export interface PromoValidation {
  ok: boolean;
  code: PromoErrorCode | 'OK';
  message: string;
  discount: number;
  promo?: PromoCode;
}

export function countPromoUsage(promoId: string, usages: PromoUsage[]): number {
  return usages.filter((usage) => usage.promoId === promoId).length;
}

export function getPromoStatus(
  promo: PromoCode,
  usages: PromoUsage[],
  now: Date = new Date(),
): PromoStatus {
  if (!promo.isActive) return 'inactive';
  const start = new Date(promo.startDate);
  const end = new Date(promo.endDate);
  if (now < start) return 'scheduled';
  if (now > end) return 'expired';
  if (countPromoUsage(promo.id, usages) >= promo.quota) return 'quota';
  return 'active';
}

export function calculateDiscount(subtotal: number, promo: PromoCode): number {
  if (subtotal <= 0) return 0;
  const raw = promo.type === 'percentage' ? Math.floor((subtotal * promo.value) / 100) : Math.round(promo.value);
  return Math.max(0, Math.min(raw, subtotal));
}

export function findPromoByCode(
  promos: PromoCode[],
  merchantId: string,
  code: string,
): PromoCode | undefined {
  const normalized = code.trim().toUpperCase();
  return promos.find((promo) => promo.merchantId === merchantId && promo.code.toUpperCase() === normalized);
}

export function validatePromo(params: {
  promo?: PromoCode;
  subtotal: number;
  usages: PromoUsage[];
  now?: Date;
}): PromoValidation {
  const { promo, subtotal, usages } = params;
  const now = params.now ?? new Date();

  if (!promo) {
    return { ok: false, code: 'NOT_FOUND', message: 'Kode promo tidak ditemukan pada toko ini.', discount: 0 };
  }
  if (!promo.isActive) {
    return { ok: false, code: 'INACTIVE', message: 'Kode promo sudah dinonaktifkan oleh toko.', discount: 0, promo };
  }

  const start = new Date(promo.startDate);
  const end = new Date(promo.endDate);
  if (now < start) {
    return { ok: false, code: 'NOT_STARTED', message: 'Kode promo belum memasuki masa berlaku.', discount: 0, promo };
  }
  if (now > end) {
    return { ok: false, code: 'EXPIRED', message: 'Kode promo sudah kedaluwarsa.', discount: 0, promo };
  }
  if (countPromoUsage(promo.id, usages) >= promo.quota) {
    return { ok: false, code: 'QUOTA', message: 'Kuota pemakaian kode promo sudah habis.', discount: 0, promo };
  }
  if (subtotal < promo.minTransaction) {
    return {
      ok: false,
      code: 'MIN_TRANSACTION',
      message: `Minimal belanja untuk kode ini adalah ${new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      }).format(promo.minTransaction)}.`,
      discount: 0,
      promo,
    };
  }
  if (promo.type === 'percentage' && (promo.value <= 0 || promo.value > 100)) {
    return { ok: false, code: 'INVALID', message: 'Nilai persentase promo tidak valid.', discount: 0, promo };
  }
  if (promo.type === 'fixed' && promo.value <= 0) {
    return { ok: false, code: 'INVALID', message: 'Nilai potongan promo tidak valid.', discount: 0, promo };
  }

  return {
    ok: true,
    code: 'OK',
    message: 'Kode promo berhasil diterapkan.',
    discount: calculateDiscount(subtotal, promo),
    promo,
  };
}
