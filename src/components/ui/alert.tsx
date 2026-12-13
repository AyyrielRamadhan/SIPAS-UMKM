import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

const styles = {
  info: { box: 'border-cyan-200 bg-cyan-50 text-cyan-900', icon: Info },
  success: { box: 'border-emerald-200 bg-emerald-50 text-emerald-900', icon: CheckCircle2 },
  warning: { box: 'border-amber-200 bg-amber-50 text-amber-900', icon: TriangleAlert },
  danger: { box: 'border-red-200 bg-red-50 text-red-900', icon: AlertCircle },
};

export function Alert({
  variant = 'info',
  title,
  children,
  className,
  action,
}: {
  variant?: keyof typeof styles;
  title?: string;
  children?: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  const config = styles[variant];
  const Icon = config.icon;
  return (
    <div className={cn('flex gap-3 rounded-xl border p-3.5 text-sm', config.box, className)} role="status">
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title ? 'mt-0.5' : '', 'leading-relaxed opacity-90')}>{children}</div> : null}
      </div>
      {action}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn('inline-block size-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary', className)}
      aria-label="Memuat"
    />
  );
}
