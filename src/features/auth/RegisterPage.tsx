import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Eye, EyeOff, Store } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { ImageUpload } from '@/components/shared/media';
import { registerSchema, type RegisterValues } from '@/lib/validation';
import { BANK_OPTIONS, LEGALITY_OPTIONS, PROVINCES } from '@/lib/constants';
import { useAppStore } from '@/store';
import { useDocumentTitle } from '@/hooks';

export function RegisterPage() {
  useDocumentTitle('Daftar Toko');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [agreed, setAgreed] = useState(false);
  const registerStore = useAppStore((state) => state.registerStore);
  const navigate = useNavigate();

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      ownerName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      storeName: '',
      address: '',
      city: '',
      province: 'DI Yogyakarta',
      postalCode: '',
      description: '',
      operatingHours: 'Senin–Sabtu, 08.00–20.00 WIB',
      legalityType: 'NIB',
      legalityNumber: '',
      storePhoto: '',
      bankName: 'BCA',
      accountNumber: '',
      accountHolder: '',
    },
  });

  const storePhoto = form.watch('storePhoto');

  const goNext = async () => {
    const fieldsByStep: Array<Array<keyof RegisterValues>> = [
      ['ownerName', 'email', 'phone', 'password', 'confirmPassword'],
      ['storeName', 'description', 'address', 'city', 'province', 'postalCode', 'operatingHours', 'legalityType', 'legalityNumber'],
      ['storePhoto', 'bankName', 'accountNumber', 'accountHolder'],
    ];
    const valid = await form.trigger(fieldsByStep[step - 1]);
    if (valid) setStep((value) => Math.min(3, value + 1));
  };

  const onSubmit = (values: RegisterValues) => {
    if (!agreed) {
      setError('Centang pernyataan bahwa data yang diisi benar sebelum mengirim pendaftaran.');
      return;
    }
    setError(null);
    setSubmitting(true);
    const result = registerStore({
      ownerName: values.ownerName,
      email: values.email,
      phone: values.phone,
      password: values.password,
      storeName: values.storeName,
      address: values.address,
      city: values.city,
      province: values.province,
      postalCode: values.postalCode,
      description: values.description,
      operatingHours: values.operatingHours,
      legalityType: values.legalityType,
      legalityNumber: values.legalityNumber,
      storePhoto: values.storePhoto,
      bankName: values.bankName,
      accountNumber: values.accountNumber,
      accountHolder: values.accountHolder,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message ?? 'Pendaftaran gagal.');
      return;
    }
    toast.success(result.message ?? 'Pendaftaran berhasil dikirim.');
    navigate('/auth/login?registered=1', { replace: true });
  };

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Registrasi UMKM</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Daftarkan toko Anda</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Isi data toko dengan lengkap. Pengajuan akan ditinjau Admin Platform sebelum toko tampil di katalog publik.
      </p>

      <div className="mt-5 flex items-center gap-2">
        {[1, 2, 3].map((value) => (
          <div key={value} className="flex flex-1 items-center gap-2">
            <div className="flex-1">
              <div className={`h-1.5 rounded-full ${value <= step ? 'bg-primary' : 'bg-border'}`} />
              <p className={`mt-1.5 text-[10px] font-semibold uppercase tracking-wide ${value <= step ? 'text-primary' : 'text-muted-foreground'}`}>
                {['Akun', 'Toko', 'Pembayaran'][value - 1]}
              </p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
        {error ? <Alert variant="danger" title="Pendaftaran belum dapat dikirim">{error}</Alert> : null}

        {step === 1 ? (
          <>
            <Field label="Nama Lengkap Pemilik" htmlFor="ownerName" error={form.formState.errors.ownerName?.message} required>
              <Input id="ownerName" placeholder="Contoh: Ayu Prameswari" {...form.register('ownerName')} />
            </Field>
            <Field label="Email" htmlFor="email" error={form.formState.errors.email?.message} required hint="Email digunakan untuk masuk ke dashboard.">
              <Input id="email" type="email" placeholder="nama@email.com" {...form.register('email')} />
            </Field>
            <Field label="Nomor WhatsApp" htmlFor="phone" error={form.formState.errors.phone?.message} required>
              <Input id="phone" inputMode="tel" placeholder="081234567890" {...form.register('phone')} />
            </Field>
            <Field label="Kata Sandi" htmlFor="password" error={form.formState.errors.password?.message} required hint="Minimal 8 karakter.">
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Buat kata sandi"
                  className="pr-11"
                  {...form.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-navy"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>
            <Field label="Konfirmasi Kata Sandi" htmlFor="confirmPassword" error={form.formState.errors.confirmPassword?.message} required>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Ulangi kata sandi"
                {...form.register('confirmPassword')}
              />
            </Field>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Field label="Nama Usaha / Toko" htmlFor="storeName" error={form.formState.errors.storeName?.message} required>
              <Input id="storeName" placeholder="Contoh: Dapur Berkah" {...form.register('storeName')} />
            </Field>
            <Field label="Deskripsi Toko" htmlFor="description" error={form.formState.errors.description?.message} required>
              <Textarea id="description" placeholder="Ceritakan produk unggulan dan keunikan toko Anda." {...form.register('description')} />
            </Field>
            <Field label="Alamat Lengkap" htmlFor="address" error={form.formState.errors.address?.message} required>
              <Textarea id="address" placeholder="Jalan, nomor, kelurahan, kecamatan" {...form.register('address')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kota / Kabupaten" htmlFor="city" error={form.formState.errors.city?.message} required>
                <Input id="city" placeholder="Sleman" {...form.register('city')} />
              </Field>
              <Field label="Kode Pos" htmlFor="postalCode" error={form.formState.errors.postalCode?.message} required>
                <Input id="postalCode" inputMode="numeric" placeholder="55284" maxLength={5} {...form.register('postalCode')} />
              </Field>
            </div>
            <Field label="Provinsi" htmlFor="province" error={form.formState.errors.province?.message} required>
              <Select id="province" {...form.register('province')}>
                {PROVINCES.map((province) => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </Select>
            </Field>
            <Field label="Jam Operasional" htmlFor="operatingHours" error={form.formState.errors.operatingHours?.message} required>
              <Input id="operatingHours" placeholder="Senin–Sabtu, 08.00–20.00 WIB" {...form.register('operatingHours')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Jenis Legalitas" htmlFor="legalityType" error={form.formState.errors.legalityType?.message} required>
                <Select id="legalityType" {...form.register('legalityType')}>
                  {LEGALITY_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Nomor Legalitas" htmlFor="legalityNumber" error={form.formState.errors.legalityNumber?.message} required>
                <Input id="legalityNumber" placeholder="NIB-2026-0012345" {...form.register('legalityNumber')} />
              </Field>
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Field label="Foto Tempat Usaha" error={form.formState.errors.storePhoto?.message} required>
              <ImageUpload
                value={storePhoto}
                onChange={(value) => form.setValue('storePhoto', value, { shouldValidate: true })}
                label="Unggah foto toko"
                hint="Foto etalase atau tempat usaha. JPG/PNG, maksimal 2 MB."
                aspect="wide"
              />
            </Field>
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-sm font-semibold text-navy">Rekening Pembayaran</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Pembeli akan mentransfer ke rekening ini. Data hanya simulasi.
              </p>
              <div className="mt-3 space-y-4">
                <Field label="Nama Bank" htmlFor="bankName" error={form.formState.errors.bankName?.message} required>
                  <Select id="bankName" {...form.register('bankName')}>
                    {BANK_OPTIONS.map((bank) => (
                      <option key={bank} value={bank}>{bank}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Nomor Rekening" htmlFor="accountNumber" error={form.formState.errors.accountNumber?.message} required>
                  <Input id="accountNumber" inputMode="numeric" placeholder="1234567890" {...form.register('accountNumber')} />
                </Field>
                <Field label="Nama Pemilik Rekening" htmlFor="accountHolder" error={form.formState.errors.accountHolder?.message} required>
                  <Input id="accountHolder" placeholder="Sesuai buku tabungan" {...form.register('accountHolder')} />
                </Field>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-3.5">
              <span className="mt-0.5">
                <Switch checked={agreed} onCheckedChange={setAgreed} label="Setuju pernyataan data benar" />
              </span>
              <span className="text-xs leading-relaxed text-muted-foreground">
                Saya menyatakan data dan dokumen yang diisi benar, serta memahami bahwa aplikasi ini
                merupakan demonstrasi akademik dan bukan layanan produksi.
              </span>
            </label>
          </>
        ) : null}

        <div className="flex items-center gap-2 pt-1">
          {step > 1 ? (
            <Button type="button" variant="outline" onClick={() => setStep((value) => value - 1)} className="flex-1">
              Kembali
            </Button>
          ) : null}
          {step < 3 ? (
            <Button type="button" onClick={() => void goNext()} className="flex-1">
              Lanjut
            </Button>
          ) : (
            <Button type="submit" loading={submitting} className="flex-1">
              <Store /> Kirim Pendaftaran
            </Button>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Sudah punya akun?{' '}
          <Link to="/auth/login" className="font-semibold text-primary hover:underline">
            Masuk di sini
          </Link>
        </p>

        <div className="flex items-start gap-2 rounded-lg bg-primary-50/70 p-3 text-[11px] leading-relaxed text-primary">
          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
          Setelah dikirim, akun berstatus <strong>Menunggu Verifikasi</strong>. Anda dapat masuk untuk
          memantau status pengajuan, namun produk baru dapat dijual setelah disetujui admin.
        </div>
      </form>
    </div>
  );
}
