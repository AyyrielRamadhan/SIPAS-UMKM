import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info, PackagePlus, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { ImageUpload } from '@/components/shared/media';
import { Switch } from '@/components/ui/switch';
import { productSchema, type ProductValues } from '@/lib/validation';
import { useAppStore } from '@/store';
import type { Product } from '@/types';

export function ProductFormDialog({
  open,
  onOpenChange,
  merchantId,
  product,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  merchantId: string;
  product?: Product | null;
}) {
  const categories = useAppStore((state) => state.categories);
  const addProduct = useAppStore((state) => state.addProduct);
  const updateProduct = useAppStore((state) => state.updateProduct);
  const isEdit = Boolean(product);

  const form = useForm<ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      categoryId: '',
      price: 0,
      stock: 0,
      minStock: 5,
      description: '',
      image: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (product) {
      form.reset({
        name: product.name,
        categoryId: product.categoryId,
        price: product.price,
        stock: product.stock,
        minStock: product.minStock,
        description: product.description,
        image: product.image,
        isActive: product.isActive,
      });
    } else {
      form.reset({
        name: '',
        categoryId: categories.find((category) => category.isActive)?.id ?? '',
        price: 0,
        stock: 0,
        minStock: 5,
        description: '',
        image: '',
        isActive: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product]);

  const image = form.watch('image');
  const isActive = form.watch('isActive');

  const submit = (values: ProductValues) => {
    const result = product ? updateProduct(product.id, values) : addProduct(merchantId, values);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menyimpan produk.');
      return;
    }
    toast.success(result.message ?? 'Produk disimpan.');
    onOpenChange(false);
  };

  const activeCategories = categories.filter((category) => category.isActive || category.id === product?.categoryId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="lg">
      <DialogHeader>
        <DialogTitle>{isEdit ? 'Ubah Produk' : 'Tambah Produk Baru'}</DialogTitle>
        <DialogDescription>
          {isEdit ? 'Perbarui informasi produk. Perubahan langsung tampil di katalog publik.' : 'Produk baru langsung tampil di katalog setelah disimpan.'}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <DialogBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
            <Field label="Foto Produk" error={form.formState.errors.image?.message} required>
              <ImageUpload
                value={image}
                onChange={(value) => form.setValue('image', value, { shouldValidate: true })}
                label="Unggah foto"
                hint="JPG/PNG, maks. 2 MB"
                aspect="square"
              />
            </Field>
            <div className="space-y-4">
              <Field label="Nama Produk" htmlFor="product-name" error={form.formState.errors.name?.message} required>
                <Input id="product-name" placeholder="Contoh: Nasi Goreng Kampung" {...form.register('name')} />
              </Field>
              <Field label="Kategori" htmlFor="product-category" error={form.formState.errors.categoryId?.message} required>
                <Select id="product-category" {...form.register('categoryId')}>
                  <option value="">Pilih kategori</option>
                  {activeCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Harga (Rp)" htmlFor="product-price" error={form.formState.errors.price?.message} required>
              <Input id="product-price" type="number" min={1} step={500} placeholder="25000" {...form.register('price')} />
            </Field>
            <Field label="Stok Fisik" htmlFor="product-stock" error={form.formState.errors.stock?.message} required hint="Stok aktual di toko.">
              <Input id="product-stock" type="number" min={0} step={1} placeholder="20" {...form.register('stock')} />
            </Field>
            <Field label="Stok Minimum" htmlFor="product-minstock" error={form.formState.errors.minStock?.message} required hint="Peringatan stok menipis.">
              <Input id="product-minstock" type="number" min={0} step={1} placeholder="5" {...form.register('minStock')} />
            </Field>
          </div>

          <Field label="Deskripsi Produk" htmlFor="product-description" error={form.formState.errors.description?.message} required>
            <Textarea id="product-description" placeholder="Jelaskan bahan, ukuran, porsi, atau keunggulan produk." className="min-h-28" {...form.register('description')} />
          </Field>

          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
            <div>
              <p className="text-sm font-semibold text-navy">Tampilkan di katalog</p>
              <p className="text-[11px] text-muted-foreground">Jika dinonaktifkan, produk tidak dapat dipesan tetapi riwayat tetap tersimpan.</p>
            </div>
            <Switch checked={isActive} onCheckedChange={(value) => form.setValue('isActive', value)} label="Status produk aktif" />
          </div>

          {product && product.stock > 0 ? (
            <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
              Stok fisik saat ini {product.stock} unit. Stok yang sedang ditahan pesanan aktif tidak akan berkurang kecuali pembayaran diverifikasi.
            </p>
          ) : null}
        </DialogBody>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button type="submit" loading={form.formState.isSubmitting}>
            {isEdit ? <Save /> : <PackagePlus />}
            {isEdit ? 'Simpan Perubahan' : 'Tambah Produk'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
