import { useRef, useState } from 'react';
import { ImageOff, Loader2, Upload, X, ZoomIn } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogBody } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { compressImage, dataUrlSizeKb } from '@/lib/image';

export function SafeImage({
  src,
  alt,
  className,
  fallbackClassName,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gradient-to-br from-primary-50 via-muted to-amber-50 text-muted-foreground/60',
          className,
          fallbackClassName,
        )}
        aria-label={alt}
        role="img"
      >
        <ImageOff className="size-6" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn('object-cover', className)}
      onError={() => setFailed(true)}
    />
  );
}

export function ImageUpload({
  value,
  onChange,
  label = 'Unggah gambar',
  hint = 'Format JPG/PNG, maksimal 2 MB. Gambar dikompres otomatis.',
  aspect = 'square',
  maxKb = 500,
  maxWidth = 1000,
  quality = 0.82,
  disabled,
}: {
  value?: string;
  onChange: (dataUrl: string) => void;
  label?: string;
  hint?: string;
  aspect?: 'square' | 'video' | 'wide';
  maxKb?: number;
  maxWidth?: number;
  quality?: number;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  const aspectClass = aspect === 'square' ? 'aspect-square' : aspect === 'video' ? 'aspect-video' : 'aspect-[16/7]';

  const handleFile = async (file?: File) => {
    if (!file) return;
    setLoading(true);
    try {
      const compressed = await compressImage(file, { maxKb, maxWidth, quality });
      onChange(compressed);
      toast.success(`Gambar diunggah (${dataUrlSizeKb(compressed)} KB).`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal mengunggah gambar.');
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <div
        className={cn(
          'group relative w-full overflow-hidden rounded-xl border border-dashed border-border bg-muted/40 transition-colors',
          aspectClass,
          disabled ? 'opacity-60' : 'hover:border-primary/50',
        )}
      >
        {value ? (
          <>
            <img src={value} alt="Pratinjau" className="size-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-navy/50 opacity-0 transition-opacity group-hover:opacity-100">
              <Button type="button" size="sm" variant="outline" onClick={() => setLightbox(true)}>
                <ZoomIn /> Lihat
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => onChange('')}
                disabled={disabled}
              >
                <X /> Hapus
              </Button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || loading}
            className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center"
          >
            {loading ? (
              <Loader2 className="size-6 animate-spin text-primary" />
            ) : (
              <span className="flex size-11 items-center justify-center rounded-full bg-primary-50 text-primary">
                <Upload className="size-5" />
              </span>
            )}
            <span className="text-sm font-semibold text-navy">{label}</span>
            <span className="text-[11px] leading-relaxed text-muted-foreground">{hint}</span>
          </button>
        )}
        {loading && value ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : null}
      </div>

      {value ? (
        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>{dataUrlSizeKb(value)} KB · JPG</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || loading}
          >
            Ganti gambar
          </Button>
        </div>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />

      <Dialog open={lightbox} onOpenChange={setLightbox} size="lg">
        <DialogBody className="flex items-center justify-center p-3">
          {value ? <img src={value} alt="Pratinjau besar" className="max-h-[75dvh] w-auto rounded-lg" /> : null}
        </DialogBody>
      </Dialog>
    </div>
  );
}

export function ImageLightbox({
  src,
  alt,
  open,
  onOpenChange,
}: {
  src?: string;
  alt: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="xl">
      <DialogBody className="flex flex-col items-center gap-3 p-3">
        {src ? (
          <img src={src} alt={alt} className="max-h-[76dvh] w-auto rounded-lg border border-border" />
        ) : (
          <p className="py-10 text-sm text-muted-foreground">Gambar tidak tersedia.</p>
        )}
        <p className="text-xs text-muted-foreground">{alt}</p>
      </DialogBody>
    </Dialog>
  );
}
