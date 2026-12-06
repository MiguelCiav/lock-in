import { Database as BunSqlite } from 'bun:sqlite';
import { describe, expect, test } from 'bun:test';
import { runMigrations, type SqliteHandle } from '../core/db/migrations.ts';
import { createUuidV7, isValidUuidV7 } from '../core/domain/id.ts';
import {
  DEFAULT_MOBILE_ROUTE,
  DEFAULT_ROUTE,
  parseAppRoute,
} from '../core/domain/routes.ts';

function createInMemorySqliteHandle(): {
  handle: SqliteHandle;
  raw: BunSqlite;
} {
  const raw = new BunSqlite(':memory:');
  const handle: SqliteHandle = {
    query: async (sql, params = []) => {
      const stmt = raw.query(sql);
      const rows = stmt.values(...(params as Parameters<typeof stmt.values>));
      return { rows };
    },
    execute: async (sql, params = []) => {
      const stmt = raw.query(sql);
      return stmt.run(...(params as Parameters<typeof stmt.run>));
    },
    transaction: async (commands) => {
      const runBatch = raw.transaction(() => {
        for (const cmd of commands) {
          const stmt = raw.query(cmd.sql);
          const params = cmd.params ?? [];
          stmt.run(...(params as Parameters<typeof stmt.run>));
        }
      });
      runBatch();
    },
  };
  return { handle, raw };
}

describe('core/domain/routes', () => {
  test('accepts all canonical routes', () => {
    expect(parseAppRoute('hub')).toBe('hub');
    expect(parseAppRoute('inbox')).toBe('inbox');
    expect(parseAppRoute('today')).toBe('today');
    expect(parseAppRoute('upcoming')).toBe('upcoming');
    expect(parseAppRoute('lists')).toBe('lists');
    expect(parseAppRoute('logbook')).toBe('logbook');
    expect(parseAppRoute('  UPCOMING  ')).toBe('upcoming');
    expect(DEFAULT_MOBILE_ROUTE).toBe('inbox');
  });

  test('falls back to DEFAULT_ROUTE (today) on invalid input', () => {
    expect(DEFAULT_ROUTE).toBe('today');
    expect(parseAppRoute('')).toBe('today');
    expect(parseAppRoute('unknown')).toBe('today');
    expect(parseAppRoute('/inbox')).toBe('today');
    expect(parseAppRoute('settings')).toBe('today');
  });
});

describe('core/domain/id (UUIDv7)', () => {
  test('is deterministic and produces valid RFC 9562 UUIDv7', () => {
    const entropy = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const a = createUuidV7(1_700_000_000_000, entropy);
    const b = createUuidV7(1_700_000_000_000, entropy);

    expect(a).toBe(b);
    expect(isValidUuidV7(a)).toBe(true);
    expect(a[14]).toBe('7');
    expect(['8', '9', 'a', 'b']).toContain(a[19]);
  });

  test('orders chronologically by timestampMs', () => {
    const entropy = new Uint8Array(10).fill(0x2a);
    const earlier = createUuidV7(1_700_000_000_000, entropy);
    const later = createUuidV7(1_700_000_000_001, entropy);

    expect(earlier < later).toBe(true);
    expect(isValidUuidV7(earlier)).toBe(true);
    expect(isValidUuidV7(later)).toBe(true);
  });

  test('throws RangeError on invalid timestampMs or short entropy', () => {
    const validEntropy = new Uint8Array(10);
    const shortEntropy = new Uint8Array(9);

    expect(() => createUuidV7(-1, validEntropy)).toThrow(RangeError);
    expect(() => createUuidV7(1.5, validEntropy)).toThrow(RangeError);
    expect(() => createUuidV7(Number.NaN, validEntropy)).toThrow(RangeError);
    expect(() => createUuidV7(1_700_000_000_000, shortEntropy)).toThrow(
      RangeError,
    );
  });

  test('isValidUuidV7 rejects malformed or non-v7 strings', () => {
    expect(isValidUuidV7('')).toBe(false);
    expect(isValidUuidV7('not-a-uuid')).toBe(false);
    // Version 4 instead of 7
    expect(isValidUuidV7('018c2e65-4b70-4a12-8b34-56789abcdef0')).toBe(false);
    // Invalid variant nibble (0 instead of 8/9/a/b)
    expect(isValidUuidV7('018c2e65-4b70-7a12-0b34-56789abcdef0')).toBe(false);
  });
});

describe('core/db/migrations', () => {
  test('runs 001_init idempotently on consecutive invocations', async () => {
    const { handle, raw } = createInMemorySqliteHandle();
    try {
      await runMigrations(handle, 1_700_000_000_000);
      await runMigrations(handle, 1_700_000_005_000);

      const versionRes = await handle.query('PRAGMA user_version');
      expect(Number(versionRes.rows[0]?.[0])).toBe(1);

      const migrationsRes = await handle.query(
        'SELECT version, name, applied_at FROM _schema_migrations ORDER BY version',
      );
      expect(migrationsRes.rows.length).toBe(1);
      expect(Number(migrationsRes.rows[0]?.[0])).toBe(1);
      expect(String(migrationsRes.rows[0]?.[1])).toBe('001_init');
      expect(Number(migrationsRes.rows[0]?.[2])).toBe(1_700_000_000_000);

      await handle.execute(
        'INSERT INTO ui_state (key, value, updated_at) VALUES (?, ?, ?)',
        ['active_route', 'upcoming', 1_700_000_001_000],
      );
      const stateRes = await handle.query(
        'SELECT value FROM ui_state WHERE key = ?',
        ['active_route'],
      );
      expect(String(stateRes.rows[0]?.[0])).toBe('upcoming');
    } finally {
      raw.close();
    }
  });
});
