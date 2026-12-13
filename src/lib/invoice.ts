import { format } from 'date-fns';

/**
 * Nomor invoice unik dengan pola INV-YYMMDD-NNNN (counter harian).
 * Fungsi murni agar mudah diuji dan dipakai ulang.
 */
export function generateInvoice(existingInvoices: string[], date: Date = new Date()): string {
  const prefix = `INV-${format(date, 'yyMMdd')}-`;
  const used = new Set(existingInvoices);
  let sequence = 1;

  for (const invoice of existingInvoices) {
    if (!invoice.startsWith(prefix)) continue;
    const part = Number(invoice.slice(prefix.length));
    if (Number.isFinite(part) && part >= sequence) sequence = part + 1;
  }

  let invoice = `${prefix}${String(sequence).padStart(4, '0')}`;
  let guard = 0;
  while (used.has(invoice) && guard < 10000) {
    sequence += 1;
    invoice = `${prefix}${String(sequence).padStart(4, '0')}`;
    guard += 1;
  }
  return invoice;
}

export function isInvoiceFormat(value: string): boolean {
  return /^INV-\d{6}-\d{4,}$/.test(value.trim().toUpperCase());
}

export function normalizeInvoice(value: string): string {
  return value.trim().toUpperCase();
}
