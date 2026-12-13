import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAppStore } from '@/store';
import { notificationsFor, unreadCount } from '@/store/selectors';
import { relativeTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Session } from '@/types';
import { EmptyState } from '@/components/shared/page';

export function NotificationBell({
  role,
  recipientId,
}: {
  role: Session['role'];
  recipientId?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const notifications = useAppStore((state) => state.notifications);
  const markAll = useAppStore((state) => state.markAllNotificationsRead);
  const markRead = useAppStore((state) => state.markNotificationRead);
  const navigate = useNavigate();

  const items = notificationsFor(notifications, role, recipientId).slice(0, 8);
  const unread = unreadCount(notifications, role, recipientId);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-navy"
        aria-label={`Notifikasi${unread > 0 ? `, ${unread} belum dibaca` : ''}`}
        aria-expanded={open}
      >
        <Bell className="size-5" />
        {unread > 0 ? (
          <span className="absolute right-1.5 top-1.5 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold leading-4 text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-12 z-50 w-[19rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-surface shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-navy">Notifikasi</p>
            <button
              type="button"
              onClick={() => markAll(role, recipientId)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
            >
              <CheckCheck className="size-3" />
              Tandai semua dibaca
            </button>
          </div>
          <div className="max-h-[22rem] overflow-y-auto">
            {items.length === 0 ? (
              <EmptyState
                icon={Bell}
                title="Belum ada notifikasi"
                description="Pemberitahuan aktivitas penting akan muncul di sini."
                className="py-8"
              />
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        markRead(item.id);
                        setOpen(false);
                        if (item.link) navigate(item.link);
                      }}
                      className={cn(
                        'flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60',
                        !item.isRead ? 'bg-primary-50/40' : '',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-1.5 size-2 shrink-0 rounded-full',
                          item.isRead ? 'bg-border' : 'bg-primary',
                        )}
                      />
                      <span className="min-w-0">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-navy">{item.title}</span>
                          <span className="shrink-0 text-[10px] text-muted-foreground">{relativeTime(item.createdAt)}</span>
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-muted-foreground">
                          {item.message}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border-t border-border px-4 py-2 text-center">
            <Link to={role === 'admin' ? '/admin/aktivitas' : '/merchant/pesanan'} className="text-[11px] font-semibold text-primary hover:underline">
              Lihat aktivitas
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
