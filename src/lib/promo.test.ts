import { describe, expect, it } from 'vitest';
import {
  calculateDiscount,
  countPromoUsage,
  findPromoByCode,
  getPromoStatus,
  validatePromo,
} from '@/lib/promo';
import type { PromoCode, PromoUsage } from '@/types';

const NOW = new Date('2026-06-13T10:00:00+07:00');

function promo(overrides: Partial<PromoCode> = {}): PromoCode {
  return {
    id: 'promo_1',
    merchantId: 'mch_1',
    code: 'HEMAT10',
    type: 'percentage',
    value: 10,
    minTransaction: 50_000,
    quota: 10,
    startDate: '2026-06-01T00:00:00+07:00',
    endDate: '2026-06-30T23:59:59+07:00',
    isActive: true,
    createdAt: '2026-06-01T00:00:00+07:00',
    updatedAt: '2026-06-01T00:00:00+07:00',
    ...overrides,
  };
}

function usage(promoId = 'promo_1'): PromoUsage {
  return {
    id: `usage_${Math.random()}`,
    promoId,
    orderId: 'order_1',
    merchantId: 'mch_1',
    discount: 5000,
    usedAt: '2026-06-02T10:00:00+07:00',
  };
}

describe('calculateDiscount', () => {
  it('menghitung persentase dan membulatkan ke bawah', () => {
    const result = calculateDiscount(55_555, promo({ value: 10 }));
    expect(result).toBe(5_555);
  });

  it('memakai nominal tetap', () => {
    expect(calculateDiscount(80_000, promo({ type: 'fixed', value: 15_000 }))).toBe(15_000);
  });

  it('tidak melebihi subtotal dan tidak negatif', () => {
    expect(calculateDiscount(10_000, promo({ type: 'fixed', value: 50_000 }))).toBe(10_000);
    expect(calculateDiscount(0, promo())).toBe(0);
    expect(calculateDiscount(-10, promo())).toBe(0);
  });
});

describe('validatePromo', () => {
  it('menerima promo aktif yang memenuhi syarat', () => {
    const result = validatePromo({ promo: promo(), subtotal: 100_000, usages: [], now: NOW });
    expect(result.ok).toBe(true);
    expect(result.code).toBe('OK');
    expect(result.discount).toBe(10_000);
  });

  it('menolak promo tanpa kode', () => {
    const result = validatePromo({ subtotal: 100_000, usages: [], now: NOW });
    expect(result).toMatchObject({ ok: false, code: 'NOT_FOUND', discount: 0 });
  });

  it('menolak promo nonaktif', () => {
    const result = validatePromo({ promo: promo({ isActive: false }), subtotal: 100_000, usages: [], now: NOW });
    expect(result).toMatchObject({ ok: false, code: 'INACTIVE' });
  });

  it('menolak promo yang belum mulai dan sudah berakhir', () => {
    const future = validatePromo({
      promo: promo({ startDate: '2026-07-01T00:00:00+07:00', endDate: '2026-07-31T23:59:59+07:00' }),
      subtotal: 100_000,
      usages: [],
      now: NOW,
    });
    expect(future).toMatchObject({ ok: false, code: 'NOT_STARTED' });

    const past = validatePromo({
      promo: promo({ startDate: '2026-05-01T00:00:00+07:00', endDate: '2026-05-31T23:59:59+07:00' }),
      subtotal: 100_000,
      usages: [],
      now: NOW,
    });
    expect(past).toMatchObject({ ok: false, code: 'EXPIRED' });
  });

  it('menolak saat kuota habis', () => {
    const result = validatePromo({
      promo: promo({ quota: 1 }),
      subtotal: 100_000,
      usages: [usage()],
      now: NOW,
    });
    expect(result).toMatchObject({ ok: false, code: 'QUOTA' });
  });

  it('menolak saat minimum transaksi belum terpenuhi', () => {
    const result = validatePromo({ promo: promo(), subtotal: 49_999, usages: [], now: NOW });
    expect(result).toMatchObject({ ok: false, code: 'MIN_TRANSACTION' });
  });

  it('menolak nilai promo tidak valid', () => {
    const percent = validatePromo({
      promo: promo({ value: 120 }),
      subtotal: 100_000,
      usages: [],
      now: NOW,
    });
    expect(percent).toMatchObject({ ok: false, code: 'INVALID' });

    const fixed = validatePromo({
      promo: promo({ type: 'fixed', value: 0 }),
      subtotal: 100_000,
      usages: [],
      now: NOW,
    });
    expect(fixed).toMatchObject({ ok: false, code: 'INVALID' });
  });
});

describe('promo helpers', () => {
  it('mencari kode tanpa memandang huruf besar/kecil dan toko', () => {
    const promos = [promo(), promo({ id: 'promo_2', merchantId: 'mch_2', code: 'TOKO2' })];
    expect(findPromoByCode(promos, 'mch_1', ' hemat10 ')?.id).toBe('promo_1');
    expect(findPromoByCode(promos, 'mch_2', 'HEMAT10')).toBeUndefined();
  });

  it('menghitung pemakaian hanya untuk promo terkait', () => {
    expect(countPromoUsage('promo_1', [usage(), usage('promo_2')])).toBe(1);
  });

  it('menentukan status promo', () => {
    expect(getPromoStatus(promo(), [], NOW)).toBe('active');
    expect(getPromoStatus(promo({ isActive: false }), [], NOW)).toBe('inactive');
    expect(
      getPromoStatus(promo({ startDate: '2026-07-01T00:00:00+07:00', endDate: '2026-07-31T23:59:59+07:00' }), [], NOW),
    ).toBe('scheduled');
    expect(
      getPromoStatus(promo({ startDate: '2026-05-01T00:00:00+07:00', endDate: '2026-05-31T23:59:59+07:00' }), [], NOW),
    ).toBe('expired');
    expect(getPromoStatus(promo({ quota: 1 }), [usage()], NOW)).toBe('quota');
  });
});
