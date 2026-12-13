import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound, LogIn, ShieldCheck, Store } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { loginSchema, type LoginValues } from '@/lib/validation';
import { DEMO_ACCOUNTS } from '@/lib/constants';
import { useAppStore } from '@/store';
import { useDocumentTitle } from '@/hooks';

export function LoginPage() {
  useDocumentTitle('Masuk');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const login = useAppStore((state) => state.login);
  const session = useAppStore((state) => state.session);
  const users = useAppStore((state) => state.users);
  const merchants = useAppStore((state) => state.merchants);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next');

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  useEffect(() => {
    if (!session) return;
    const target =
      nextPath ||
      (session.role === 'admin'
        ? '/admin'
        : merchants.find((merchant) => merchant.userId === session.userId)?.status === 'verified'
          ? '/merchant'
          : '/merchant/status');
    navigate(target, { replace: true });
  }, [session, nextPath, navigate, merchants]);

  if (session) return <Navigate to={session.role === 'admin' ? '/admin' : '/merchant'} replace />;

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

  const fillDemo = (kind: keyof typeof DEMO_ACCOUNTS) => {
    form.setValue('identifier', DEMO_ACCOUNTS[kind].email);
    form.setValue('password', DEMO_ACCOUNTS[kind].password);
    form.clearErrors();
    setError(null);
  };

  const accountCount = users.length;

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Autentikasi</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Masuk ke akun Anda</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Gunakan akun Pemilik UMKM atau Admin Platform. Pelanggan tidak perlu masuk untuk berbelanja.
      </p>

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {error ? <Alert variant="danger" title="Gagal masuk">{error}</Alert> : null}

        <Field label="Email atau Nomor WhatsApp" htmlFor="identifier" error={form.formState.errors.identifier?.message} required>
          <Input
            id="identifier"
            autoComplete="username"
            placeholder="merchant@sipas.demo atau 0812xxxxxxx"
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
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-navy"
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

      <div className="mt-7 rounded-xl border border-border bg-muted/40 p-4">
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-primary" />
          <p className="text-xs font-bold uppercase tracking-wider text-navy">Akun Demo</p>
          <span className="ml-auto text-[10px] text-muted-foreground">{accountCount} akun terdaftar</span>
        </div>
        <div className="mt-3 space-y-2">
          <button
            type="button"
            onClick={() => fillDemo('merchant')}
            className="flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-primary/40"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
              <Store className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-navy">Pemilik UMKM</span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {DEMO_ACCOUNTS.merchant.email} · {DEMO_ACCOUNTS.merchant.password}
              </span>
            </span>
            <span className="text-[11px] font-semibold text-primary">Gunakan</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('admin')}
            className="flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-primary/40"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <ShieldCheck className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-navy">Admin Platform</span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {DEMO_ACCOUNTS.admin.email} · {DEMO_ACCOUNTS.admin.password}
              </span>
            </span>
            <span className="text-[11px] font-semibold text-primary">Gunakan</span>
          </button>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          Kata sandi demo di-hash dengan bcrypt di peramban. Percobaan gagal 5 kali akan mengunci
          sementara selama 10 menit.
        </p>
      </div>
    </div>
  );
}
