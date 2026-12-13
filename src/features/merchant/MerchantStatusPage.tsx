import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  LogOut,
  Mail,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Store,
  TriangleAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/ui/alert';
import { BrandLogo, DemoBadge } from '@/components/shared/brand';
import { MerchantStatusBadge } from '@/components/shared/status-badge';
import { useAppStore } from '@/store';
import { merchantForUser } from '@/store/selectors';
import { DEMO_ACCOUNTS } from '@/lib/constants';
import { formatDateTime } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks';

export function MerchantStatusPage() {
  useDocumentTitle('Status Pendaftaran');
  const navigate = useNavigate();
  const session = useAppStore((state) => state.session);
  const merchants = useAppStore((state) => state.merchants);
  const verifications = useAppStore((state) => state.verifications);
  const resubmitVerification = useAppStore((state) => state.resubmitVerification);
  const logout = useAppStore((state) => state.logout);
  const merchant = merchantForUser(merchants, session?.userId);

  useEffect(() => {
    if (merchant?.status === 'verified') navigate('/merchant', { replace: true });
  }, [merchant?.status, navigate]);

  if (!merchant) {
    return (
      <div className="container-app py-16">
        <div className="mx-auto max-w-md rounded-xl border border-border bg-surface p-6 text-center">
          <Store className="mx-auto size-8 text-primary" />
          <h1 className="mt-3 text-lg font-bold text-navy">Akun toko belum terhubung</h1>
          <p className="mt-1 text-sm text-muted-foreground">Daftarkan toko terlebih dahulu untuk memantau status verifikasi.</p>
          <Link to="/daftar"><Button className="mt-4">Daftarkan Toko</Button></Link>
        </div>
      </div>
    );
  }

  const history = verifications
    .filter((item) => item.merchantId === merchant.id)
    .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-border bg-surface">
        <div className="container-app flex h-16 items-center justify-between">
          <Link to="/"><BrandLogo compact /></Link>
          <div className="flex items-center gap-3">
            <DemoBadge />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                toast.success('Berhasil keluar.');
                navigate('/auth/login');
              }}
            >
              <LogOut /> Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="container-app py-10">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex items-start gap-4">
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                merchant.status === 'pending' ? 'bg-amber-50 text-amber-600' : merchant.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-red-50 text-red-600'
              }`}>
                {merchant.status === 'pending' ? <Clock className="size-6" /> : <ShieldAlert className="size-6" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status Pengajuan</p>
                  <MerchantStatusBadge status={merchant.status} />
                </div>
                <h1 className="mt-1 text-xl font-bold text-navy sm:text-2xl">{merchant.storeName}</h1>
                <p className="mt-0.5 text-xs text-muted-foreground">Pemilik: {merchant.ownerName} · Diajukan {formatDateTime(merchant.createdAt)}</p>
              </div>
            </div>

            {merchant.status === 'pending' ? (
              <Alert variant="warning" className="mt-5" title="Pengajuan sedang ditinjau admin">
                Tim Admin Platform akan memeriksa kelengkapan legalitas dan foto tempat usaha. Anda dapat
                masuk untuk memantau status, namun belum dapat menambah produk atau menerima pesanan.
              </Alert>
            ) : null}

            {merchant.status === 'rejected' ? (
              <Alert variant="danger" className="mt-5" title="Pengajuan verifikasi ditolak">
                {merchant.statusNote ?? 'Pengajuan belum memenuhi persyaratan.'}
                <p className="mt-1.5">Perbarui data melalui halaman profil (setelah diajukan ulang) atau hubungi admin untuk klarifikasi.</p>
              </Alert>
            ) : null}

            {merchant.status === 'suspended' ? (
              <Alert variant="danger" className="mt-5" title="Akun toko dibekukan">
                {merchant.suspendedReason ?? 'Akun dibekukan karena pelanggaran ketentuan platform.'}
                <p className="mt-1.5">Produk tidak tampil di katalog dan pesanan baru ditolak. Hubungi admin untuk pengajuan banding.</p>
              </Alert>
            ) : null}

            <div className="mt-5 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
              <p className="rounded-lg bg-muted/40 p-2.5">Legalitas: <strong className="text-navy">{merchant.legalityType} · {merchant.legalityNumber}</strong></p>
              <p className="rounded-lg bg-muted/40 p-2.5">Rekening: <strong className="text-navy">{merchant.payment.bankName} · {merchant.payment.accountNumber}</strong></p>
              <p className="rounded-lg bg-muted/40 p-2.5">Kota: <strong className="text-navy">{merchant.city}, {merchant.province}</strong></p>
              <p className="rounded-lg bg-muted/40 p-2.5">Kontak: <strong className="text-navy">{merchant.phone}</strong></p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {merchant.status === 'rejected' ? (
                <Button onClick={() => {
                  const result = resubmitVerification(merchant.id);
                  if (result.ok) toast.success(result.message ?? 'Pengajuan dikirim ulang.');
                  else toast.error(result.message ?? 'Gagal mengajukan ulang.');
                }}>
                  <RotateCcw /> Ajukan Ulang Verifikasi
                </Button>
              ) : null}
              <Link to={`/toko/${merchant.slug}`}>
                <Button variant="outline">Pratinjau Halaman Publik</Button>
              </Link>
              <a href={`mailto:admin@sipas.demo?subject=Status%20Verifikasi%20${encodeURIComponent(merchant.storeName)}`}>
                <Button variant="ghost"><Mail /> Hubungi Admin</Button>
              </a>
            </div>
          </div>

          {merchant.status === 'pending' ? (
            <div className="mt-4 rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                <p className="text-sm font-semibold text-navy">Ingin menguji alur verifikasi?</p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Masuk sebagai admin demo untuk menyetujui pengajuan ini, lalu masuk kembali sebagai pemilik toko.
              </p>
              <div className="mt-2 rounded-lg bg-muted/40 p-2.5 font-mono text-[11px] text-navy">
                {DEMO_ACCOUNTS.admin.email} · {DEMO_ACCOUNTS.admin.password}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  logout();
                  navigate('/auth/login');
                }}
              >
                Masuk sebagai Admin <ArrowRight />
              </Button>
            </div>
          ) : null}

          <div className="mt-4 rounded-xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold text-navy">Riwayat Pengajuan</p>
            {history.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">Belum ada riwayat.</p>
            ) : (
              <ol className="mt-3 space-y-3">
                {history.map((item) => (
                  <li key={item.id} className="flex items-start gap-3 text-xs">
                    <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${
                      item.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : item.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {item.status === 'approved' ? <BadgeCheck className="size-3.5" /> : item.status === 'rejected' ? <TriangleAlert className="size-3.5" /> : <Clock className="size-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-navy">
                        {item.status === 'approved' ? 'Disetujui' : item.status === 'rejected' ? 'Ditolak' : 'Menunggu tinjauan'}
                      </p>
                      <p className="text-muted-foreground">Diajukan {formatDateTime(item.submittedAt)}</p>
                      {item.reviewedAt ? <p className="text-muted-foreground">Ditinjau {formatDateTime(item.reviewedAt)} oleh {item.reviewerName ?? 'Admin'}</p> : null}
                      {item.note ? <p className="mt-1 leading-relaxed text-muted-foreground">{item.note}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="mt-4 flex justify-center">
            <Badge tone="muted"><BadgeCheck className="size-3" /> SIPAS-UMKM · Mode demonstrasi</Badge>
          </div>
        </div>
      </main>
    </div>
  );
}
