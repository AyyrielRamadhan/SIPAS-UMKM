import { describe, expect, it } from 'vitest';
import { generateInvoice, isInvoiceFormat, normalizeInvoice } from '@/lib/invoice';

describe('generateInvoice', () => {
  const date = new Date('2026-06-13T09:00:00+07:00');

  it('memulai dari urutan pertama', () => {
    expect(generateInvoice([], date)).toBe('INV-260613-0001');
  });

  it('melanjutkan urutan pada hari yang sama', () => {
    const existing = ['INV-260613-0001', 'INV-260613-0002'];
    expect(generateInvoice(existing, date)).toBe('INV-260613-0003');
  });

  it('memakai nomor kosong pertama bila ada celah', () => {
    expect(generateInvoice(['INV-260613-0001', 'INV-260613-0003'], date)).toBe('INV-260613-0004');
  });

  it('mengabaikan invoice dari tanggal lain', () => {
    expect(generateInvoice(['INV-260612-0009'], date)).toBe('INV-260613-0001');
  });
});

describe('invoice helpers', () => {
  it('memvalidasi format invoice', () => {
    expect(isInvoiceFormat('INV-260613-0001')).toBe(true);
    expect(isInvoiceFormat(' inv-260613-0021 ')).toBe(true);
    expect(isInvoiceFormat('INV-2606-0001')).toBe(false);
    expect(isInvoiceFormat('XXXX')).toBe(false);
  });

  it('menormalkan invoice menjadi huruf besar', () => {
    expect(normalizeInvoice(' inv-260613-0001 ')).toBe('INV-260613-0001');
  });
});
