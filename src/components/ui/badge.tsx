import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap',
  {
    variants: {
      tone: {
        default: 'border-primary-100 bg-primary-50 text-primary',
        success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        warning: 'border-amber-200 bg-amber-50 text-amber-700',
        danger: 'border-red-200 bg-red-50 text-red-700',
        info: 'border-cyan-200 bg-cyan-50 text-cyan-700',
        muted: 'border-border bg-muted text-muted-foreground',
        accent: 'border-amber-200 bg-amber-100/70 text-amber-800',
        navy: 'border-navy/10 bg-navy text-white',
      },
      size: {
        default: '',
        lg: 'px-3 py-1 text-xs',
      },
    },
    defaultVariants: { tone: 'default', size: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone, size }), className)} {...props} />;
}
