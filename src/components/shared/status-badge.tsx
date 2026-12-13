import { Badge } from '@/components/ui/badge';
import {
  COMPLAINT_PRIORITY_META,
  COMPLAINT_STATUS_META,
  MERCHANT_STATUS_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '@/lib/constants';
import { getPromoStatus, type PromoStatus } from '@/lib/promo';
import type {
  ComplaintPriority,
  ComplaintStatus,
  MerchantStatus,
  OrderStatus,
  PaymentStatus,
  PromoCode,
  PromoUsage,
} from '@/types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function MerchantStatusBadge({ status }: { status: MerchantStatus }) {
  const meta = MERCHANT_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function ComplaintStatusBadge({ status }: { status: ComplaintStatus }) {
  const meta = COMPLAINT_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function ComplaintPriorityBadge({ priority }: { priority: ComplaintPriority }) {
  const meta = COMPLAINT_PRIORITY_META[priority];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

const promoStatusMeta: Record<PromoStatus, { label: string; tone: 'success' | 'warning' | 'muted' | 'danger' | 'info' }> = {
  active: { label: 'Aktif', tone: 'success' },
  scheduled: { label: 'Terjadwal', tone: 'info' },
  expired: { label: 'Kedaluwarsa', tone: 'muted' },
  inactive: { label: 'Nonaktif', tone: 'danger' },
  quota: { label: 'Kuota Habis', tone: 'warning' },
};

export function PromoStatusBadge({ promo, usages }: { promo: PromoCode; usages: PromoUsage[] }) {
  const status = getPromoStatus(promo, usages);
  const meta = promoStatusMeta[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
