import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat('id-ID', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

export function formatCompactCurrency(value: number): string {
  return `Rp ${compactFormatter.format(value)}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

export function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  try {
    return parseISO(value);
  } catch {
    return null;
  }
}

export function formatDate(value?: string | null): string {
  const date = parseDate(value);
  return date ? format(date, 'dd MMM yyyy', { locale: localeId }) : '—';
}

export function formatDateTime(value?: string | null): string {
  const date = parseDate(value);
  return date ? format(date, 'dd MMM yyyy, HH:mm', { locale: localeId }) : '—';
}

export function formatTime(value?: string | null): string {
  const date = parseDate(value);
  return date ? format(date, 'HH:mm', { locale: localeId }) : '—';
}

export function formatDateShort(value?: string | null): string {
  const date = parseDate(value);
  return date ? format(date, 'dd MMM', { locale: localeId }) : '—';
}

export function relativeTime(value?: string | null): string {
  const date = parseDate(value);
  if (!date) return '—';
  return formatDistanceToNow(date, { addSuffix: true, locale: localeId });
}

export function dayKey(value: string | Date): string {
  const date = typeof value === 'string' ? parseISO(value) : value;
  return format(date, 'yyyy-MM-dd');
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function onlyDigits(value: string): string {
  return value.replace(/\D+/g, '');
}

export function normalizePhone(value: string): string {
  const digits = onlyDigits(value);
  if (digits.startsWith('62')) return `0${digits.slice(2)}`;
  return digits;
}

export function formatPhone(value: string): string {
  const digits = normalizePhone(value);
  if (digits.length < 4) return value;
  return digits.replace(/(\d{4})(?=\d)/g, '$1-');
}

export function truncate(value: string, max = 80): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function sortBy<T>(items: T[], selector: (item: T) => string | number, direction: 'asc' | 'desc' = 'asc'): T[] {
  return [...items].sort((a, b) => {
    const left = selector(a);
    const right = selector(b);
    if (left < right) return direction === 'asc' ? -1 : 1;
    if (left > right) return direction === 'asc' ? 1 : -1;
    return 0;
  });
}

export function percentChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / previous) * 100;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
