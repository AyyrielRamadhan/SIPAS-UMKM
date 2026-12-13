import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck, Building2, CreditCard, MapPin, QrCode, Save, ShieldCheck, Store } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { PageHeader } from '@/components/shared/page';
import { ImageUpload } from '@/components/shared/media';
import { MerchantStatusBadge } from '@/components/shared/status-badge';
import { profileSchema, type ProfileValues } from '@/lib/validation';
import { BANK_OPTIONS, LEGALITY_OPTIONS, PROVINCES } from '@/lib/constants';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import { formatDateTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

export function MerchantProfilePage() {
  useDocumentTitle('Profil Toko');
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const users = useAppStore((state) => state.users);
  const verifications = useAppStore((state) => state.verifications);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const merchant = merchantForUser(merchants, session?.userId);
  const user = users.find((item) => item.id === session?.userId);
  const [saving, setSaving] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      storeName: '',
      ownerName: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      province: 'DI Yogyakarta',
      postalCode: '',
      description: '',
      operatingHours: '',
      legalityType: 'NIB',
      legalityNumber: '',
      bankName: 'BCA',
      accountNumber: '',
      accountHolder: '',
      storePhoto: '',
      qrisImage: '',
    },
  });

  useEffect(() => {
    if (!merchant) return;
    form.reset({
      storeName: merchant.storeName,
      ownerName: merchant.ownerName,
      phone: merchant.phone,
      email: merchant.email,
      address: merchant.address,
      city: merchant.city,
      province: merchant.province,
      postalCode: merchant.postalCode,
      description: merchant.description,
      operatingHours: merchant.operatingHours,
      legalityType: merchant.legalityType,
      legalityNumber: merchant.legalityNumber,
      bankName: merchant.payment.bankName,
      accountNumber: merchant.payment.accountNumber,
      accountHolder: merchant.payment.accountHolder,
      storePhoto: merchant.storePhoto,
      qrisImage: merchant.payment.qrisImage ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merchant?.id]);

  if (!merchant) return null;

  const storePhoto = form.watch('storePhoto');
  const qrisImage = form.watch('qrisImage');
  const history = verifications.filter((item) => item.merchantId === merchant.id).sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));

  const submit = (values: ProfileValues) => {
    setSaving(true);
    const result = updateProfile(merchant.id, values);
    setSaving(false);
    if (!result.ok) {
      toast.error(result.message ?? 'Gagal menyimpan profil.');
      return;
    }
    toast.success(result.message ?? 'Profil toko diperbarui.');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Profil Toko"
        description="Informasi ini tampil di halaman publik toko dan digunakan saat pembeli melakukan pembayaran."
        eyebrow={<div className="flex items-center gap-2"><MerchantStatusBadge status={merchant.status} /><Badge tone="muted"><BadgeCheck className="size-3" /> {merchant.slug}</Badge></div>}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <Store className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Informasi Toko</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-[180px_1fr]">
              <Field label="Foto Tempat Usaha" error={form.formState.errors.storePhoto?.message} required>
                <ImageUpload
                  value={storePhoto}
                  onChange={(value) => form.setValue('storePhoto', value, { shouldValidate: true })}
                  label="Ganti foto"
                  hint="JPG/PNG, maks. 2 MB"
                  aspect="square"
                />
              </Field>
              <div className="space-y-4">
                <Field label="Nama Usaha" htmlFor="storeName" error={form.formState.errors.storeName?.message} required>
                  <Input id="storeName" {...form.register('storeName')} />
                </Field>
                <Field label="Nama Pemilik" htmlFor="ownerName" error={form.formState.errors.ownerName?.message} required>
                  <Input id="ownerName" {...form.register('ownerName')} />
                </Field>
                <Field label="Deskripsi" htmlFor="description" error={form.formState.errors.description?.message} required>
                  <Textarea id="description" className="min-h-24" {...form.register('description')} />
                </Field>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Alamat & Kontak</h2>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Alamat Lengkap" htmlFor="address" error={form.formState.errors.address?.message} required>
                <Textarea id="address" {...form.register('address')} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Kota / Kabupaten" htmlFor="city" error={form.formState.errors.city?.message} required>
                  <Input id="city" {...form.register('city')} />
                </Field>
                <Field label="Provinsi" htmlFor="province" error={form.formState.errors.province?.message} required>
                  <Select id="province" {...form.register('province')}>
                    {PROVINCES.map((province) => <option key={province} value={province}>{province}</option>)}
                  </Select>
                </Field>
                <Field label="Kode Pos" htmlFor="postalCode" error={form.formState.errors.postalCode?.message} required>
                  <Input id="postalCode" inputMode="numeric" maxLength={5} {...form.register('postalCode')} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Nomor WhatsApp" htmlFor="phone" error={form.formState.errors.phone?.message} required>
                  <Input id="phone" inputMode="tel" {...form.register('phone')} />
                </Field>
                <Field label="Email" htmlFor="email" error={form.formState.errors.email?.message} required>
                  <Input id="email" type="email" {...form.register('email')} />
                </Field>
                <Field label="Jam Operasional" htmlFor="operatingHours" error={form.formState.errors.operatingHours?.message} required>
                  <Input id="operatingHours" {...form.register('operatingHours')} />
                </Field>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Legalitas Usaha</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Jenis Legalitas" htmlFor="legalityType" error={form.formState.errors.legalityType?.message} required>
                <Select id="legalityType" {...form.register('legalityType')}>
                  {LEGALITY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                </Select>
              </Field>
              <Field label="Nomor Legalitas" htmlFor="legalityNumber" error={form.formState.errors.legalityNumber?.message} required>
                <Input id="legalityNumber" {...form.register('legalityNumber')} />
              </Field>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <CreditCard className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-navy">Rekening & QRIS</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Field label="Nama Bank" htmlFor="bankName" error={form.formState.errors.bankName?.message} required>
                <Select id="bankName" {...form.register('bankName')}>
                  {BANK_OPTIONS.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                </Select>
              </Field>
              <Field label="Nomor Rekening" htmlFor="accountNumber" error={form.formState.errors.accountNumber?.message} required>
                <Input id="accountNumber" inputMode="numeric" {...form.register('accountNumber')} />
              </Field>
              <Field label="Nama Pemilik" htmlFor="accountHolder" error={form.formState.errors.accountHolder?.message} required>
                <Input id="accountHolder" {...form.register('accountHolder')} />
              </Field>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-[180px_1fr]">
              <Field label="Gambar QRIS (opsional)">
                <ImageUpload
                  value={qrisImage}
                  onChange={(value) => form.setValue('qrisImage', value)}
                  label="Unggah QRIS"
                  hint="Gunakan gambar QRIS simulasi."
                  aspect="square"
                  maxKb={400}
                />
              </Field>
              <div className="rounded-xl border border-dashed border-border bg-muted/30 p-3 text-[11px] leading-relaxed text-muted-foreground">
                <p className="flex items-center gap-1.5 font-semibold text-navy"><QrCode className="size-3.5 text-primary" /> QRIS simulasi</p>
                <p className="mt-1">
                  Pembeli dapat memilih transfer bank atau QRIS. Aplikasi ini tidak terhubung ke penyedia
                  pembayaran mana pun; verifikasi tetap dilakukan manual oleh pemilik toko.
                </p>
              </div>
            </div>
          </section>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => form.reset()}>Batalkan Perubahan</Button>
            <Button type="submit" loading={saving}><Save /> Simpan Profil</Button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" />
              <p className="text-sm font-semibold text-navy">Status Akun</p>
            </div>
            <div className="mt-2"><MerchantStatusBadge status={merchant.status} /></div>
            <dl className="mt-3 space-y-1.5 text-[11px]">
              <div className="flex justify-between gap-2"><dt className="text-muted-foreground">ID Toko</dt><dd className="font-mono text-navy">{merchant.id}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Akun</dt><dd className="text-navy">{user?.email}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Terdaftar</dt><dd className="text-navy">{formatDateTime(merchant.createdAt)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Diperbarui</dt><dd className="text-navy">{formatDateTime(merchant.updatedAt)}</dd></div>
            </dl>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold text-navy">Riwayat Verifikasi</p>
            {history.length === 0 ? (
              <p className="mt-2 text-[11px] text-muted-foreground">Belum ada riwayat.</p>
            ) : (
              <ol className="mt-2 space-y-2.5">
                {history.map((item) => (
                  <li key={item.id} className="text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={item.status === 'approved' ? 'success' : item.status === 'rejected' ? 'danger' : 'warning'}>
                        {item.status === 'approved' ? 'Disetujui' : item.status === 'rejected' ? 'Ditolak' : 'Menunggu'}
                      </Badge>
                      <span className="text-muted-foreground">{formatDateTime(item.submittedAt)}</span>
                    </div>
                    {item.note ? <p className="mt-1 leading-relaxed text-muted-foreground">{item.note}</p> : null}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <Alert variant="info">
            Perubahan profil langsung tampil di halaman publik. Admin dapat membekukan toko jika ditemukan pelanggaran.
          </Alert>
        </aside>
      </div>
    </div>
  );
}
