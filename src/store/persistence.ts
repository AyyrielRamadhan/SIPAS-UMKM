import type { StateStorage } from 'zustand/middleware';

interface PersistedEnvelope {
  state?: Record<string, unknown>;
  version?: number;
}

/**
 * Memisahkan `session` dari data aplikasi saat menyimpan state Zustand.
 *
 * - `session` masuk ke `sessionStorage` sehingga setiap tab memiliki sesi
 *   login sendiri (tab lain dapat masuk dengan akun berbeda).
 * - Data aplikasi lainnya tetap di `localStorage` agar tersinkron antar-tab.
 */
export function createTabbedSessionStorage(sessionKey: string): StateStorage {
  // Cadangan bila sessionStorage diblokir peramban: sesi tetap hidup di memori tab.
  let memorySession: string | null = null;

  const readSession = (): string | null => {
    try {
      const storage = globalThis.sessionStorage;
      if (!storage) return memorySession;
      return storage.getItem(sessionKey);
    } catch {
      return memorySession;
    }
  };

  const writeSession = (value: string): void => {
    memorySession = value;
    try {
      globalThis.sessionStorage?.setItem(sessionKey, value);
    } catch {
      // Abaikan; nilai masih tersimpan di memori untuk tab ini.
    }
  };

  const removeSession = (): void => {
    memorySession = null;
    try {
      globalThis.sessionStorage?.removeItem(sessionKey);
    } catch {
      // Tidak ada yang perlu dibersihkan.
    }
  };

  return {
    getItem: (name) => {
      let raw: string | null = null;
      try {
        raw = globalThis.localStorage?.getItem(name) ?? null;
      } catch {
        raw = null;
      }
      if (raw === null) return null;

      const session = readSession();
      try {
        const parsed = JSON.parse(raw) as PersistedEnvelope;
        if (!parsed.state) return raw;

        let activeSession = session;
        // Migrasi satu kali dari versi lama yang menyimpan sesi di localStorage.
        if (activeSession === null && parsed.state.session) {
          activeSession = JSON.stringify(parsed.state.session);
          writeSession(activeSession);
          delete parsed.state.session;
          try {
            globalThis.localStorage?.setItem(name, JSON.stringify(parsed));
          } catch {
            // Bila gagal, sesi tetap dipakai pada tab ini.
          }
        }

        parsed.state.session = activeSession ? JSON.parse(activeSession) : null;
        return JSON.stringify(parsed);
      } catch {
        return raw;
      }
    },

    setItem: (name, value) => {
      try {
        const parsed = JSON.parse(value) as PersistedEnvelope;
        if (parsed.state) {
          writeSession(JSON.stringify(parsed.state.session ?? null));
          delete parsed.state.session;
        }
        globalThis.localStorage?.setItem(name, JSON.stringify(parsed));
      } catch {
        try {
          globalThis.localStorage?.setItem(name, value);
        } catch {
          // Abaikan kegagalan penyimpanan.
        }
      }
    },

    removeItem: (name) => {
      try {
        globalThis.localStorage?.removeItem(name);
      } catch {
        // Abaikan kegagalan penyimpanan.
      }
      removeSession();
    },
  };
}
