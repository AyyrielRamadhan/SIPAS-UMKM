import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/shared/brand';
import { PageFade } from '@/components/shared/motion';
import { Avatar } from '@/components/shared/misc';
import { NotificationBell } from '@/components/shared/notification-bell';
import { useAppStore } from '@/store';
import { currentUser, merchantForUser } from '@/store/selectors';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { Session } from '@/types';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
}

export function DashboardShell({
  navItems,
  roleLabel,
  subtitle,
  children,
}: {
  navItems: NavItem[];
  roleLabel: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const session = useAppStore((state) => state.session);
  const users = useAppStore((state) => state.users);
  const merchants = useAppStore((state) => state.merchants);
  const logout = useAppStore((state) => state.logout);

  const user = currentUser(users, session);
  const merchant = merchantForUser(merchants, session?.userId);
  const role = (session?.role ?? 'merchant') as Session['role'];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    toast.success('Berhasil keluar.');
  };

  const switchAccountHref = `${import.meta.env.BASE_URL}#/auth/login?switch=1`;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <BrandLogo compact subtitle={subtitle} />
        <button
          type="button"
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup menu"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="px-4 pt-4">
        <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
          {roleLabel}
        </span>
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-navy',
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn('size-[18px] shrink-0', isActive ? 'text-white' : 'text-muted-foreground group-hover:text-navy')} />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge ? (
                  <span
                    className={cn(
                      'flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                      isActive ? 'bg-white/20 text-white' : 'bg-danger/10 text-danger',
                    )}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <a
          href={switchAccountHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-2 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-border px-2 py-2 text-[11px] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
          title="Buka tab baru untuk masuk dengan akun lain"
        >
          <ExternalLink className="size-3.5" /> Masuk sebagai akun lain
        </a>
        <div className="flex items-center gap-2.5 rounded-lg bg-muted/60 p-2.5">
          <Avatar name={user?.name ?? 'Pengguna'} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-navy">{merchant?.storeName ?? user?.name}</p>
            <p className="truncate text-[10px] text-muted-foreground">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-surface hover:text-danger"
            aria-label="Keluar"
            title="Keluar"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface lg:block">
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-navy/50"
            onClick={() => setMobileOpen(false)}
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border bg-surface"
          >
            {sidebar}
          </motion.aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex size-11 items-center justify-center rounded-lg text-navy hover:bg-muted lg:hidden"
            aria-label="Buka menu"
          >
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden">
            <BrandLogo compact subtitle="" />
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <p className="text-sm font-semibold text-navy">{merchant?.storeName ?? 'SIPAS-UMKM'}</p>
            <span className="text-muted-foreground">/</span>
            <p className="text-xs text-muted-foreground">{roleLabel}</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <NotificationBell role={role} recipientId={role === 'merchant' ? merchant?.id : undefined} />
            <div className="ml-1 hidden items-center gap-2 border-l border-border pl-3 sm:flex">
              <Avatar name={user?.name ?? 'Pengguna'} className="size-8" />
              <div className="hidden min-w-0 md:block">
                <p className="max-w-40 truncate text-xs font-semibold text-navy">{user?.name}</p>
                <p className="max-w-40 truncate text-[10px] text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <PageFade key={location.pathname}>{children}</PageFade>
        </main>

        <footer className="mx-auto w-full max-w-7xl px-4 pb-6 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
          SIPAS-UMKM · Data tersimpan di peramban ini
        </footer>
      </div>
    </div>
  );
}
