import type { ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Variant = NonNullable<Parameters<typeof buttonVariants>[0]>;

export function LinkButton({
  to,
  variant,
  size,
  className,
  children,
  ...props
}: Variant & { to: string; className?: string; children: React.ReactNode } & Omit<
    ComponentProps<typeof Link>,
    'to' | 'className' | 'children'
  >) {
  return (
    <Link to={to} className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </Link>
  );
}
