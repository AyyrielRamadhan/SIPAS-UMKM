import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SHARED_KEY = 'sipas-umkm-store-v1';
const SESSION_KEY = `${SHARED_KEY}-session`;

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (index) => Array.from(store.keys())[index] ?? null,
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
}

let shared: Storage;
let tab: Storage;

const adminSession = { userId: 'usr_admin', role: 'admin' as const };

function seedShared(session: unknown): void {
  shared.setItem(SHARED_KEY, JSON.stringify({ version: 2, state: { session } }));
}

beforeEach(() => {
  vi.resetModules();
  shared = createMemoryStorage();
  tab = createMemoryStorage();
  vi.stubGlobal('localStorage', shared);
  vi.stubGlobal('sessionStorage', tab);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sesi login per tab', () => {
  it('memulihkan sesi dari sessionStorage, bukan localStorage', async () => {
    seedShared(adminSession);

    const { useAppStore } = await import('@/store');

    expect(useAppStore.getState().session).toEqual(adminSession);
    expect(tab.getItem(SESSION_KEY)).toBe(JSON.stringify(adminSession));
    expect(JSON.parse(shared.getItem(SHARED_KEY) as string).state.session).toBeUndefined();
  }, 30_000);

  it('tab baru tanpa sessionStorage mulai dalam keadaan belum masuk', async () => {
    // Data bersama sudah menyimpan state tanpa sesi (hasil migrasi tab pertama).
    seedShared(null);
    tab.clear();

    const { useAppStore } = await import('@/store');

    expect(useAppStore.getState().session).toBeNull();
  }, 30_000);

  it('logout hanya membersihkan sesi tab ini dan tidak menyimpan sesi ke localStorage', async () => {
    seedShared(adminSession);
    tab.setItem(SESSION_KEY, JSON.stringify(adminSession));

    const { useAppStore } = await import('@/store');
    useAppStore.getState().logout();

    expect(useAppStore.getState().session).toBeNull();
    expect(tab.getItem(SESSION_KEY)).toBe('null');

    const sharedState = JSON.parse(shared.getItem(SHARED_KEY) as string);
    expect(sharedState.state.session).toBeUndefined();
    expect(sharedState.state.users.length).toBeGreaterThan(0);
  }, 30_000);
});
