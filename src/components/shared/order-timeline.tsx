import { Check, CircleDot, Clock, X } from 'lucide-react';
import { ORDER_STATUS_META } from '@/lib/constants';
import { formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { OrderEvent } from '@/types';

const eventLabels: Record<string, string> = {
  MENUNGGU_PEMBAYARAN: 'Invoice diterbitkan',
  BUKTI_DIUNGGAH: 'Bukti pembayaran diunggah',
  PEMBAYARAN_BERHASIL: 'Pembayaran berhasil',
  PEMBAYARAN_DITOLAK: 'Bukti pembayaran ditolak',
  PESANAN_DIBUAT: 'Pesanan dibuat',
  PESANAN_SELESAI: 'Pesanan selesai',
  DIBATALKAN: 'Pesanan dibatalkan',
  KEDALUWARSA: 'Pesanan kedaluwarsa',
};

function isNegative(status: string): boolean {
  return status === 'DIBATALKAN' || status === 'KEDALUWARSA' || status === 'PEMBAYARAN_DITOLAK';
}

export function OrderTimeline({ events }: { events: OrderEvent[] }) {
  const ordered = [...events].sort((a, b) => (a.at > b.at ? 1 : -1));
  return (
    <ol className="relative space-y-4 pl-6 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-px before:bg-border">
      {ordered.map((event, index) => {
        const negative = isNegative(event.status);
        const latest = index === ordered.length - 1;
        const meta = ORDER_STATUS_META[event.status as keyof typeof ORDER_STATUS_META];
        return (
          <li key={`${event.at}-${event.status}-${index}`} className="relative">
            <span
              className={cn(
                'absolute -left-6 top-0.5 flex size-[19px] items-center justify-center rounded-full border-2 bg-surface',
                negative
                  ? 'border-danger text-danger'
                  : latest
                    ? 'border-primary bg-primary text-white'
                    : 'border-primary/40 text-primary',
              )}
            >
              {negative ? (
                <X className="size-2.5" />
              ) : latest ? (
                <Check className="size-2.5" />
              ) : (
                <CircleDot className="size-2.5" />
              )}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <p className={cn('text-sm font-semibold', negative ? 'text-danger' : 'text-navy')}>
                {eventLabels[event.status] ?? meta?.label ?? event.status}
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="size-3" />
                {formatDateTime(event.at)}
              </span>
            </div>
            {event.note ? <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{event.note}</p> : null}
            {event.actor ? <p className="mt-0.5 text-[11px] text-muted-foreground/80">oleh {event.actor}</p> : null}
          </li>
        );
      })}
    </ol>
  );
}

export function StepProgress({ step }: { step: number }) {
  const steps = [1, 2, 3, 4];
  return (
    <div className="flex items-center gap-1.5">
      {steps.map((value) => (
        <div key={value} className="flex flex-1 items-center gap-1.5">
          <div className="flex-1">
            <div
              className={cn(
                'h-1.5 rounded-full transition-colors',
                value <= step ? 'bg-primary' : 'bg-border',
              )}
            />
            <p
              className={cn(
                'mt-1.5 truncate text-[10px] font-medium',
                value <= step ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {['Bayar', 'Verifikasi', 'Diproses', 'Selesai'][value - 1]}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
