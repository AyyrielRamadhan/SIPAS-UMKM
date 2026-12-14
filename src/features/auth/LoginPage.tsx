import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn, ShieldCheck, Store } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { loginSchema, type LoginValues } from '@/lib/validation';
import { PageFade } from '@/components/shared/motion';
import { useAppStore } from '@/store';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/lib/utils';

export function LoginPage() {
  useDocumentTitle('Masuk');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const login = useAppStore((state) => state.login);
  const logout = useAppStore((state) => state.logout);
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const nextPath = searchParams.get('next');
  const switchAccount = searchParams.get('switch') === '1';
  const switchHandled = useRef(false);
  const [roleTab, setRoleTab] = useState<'merchant' | 'admin'>(
    () => (searchParams.get('role') === 'admin' ? 'admin' : 'merchant'),
  );

  const selectRoleTab = (role: 'merchant' | 'admin') => {
    setRoleTab(role);
    const next = new URLSearchParams(searchParams);
    if (role === 'admin') next.set('role', 'admin');
    else next.delete('role');
    setSearchParams(next, { replace: true });
  };

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  useEffect(() => {
    if (!switchAccount || switchHandled.current) return;
    // Tab yang dibuka lewat duplikasi/tautan dapat mewarisi sesi tab lain.
    // Bersihkan hanya sesi tab ini sekali, agar dapat masuk dengan akun berbeda.
    switchHandled.current = true;
    logout();
  }, [switchAccount, logout]);

  useEffect(() => {
    if (!session || switchAccount) return;
    const target =
      nextPath ||
      (session.role === 'admin'
        ? '/admin'
        : merchants.find((merchant) => merchant.userId === session.userId)?.status === 'verified'
          ? '/merchant'
          : '/merchant/status');
    navigate(target, { replace: true });
  }, [session, switchAccount, nextPath, navigate, merchants]);

  if (session && !switchAccount) return <Navigate to={session.role === 'admin' ? '/admin' : '/merchant'} replace />;

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    setSubmitting(true);
    const result = await login(values.identifier, values.password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message ?? 'Gagal masuk.');
      return;
    }
    const user = result.data;
    const merchant = merchants.find((item) => item.userId === user?.id);
    toast.success(`Selamat datang, ${user?.name ?? 'Pengguna'}!`);
    const target =
      nextPath ||
      (user?.role === 'admin' ? '/admin' : merchant?.status === 'verified' ? '/merchant' : '/merchant/status');
    navigate(target, { replace: true });
  };

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Autentikasi</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Masuk ke akun Anda</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Gunakan akun Pemilik UMKM atau Admin Platform sesuai peran Anda. Pelanggan tidak perlu
        masuk untuk berbelanja.
      </p>

      {switchAccount ? (
        <Alert variant="info" className="mt-4" title="Tab ini siap untuk akun lain">
          Sesi tab lain tidak terpengaruh. Masuk dengan akun yang ingin dipakai khusus di tab ini.
        </Alert>
      ) : null}

      <div
        role="tablist"
        aria-label="Jenis akun"
        className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted/60 p-1"
      >
        <button
          type="button"
          role="tab"
          id="tab-merchant"
          aria-selected={roleTab === 'merchant'}
          aria-controls="login-role-hint"
          onClick={() => selectRoleTab('merchant')}
          className={cn(
            'inline-flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors',
            roleTab === 'merchant'
              ? 'bg-surface text-navy shadow-[0_1px_3px_rgb(20_33_61/0.12)]'
              : 'text-muted-foreground hover:text-navy',
          )}
        >
          <Store className="size-4" /> Pemilik UMKM
        </button>
        <button
          type="button"
          role="tab"
          id="tab-admin"
          aria-selected={roleTab === 'admin'}
          aria-controls="login-role-hint"
          onClick={() => selectRoleTab('admin')}
          className={cn(
            'inline-flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors',
            roleTab === 'admin'
              ? 'bg-surface text-navy shadow-[0_1px_3px_rgb(20_33_61/0.12)]'
              : 'text-muted-foreground hover:text-navy',
          )}
        >
          <ShieldCheck className="size-4" /> Admin
        </button>
      </div>

      <PageFade key={roleTab}>
        <p id="login-role-hint" role="tabpanel" aria-labelledby={roleTab === 'admin' ? 'tab-admin' : 'tab-merchant'} className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {roleTab === 'admin'
            ? 'Untuk Admin Platform: verifikasi toko, kelola kategori, dan tangani keluhan pelanggan.'
            : 'Untuk Pemilik UMKM: kelola produk, stok, promo, pesanan, dan laporan toko Anda.'}
        </p>
      </PageFade>

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {error ? <Alert variant="danger" title="Gagal masuk">{error}</Alert> : null}

        <Field label="Email atau Nomor WhatsApp" htmlFor="identifier" error={form.formState.errors.identifier?.message} required>
          <Input
            id="identifier"
            autoComplete="username"
            placeholder="nama@email.com atau 08xxxxxxxxxx"
            {...form.register('identifier')}
          />
        </Field>

        <Field label="Kata Sandi" htmlFor="password" error={form.formState.errors.password?.message} required>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              className="pr-11"
              {...form.register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-navy max-sm:size-11"
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

        <Button type="submit" className="w-full" loading={submitting}>
          <LogIn /> Masuk
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Belum punya akun toko?{' '}
          <Link to="/daftar" className="font-semibold text-primary hover:underline">
            Daftarkan UMKM Anda
          </Link>
        </p>
      </form>

      <div className="mt-7 rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
        Pelanggan tidak perlu membuat akun untuk berbelanja. Akun hanya diperlukan bagi pemilik
        toko dan admin platform. Percobaan masuk yang gagal lima kali akan mengunci akun sementara
        selama sepuluh menit.
      </div>
    </div>
  );
}
