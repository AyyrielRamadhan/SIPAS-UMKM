import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Tags } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { categorySchema, type CategoryValues } from '@/lib/validation';
import { useAppStore } from '@/store';
import type { Category } from '@/types';

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
}) {
  const addCategory = useAppStore((state) => state.addCategory);
  const updateCategory = useAppStore((state) => state.updateCategory);
  const isEdit = Boolean(category);

  const form = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', isActive: true },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      name: category?.name ?? '',
      description: category?.description ?? '',
      isActive: category?.isActive ?? true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, category]);

  const isActive = form.watch('isActive');

  const submit = (values: CategoryValues) => {
    const result = category ? updateCategory(category.id, values) : addCategory(values);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menyimpan kategori.');
      return;
    }
    toast.success(result.message ?? 'Kategori disimpan.');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="sm">
      <DialogHeader>
        <DialogTitle>{isEdit ? 'Ubah Kategori' : 'Tambah Kategori'}</DialogTitle>
        <DialogDescription>Kategori dikelola admin dan digunakan seluruh toko untuk mengelompokkan produk.</DialogDescription>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <DialogBody className="space-y-4">
          <Field label="Nama Kategori" htmlFor="category-name" error={form.formState.errors.name?.message} required hint="Slug dibuat otomatis dari nama kategori.">
            <Input id="category-name" placeholder="Contoh: Kuliner" {...form.register('name')} />
          </Field>
          <Field label="Deskripsi" htmlFor="category-description" error={form.formState.errors.description?.message}>
            <Textarea id="category-description" placeholder="Penjelasan singkat jenis produk pada kategori ini." className="min-h-20" {...form.register('description')} />
          </Field>
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
            <div>
              <p className="text-sm font-semibold text-navy">Kategori aktif</p>
              <p className="text-[11px] text-muted-foreground">Kategori nonaktif tidak dapat dipilih untuk produk baru.</p>
            </div>
            <Switch checked={isActive} onCheckedChange={(value) => form.setValue('isActive', value)} label="Status kategori aktif" />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button type="submit" loading={form.formState.isSubmitting}>
            {isEdit ? <Save /> : <Tags />}
            {isEdit ? 'Simpan Perubahan' : 'Tambah Kategori'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
