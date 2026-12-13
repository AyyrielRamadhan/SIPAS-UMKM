import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-9', className)} role="img" aria-label="Logo SIPAS-UMKM">
      <defs>
        <linearGradient id="brandBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3157D5" />
          <stop offset="1" stopColor="#14213D" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#brandBg)" />
      <path d="M13.5 23.5h37l-3.4-8.2A4 4 0 0 0 43.4 13H20.6a4 4 0 0 0-3.7 2.3l-3.4 8.2Z" fill="#E9B44C" />
      <rect x="15" y="25.5" width="34" height="24" rx="4.5" fill="#fff" />
      <rect x="21" y="36" width="5.5" height="8" rx="1.6" fill="#3157D5" />
      <rect x="29.25" y="32" width="5.5" height="12" rx="1.6" fill="#3157D5" />
      <rect x="37.5" y="27.5" width="5.5" height="16.5" rx="1.6" fill="#3157D5" />
      <rect x="19" y="44.5" width="26" height="2.6" rx="1.3" fill="#E9B44C" />
    </svg>
  );
}

export function BrandLogo({
  className,
  subtitle = 'Sistem Informasi Pemasaran & Operasional UMKM',
  compact = false,
  inverted = false,
}: {
  className?: string;
  subtitle?: string;
  compact?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <BrandMark className={compact ? 'size-8' : 'size-10'} />
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            'font-extrabold leading-tight tracking-tight',
            compact ? 'text-sm' : 'text-base',
            inverted ? 'text-white' : 'text-navy',
          )}
        >
          SIPAS<span className="text-primary">-</span>UMKM
        </span>
        {!compact ? (
          <span
            className={cn(
              'mt-0.5 truncate text-[10px] font-medium leading-tight',
              inverted ? 'text-white/60' : 'text-muted-foreground',
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800',
        className,
      )}
      title="Aplikasi berjalan dalam mode demonstrasi akademik"
    >
      <span className="size-1.5 rounded-full bg-amber-500" />
      Mode Demo
    </span>
  );
}
