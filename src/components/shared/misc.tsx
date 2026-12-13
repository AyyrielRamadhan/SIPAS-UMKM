import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Copy, Minus, Plus, Search, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SafeImage } from '@/components/shared/media';
import { cn, formatCurrency, initials } from '@/lib/utils';
import type { Category, MerchantProfile, Product } from '@/types';

export function SearchInput({
  value,
  onChange,
  placeholder = 'Cari…',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-9"
        aria-label={placeholder}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Hapus pencarian"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-navy"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const windowStart = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, index) => windowStart + index).filter(
    (value) => value >= 1 && value <= totalPages,
  );
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
      <p className="text-xs text-muted-foreground">
        Halaman {page} dari {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon-sm" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Halaman sebelumnya">
          <ChevronLeft />
        </Button>
        {pages.map((value) => (
          <Button
            key={value}
            variant={value === page ? 'default' : 'ghost'}
            size="icon-sm"
            onClick={() => onChange(value)}
            className="text-xs"
          >
            {value}
          </Button>
        ))}
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}

export function QtyStepper({
  value,
  onChange,
  max,
  min = 1,
  disabled,
  size = 'default',
}: {
  value: number;
  onChange: (value: number) => void;
  max: number;
  min?: number;
  disabled?: boolean;
  size?: 'default' | 'sm';
}) {
  const buttonClass = size === 'sm' ? 'size-7' : 'size-9';
  return (
    <div className="inline-flex items-center rounded-lg border border-border bg-surface">
      <button
        type="button"
        className={cn('flex items-center justify-center text-muted-foreground transition-colors hover:text-navy disabled:opacity-40', buttonClass)}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Kurangi jumlah"
      >
        <Minus className="size-3.5" />
      </button>
      <span className={cn('text-center text-sm font-semibold tabular-nums', size === 'sm' ? 'w-7' : 'w-9')}>{value}</span>
      <button
        type="button"
        className={cn('flex items-center justify-center text-muted-foreground transition-colors hover:text-navy disabled:opacity-40', buttonClass)}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Tambah jumlah"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CopyButton({ value, label = 'Salin' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success('Disalin ke papan klip.');
    } catch {
      toast.error('Gagal menyalin. Salin manual dari teks.');
    }
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary-50"
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
      {copied ? 'Tersalin' : label}
    </button>
  );
}

export function Avatar({
  name,
  image,
  className,
}: {
  name: string;
  image?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-50 text-xs font-bold text-primary',
        className,
      )}
    >
      {image ? <img src={image} alt={name} className="size-full object-cover" /> : initials(name)}
    </span>
  );
}

export function ProductCard({
  product,
  category,
  merchant,
  available,
  onAdd,
  href,
  className,
}: {
  product: Product;
  category?: Category;
  merchant?: MerchantProfile;
  available: number;
  onAdd?: () => void;
  href?: string;
  className?: string;
}) {
  const outOfStock = available <= 0;

  return (
    <div
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-primary/35',
        className,
      )}
    >
      <Link to={href ?? `/produk/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        <SafeImage
          src={product.image}
          alt={product.name}
          className="size-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          {category ? <Badge>{category.name}</Badge> : null}
          {outOfStock ? <Badge tone="danger">Stok habis</Badge> : null}
        </div>
        {!product.isActive ? (
          <div className="absolute inset-0 flex items-center justify-center bg-navy/45">
            <Badge tone="navy">Nonaktif</Badge>
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={href ?? `/produk/${product.id}`}
          className="line-clamp-2 text-sm font-semibold leading-snug text-navy transition-colors hover:text-primary"
        >
          {product.name}
        </Link>
        {merchant ? (
          <Link
            to={`/toko/${merchant.slug}`}
            className="mt-1.5 inline-flex items-center gap-1.5 truncate text-[11px] text-muted-foreground transition-colors hover:text-primary"
          >
            <ShieldCheck className="size-3.5 text-primary" />
            {merchant.storeName}
          </Link>
        ) : null}
        <div className="mt-auto border-t border-border/50 pt-4">
          <p className="text-lg font-extrabold text-navy">{formatCurrency(product.price)}</p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className={cn('text-[11px]', outOfStock ? 'font-semibold text-danger' : 'text-muted-foreground')}>
              {outOfStock ? 'Stok habis' : `Tersedia ${available}`}
            </span>
            {onAdd ? (
              <button
                type="button"
                onClick={onAdd}
                disabled={outOfStock || !product.isActive}
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors max-sm:min-h-11',
                  outOfStock || !product.isActive
                    ? 'cursor-not-allowed bg-muted text-muted-foreground'
                    : 'bg-primary text-white hover:bg-primary-600',
                )}
                aria-label={`Tambah ${product.name} ke keranjang`}
              >
                <ShoppingBag className="size-3.5" />
                {outOfStock ? 'Habis' : 'Tambah'}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
