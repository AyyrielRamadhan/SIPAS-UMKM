import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, TicketPercent } from 'lucide-react';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, Input, Select } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { promoSchema, type PromoValues } from '@/lib/validation';
import { useAppStore } from '@/store';
import { formatCurrency } from '@/lib/utils';
import type { PromoCode } from '@/types';

function toDateInput(value: string): string {
  return format(parseISO(value), 'yyyy-MM-dd');
}

export function PromoFormDialog({
  open,
  onOpenChange,
  merchantId,
  promo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  merchantId: string;
  promo?: PromoCode | null;
}) {
  const addPromo = useAppStore((state) => state.addPromo);
  const updatePromo = useAppStore((state) => state.updatePromo);
  const isEdit = Boolean(promo);

  const form = useForm<PromoValues>({
    resolver: zodResolver(promoSchema),
    defaultValues: {
      code: '',
      type: 'percentage',
      value: 10,
      minTransaction: 50000,
      quota: 20,
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: format(new Date(Date.now() + 30 * 86_400_000), 'yyyy-MM-dd'),
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (promo) {
      form.reset({
        code: promo.code,
        type: promo.type,
        value: promo.value,
        minTransaction: promo.minTransaction,
        quota: promo.quota,
        startDate: toDateInput(promo.startDate),
        endDate: toDateInput(promo.endDate),
        isActive: promo.isActive,
      });
    } else {
      form.reset({
        code: '',
        type: 'percentage',
        value: 10,
        minTransaction: 50000,
        quota: 20,
        startDate: format(new Date(), 'yyyy-MM-dd'),
        endDate: format(new Date(Date.now() + 30 * 86_400_000), 'yyyy-MM-dd'),
        isActive: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, promo]);

  const type = form.watch('type');
  const value = form.watch('value');
  const isActive = form.watch('isActive');

  const submit = (values: PromoValues) => {
    const result = promo ? updatePromo(promo.id, values) : addPromo(merchantId, values);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menyimpan kode promo.');
      return;
    }
    toast.success(result.message ?? 'Kode promo disimpan.');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="md">
      <DialogHeader>
        <DialogTitle>{isEdit ? 'Ubah Kode Promo' : 'Buat Kode Promo'}</DialogTitle>
        <DialogDescription>Kode promo hanya berlaku untuk produk dari toko Anda.</DialogDescription>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <DialogBody className="space-y-4">
          <Field label="Kode Promo" htmlFor="promo-code" error={form.formState.errors.code?.message} required hint="Huruf dan angka, tanpa spasi. Contoh: HEMAT10.">
            <Input id="promo-code" placeholder="HEMAT10" className="font-mono uppercase tracking-wider" {...form.register('code')} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Jenis Potongan" htmlFor="promo-type" error={form.formState.errors.type?.message} required>
              <Select id="promo-type" {...form.register('type')}>
                <option value="percentage">Persentase (%)</option>
                <option value="fixed">Nominal (Rp)</option>
              </Select>
            </Field>
            <Field
              label={type === 'percentage' ? 'Besar Potongan (%)' : 'Besar Potongan (Rp)'}
              htmlFor="promo-value"
              error={form.formState.errors.value?.message}
              required
              hint={type === 'percentage' ? `Maksimal 100%. Contoh: 10% dari ${formatCurrency(50000)} = ${formatCurrency(5000)}.` : undefined}
            >
              <Input id="promo-value" type="number" min={1} max={type === 'percentage' ? 100 : undefined} step={type === 'percentage' ? 1 : 1000} {...form.register('value')} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Minimum Transaksi (Rp)" htmlFor="promo-min" error={form.formState.errors.minTransaction?.message} required>
              <Input id="promo-min" type="number" min={0} step={1000} {...form.register('minTransaction')} />
            </Field>
            <Field label="Kuota Pemakaian" htmlFor="promo-quota" error={form.formState.errors.quota?.message} required hint="Jumlah maksimal pemakaian kode.">
              <Input id="promo-quota" type="number" min={1} {...form.register('quota')} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tanggal Mulai" htmlFor="promo-start" error={form.formState.errors.startDate?.message} required>
              <Input id="promo-start" type="date" {...form.register('startDate')} />
            </Field>
            <Field label="Tanggal Berakhir" htmlFor="promo-end" error={form.formState.errors.endDate?.message} required>
              <Input id="promo-end" type="date" {...form.register('endDate')} />
            </Field>
          </div>

          {type === 'fixed' && Number(value) > 0 ? (
            <p className="rounded-lg bg-primary-50 px-3 py-2 text-[11px] text-primary">
              Potongan tetap {formatCurrency(Number(value) || 0)} per pesanan yang memenuhi minimum transaksi.
            </p>
          ) : null}

          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
            <div>
              <p className="text-sm font-semibold text-navy">Aktifkan promo</p>
              <p className="text-[11px] text-muted-foreground">Jika dinonaktifkan, kode tidak dapat dipakai pembeli.</p>
            </div>
            <Switch checked={isActive} onCheckedChange={(checked) => form.setValue('isActive', checked)} label="Status promo aktif" />
          </div>
        </DialogBody>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button type="submit" loading={form.formState.isSubmitting}>
            {isEdit ? <Save /> : <TicketPercent />}
            {isEdit ? 'Simpan Perubahan' : 'Buat Promo'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
