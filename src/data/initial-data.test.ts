import { describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import { createInitialData } from '@/data/initial-data';
import { BOOTSTRAP_ADMIN, DEFAULT_CATEGORIES, STORE_VERSION } from '@/lib/constants';

describe('initial data', () => {
  const data = createInitialData();

  it('starts with a single admin account', () => {
    expect(data.users).toHaveLength(1);
    expect(data.users[0]).toMatchObject({ role: 'admin', email: BOOTSTRAP_ADMIN.email });
    expect(bcrypt.compareSync('ayyrielganteng', data.users[0].passwordHash)).toBe(true);
  });

  it('keeps only the default categories', () => {
    expect(data.categories).toHaveLength(DEFAULT_CATEGORIES.length);
    expect(data.categories.map((category) => category.slug)).toEqual(
      DEFAULT_CATEGORIES.map((category) => category.slug),
    );
  });

  it('leaves every operational collection empty', () => {
    expect(data.merchants).toEqual([]);
    expect(data.verifications).toEqual([]);
    expect(data.products).toEqual([]);
    expect(data.promos).toEqual([]);
    expect(data.orders).toEqual([]);
    expect(data.orderItems).toEqual([]);
    expect(data.payments).toEqual([]);
    expect(data.complaints).toEqual([]);
    expect(data.notifications).toEqual([]);
    expect(data.auditLogs).toEqual([]);
  });

  it('uses the current schema version', () => {
    expect(STORE_VERSION).toBe(2);
  });
});
