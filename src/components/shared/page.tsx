import { ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Reveal } from '@/components/shared/motion';

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow ? <div className="mb-1.5">{eyebrow}</div> : null}
        <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  tone = 'primary',
  className,
  index = 0,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
  trend?: { value: number; label?: string };
  tone?: 'primary' | 'success' | 'accent' | 'navy' | 'danger';
  className?: string;
  index?: number;
}) {
  const reduce = useReducedMotion();
  const toneClasses = {
    primary: 'bg-primary-50 text-primary',
    success: 'bg-emerald-50 text-emerald-700',
    accent: 'bg-amber-50 text-amber-700',
    navy: 'bg-slate-100 text-navy',
    danger: 'bg-red-50 text-red-600',
  };
  const positive = (trend?.value ?? 0) >= 0;
  const Root = reduce ? 'div' : motion.div;
  return (
    <Root
      {...(reduce
        ? {}
        : {
            initial: { opacity: 0, y: 10 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const, delay: index * 0.06 },
          })}
      className={cn('rounded-xl border border-border bg-surface p-4 shadow-[0_1px_2px_rgb(20_33_61/0.04)]', className)}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span className={cn('flex size-9 items-center justify-center rounded-lg', toneClasses[tone])}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-navy">{value}</p>
      <div className="mt-1.5 flex items-center gap-2">
        {trend ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-[11px] font-semibold',
              positive ? 'text-emerald-700' : 'text-red-600',
            )}
          >
            {positive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {Math.abs(trend.value).toFixed(1)}%
          </span>
        ) : null}
        {hint ? <p className="text-[11px] text-muted-foreground">{hint}</p> : null}
      </div>
    </Root>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-navy">{title}</h3>
      {description ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
}) {
  return (
    <Reveal>
      <div
        className={cn(
          'flex flex-col gap-3',
          align === 'center' ? 'items-center text-center' : 'items-start text-left',
          action ? 'sm:flex-row sm:items-end sm:justify-between sm:text-left' : '',
        )}
      >
        <div className={cn('max-w-2xl', align === 'center' && !action ? 'mx-auto' : '')}>
          {eyebrow ? (
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
          ) : null}
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h2>
          {description ? <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </Reveal>
  );
}

export function TextLink({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      to={to}
      className={cn('inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline', className)}
    >
      {children}
      <ArrowUpRight className="size-3.5" />
    </Link>
  );
}
