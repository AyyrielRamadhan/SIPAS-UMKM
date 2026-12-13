import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store';
import { STORAGE_KEY } from '@/lib/constants';

/** Memeriksa pesanan kedaluwarsa saat aplikasi dimuat, berkala, dan saat tab kembali aktif. */
export function useExpiryWatcher(): void {
  const expireOrders = useAppStore((state) => state.expireOrders);
  const ranOnce = useRef(false);

  useEffect(() => {
    if (!ranOnce.current) {
      ranOnce.current = true;
      expireOrders();
    }
    const interval = window.setInterval(() => expireOrders(), 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') expireOrders();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [expireOrders]);
}

/** Sinkronisasi antar-tab: admin di satu tab, katalog di tab lain. */
export function useCrossTabSync(): void {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        void useAppStore.persist.rehydrate();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
}

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timeout);
  }, [value, delay]);
  return debounced;
}

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title ? `${title} · SIPAS-UMKM` : 'SIPAS-UMKM · Kelola Usaha Lebih Mudah';
    return () => {
      document.title = 'SIPAS-UMKM · Kelola Usaha Lebih Mudah';
    };
  }, [title]);
}

export function useCountdown(target: string): { total: number; label: string; expired: boolean } {
  const compute = () => {
    const diff = new Date(target).getTime() - Date.now();
    if (diff <= 0) return { total: 0, label: 'Kedaluwarsa', expired: true };
    const hours = Math.floor(diff / 3600_000);
    const minutes = Math.floor((diff % 3600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1000);
    return {
      total: diff,
      label: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
      expired: false,
    };
  };
  const [state, setState] = useState(compute);
  useEffect(() => {
    const interval = window.setInterval(() => setState(compute()), 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return state;
}
