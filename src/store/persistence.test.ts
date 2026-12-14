import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTabbedSessionStorage } from './persistence';

const SHARED_KEY = 'shared';
const SESSION_KEY = 'shared-session';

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

function envelope(state: Record<string, unknown>): string {
  return JSON.stringify({ version: 2, state });
}

function hydrate(storage = createTabbedSessionStorage(SESSION_KEY)) {
  return JSON.parse(storage.getItem(SHARED_KEY) as string) as {
    state: { session: unknown; [key: string]: unknown };
  };
}

beforeEach(() => {
  shared = createMemoryStorage();
  tab = createMemoryStorage();
  vi.stubGlobal('localStorage', shared);
  vi.stubGlobal('sessionStorage', tab);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createTabbedSessionStorage', () => {
  it('menyimpan sesi di sessionStorage dan data lain di localStorage', () => {
    const storage = createTabbedSessionStorage(SESSION_KEY);
    storage.setItem(
      SHARED_KEY,
      envelope({ session: { userId: 'usr_1' }, products: ['prd_1'] }),
    );

    expect(JSON.parse(shared.getItem(SHARED_KEY) as string)).toEqual({
      version: 2,
      state: { products: ['prd_1'] },
    });
    expect(tab.getItem(SESSION_KEY)).toBe(JSON.stringify({ userId: 'usr_1' }));

    const state = hydrate(storage).state;
    expect(state.session).toEqual({ userId: 'usr_1' });
    expect(state.products).toEqual(['prd_1']);
  });

  it('setiap tab membaca sesinya sendiri dari sessionStorage', () => {
    const storage = createTabbedSessionStorage(SESSION_KEY);
    storage.setItem(SHARED_KEY, envelope({ session: { userId: 'usr_1' }, users: [] }));

    tab.setItem(SESSION_KEY, JSON.stringify({ userId: 'usr_2' }));
    expect(hydrate(storage).state.session).toEqual({ userId: 'usr_2' });

    tab.clear();
    expect(hydrate(storage).state.session).toBeNull();
  });

  it('memigrasikan sesi lama dari localStorage ke sessionStorage sekali', () => {
    shared.setItem(
      SHARED_KEY,
      envelope({ session: { userId: 'usr_1' }, users: [{ id: 'usr_1' }] }),
    );

    const state = hydrate().state;
    expect(state.session).toEqual({ userId: 'usr_1' });
    expect(tab.getItem(SESSION_KEY)).toBe(JSON.stringify({ userId: 'usr_1' }));
    expect(JSON.parse(shared.getItem(SHARED_KEY) as string).state.session).toBeUndefined();
  });

  it('menyimpan sesi kosong saat logout tanpa memengaruhi data bersama', () => {
    const storage = createTabbedSessionStorage(SESSION_KEY);
    tab.setItem(SESSION_KEY, JSON.stringify({ userId: 'usr_1' }));

    storage.setItem(SHARED_KEY, envelope({ session: null, users: [{ id: 'usr_1' }] }));

    expect(tab.getItem(SESSION_KEY)).toBe('null');
    expect(hydrate(storage).state.session).toBeNull();
    expect(hydrate(storage).state.users).toEqual([{ id: 'usr_1' }]);
  });

  it('menghapus data bersama dan sesi tab sekaligus', () => {
    const storage = createTabbedSessionStorage(SESSION_KEY);
    storage.setItem(SHARED_KEY, envelope({ session: { userId: 'usr_1' } }));
    storage.removeItem(SHARED_KEY);

    expect(shared.getItem(SHARED_KEY)).toBeNull();
    expect(tab.getItem(SESSION_KEY)).toBeNull();
  });
});
