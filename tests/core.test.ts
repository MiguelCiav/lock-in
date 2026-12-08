import { Database as BunSqlite } from 'bun:sqlite';
import { describe, expect, test } from 'bun:test';
import { runMigrations, type SqliteHandle } from '../core/db/migrations.ts';
import {
  createUuidV7,
  deriveUuidV7Entropy,
  isValidUuidV7,
} from '../core/domain/id.ts';
import {
  DEFAULT_MOBILE_ROUTE,
  DEFAULT_ROUTE,
  parseAppRoute,
} from '../core/domain/routes.ts';
import {
  applyTaskReorderToList,
  isTaskStatus,
  normalizeTaskIds,
  normalizeTaskTitle,
  planBatchReopenSortOrders,
  planTaskReorder,
  SORT_GAP,
  TASK_STATUSES,
} from '../core/domain/tasks.ts';

function createInMemorySqliteHandle(): {
  handle: SqliteHandle;
  raw: BunSqlite;
} {
  const raw = new BunSqlite(':memory:', { safeIntegers: true });
  raw.exec('PRAGMA foreign_keys = ON');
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

  test('deriveUuidV7Entropy produces distinct 10-byte outputs across consecutive sequences', () => {
    const ts = 1_700_000_000_000;
    const e1 = deriveUuidV7Entropy(42, ts, 1);
    const e2 = deriveUuidV7Entropy(42, ts, 2);
    const e3 = deriveUuidV7Entropy(43, ts, 1);

    expect(e1.length).toBe(10);
    expect(e2.length).toBe(10);
    expect(Buffer.from(e1).equals(Buffer.from(e2))).toBe(false);
    expect(Buffer.from(e1).equals(Buffer.from(e3))).toBe(false);

    const id1 = createUuidV7(ts, e1);
    const id2 = createUuidV7(ts, e2);
    expect(isValidUuidV7(id1)).toBe(true);
    expect(isValidUuidV7(id2)).toBe(true);
    expect(id1).not.toBe(id2);
  });
});

describe('core/domain/tasks', () => {
  test('normalizes titles and validates the 5 canonical statuses', () => {
    expect(SORT_GAP).toBe(1024);
    expect(TASK_STATUSES).toEqual([
      'pending',
      'completed',
      'canceled',
      'paused',
      'waiting',
    ]);
    expect(normalizeTaskTitle('   ')).toBeNull();
    expect(normalizeTaskTitle('  comprar café  ')).toBe('comprar café');

    for (const status of TASK_STATUSES) {
      expect(isTaskStatus(status)).toBe(true);
    }
    expect(isTaskStatus('done')).toBe(false);
    expect(isTaskStatus('')).toBe(false);
  });

  test('planTaskReorder handles noop, head/tail/middle, unknown target, and rebalance', () => {
    const base = [
      { id: 'a', sortOrder: 1024 },
      { id: 'b', sortOrder: 2048 },
      { id: 'c', sortOrder: 3072 },
    ];

    expect(planTaskReorder([], 'a', null)).toEqual({ kind: 'noop' });
    expect(planTaskReorder([{ id: 'a', sortOrder: 1024 }], 'a', null)).toEqual({
      kind: 'noop',
    });
    expect(planTaskReorder(base, 'missing', 'a')).toEqual({ kind: 'noop' });
    expect(planTaskReorder(base, 'b', 'b')).toEqual({ kind: 'noop' });
    expect(planTaskReorder(base, 'a', 'b')).toEqual({ kind: 'noop' });
    expect(planTaskReorder(base, 'c', null)).toEqual({ kind: 'noop' });
    expect(planTaskReorder(base, 'c', 'unknown-id')).toEqual({ kind: 'noop' });

    expect(planTaskReorder(base, 'c', 'a')).toEqual({
      kind: 'single',
      taskId: 'c',
      sortOrder: 0,
    });

    expect(planTaskReorder(base, 'a', null)).toEqual({
      kind: 'single',
      taskId: 'a',
      sortOrder: 4096,
    });

    expect(planTaskReorder(base, 'a', 'unknown-id')).toEqual({
      kind: 'single',
      taskId: 'a',
      sortOrder: 4096,
    });

    expect(planTaskReorder(base, 'c', 'b')).toEqual({
      kind: 'single',
      taskId: 'c',
      sortOrder: 1536,
    });

    const tight = [
      { id: 'a', sortOrder: 10 },
      { id: 'b', sortOrder: 11 },
      { id: 'c', sortOrder: 20 },
    ];
    expect(planTaskReorder(tight, 'c', 'b')).toEqual({
      kind: 'rebalance',
      updates: [
        { id: 'a', sortOrder: 1024 },
        { id: 'c', sortOrder: 2048 },
        { id: 'b', sortOrder: 3072 },
      ],
    });
  });

  test('applyTaskReorderToList reorders pending tasks while preserving logged tasks', () => {
    const list = [
      { id: 'a', status: 'pending' },
      { id: 'b', status: 'pending' },
      { id: 'c', status: 'pending' },
      { id: 'd', status: 'completed' },
    ];

    expect(applyTaskReorderToList(list, 'a', 'b')).toBeNull();
    expect(applyTaskReorderToList(list, 'c', null)).toBeNull();

    expect(
      applyTaskReorderToList(list, 'c', 'a')?.map((t) => t.id),
    ).toEqual(['c', 'a', 'b', 'd']);
    expect(
      applyTaskReorderToList(list, 'a', null)?.map((t) => t.id),
    ).toEqual(['b', 'c', 'a', 'd']);
  });

  test('normalizeTaskIds deduplicates/trims and planBatchReopenSortOrders spaces reopened tasks', () => {
    expect(normalizeTaskIds(['  a ', '', 'b', 'a', '  '])).toEqual(['a', 'b']);
    expect(planBatchReopenSortOrders(2048, ['x', 'y', 'x', ''])).toEqual([
      { id: 'x', sortOrder: 3072 },
      { id: 'y', sortOrder: 4096 },
    ]);
    expect(planBatchReopenSortOrders(Number.NaN, ['only'])).toEqual([
      { id: 'only', sortOrder: 1024 },
    ]);
  });
});

describe('core/db/migrations', () => {
  test('runs 001_init and 002_lists_and_tasks idempotently on consecutive invocations', async () => {
    const { handle, raw } = createInMemorySqliteHandle();
    try {
      await runMigrations(handle, 1_700_000_000_000);
      await runMigrations(handle, 1_700_000_005_000);

      const versionRes = await handle.query('PRAGMA user_version');
      expect(typeof versionRes.rows[0]?.[0]).toBe('bigint');
      expect(Number(versionRes.rows[0]?.[0])).toBe(2);

      const migrationsRes = await handle.query(
        'SELECT version, name, applied_at FROM _schema_migrations ORDER BY version',
      );
      expect(migrationsRes.rows.length).toBe(2);
      expect(Number(migrationsRes.rows[0]?.[0])).toBe(1);
      expect(String(migrationsRes.rows[0]?.[1])).toBe('001_init');
      expect(Number(migrationsRes.rows[0]?.[2])).toBe(1_700_000_000_000);
      expect(Number(migrationsRes.rows[1]?.[0])).toBe(2);
      expect(String(migrationsRes.rows[1]?.[1])).toBe('002_lists_and_tasks');
      expect(Number(migrationsRes.rows[1]?.[2])).toBe(1_700_000_000_000);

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

  test('migration 002 enforces title, status, and list_id foreign key constraints', async () => {
    const { handle, raw } = createInMemorySqliteHandle();
    try {
      await runMigrations(handle, 1_700_000_000_000);
      const ts = 1_700_000_000_100;

      // Empty/whitespace title rejected
      await expect(
        handle.execute(
          'INSERT INTO tasks (id, list_id, title, created_at, updated_at) VALUES (?, NULL, ?, ?, ?)',
          [
            createUuidV7(ts, deriveUuidV7Entropy(1, ts, 1)),
            '   ',
            ts,
            ts,
          ],
        ),
      ).rejects.toThrow();

      // Invalid status rejected
      await expect(
        handle.execute(
          'INSERT INTO tasks (id, list_id, title, status, created_at, updated_at) VALUES (?, NULL, ?, ?, ?, ?)',
          [
            createUuidV7(ts, deriveUuidV7Entropy(1, ts, 2)),
            'invalid status',
            'archived',
            ts,
            ts,
          ],
        ),
      ).rejects.toThrow();

      // Unknown list_id rejected by FK
      await expect(
        handle.execute(
          'INSERT INTO tasks (id, list_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
          [
            createUuidV7(ts, deriveUuidV7Entropy(1, ts, 3)),
            'non-existent-list',
            'orphan task',
            ts,
            ts,
          ],
        ),
      ).rejects.toThrow();

      // All 5 canonical statuses accepted
      let seq = 10;
      for (const status of TASK_STATUSES) {
        const id = createUuidV7(ts, deriveUuidV7Entropy(1, ts, ++seq));
        await handle.execute(
          'INSERT INTO tasks (id, list_id, title, status, sort_order, created_at, updated_at) VALUES (?, NULL, ?, ?, ?, ?, ?)',
          [id, `task ${status}`, status, seq * SORT_GAP, ts, ts],
        );
      }

      // Valid list_id accepted
      const listId = createUuidV7(ts, deriveUuidV7Entropy(1, ts, ++seq));
      await handle.execute(
        'INSERT INTO lists (id, name, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [listId, 'personal', 1024, ts, ts],
      );
      const listTaskId = createUuidV7(ts, deriveUuidV7Entropy(1, ts, ++seq));
      await handle.execute(
        'INSERT INTO tasks (id, list_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [listTaskId, listId, 'in list', ts, ts],
      );

      const listCheck = await handle.query('SELECT count(*) FROM tasks WHERE list_id = ?', [
        listId,
      ]);
      expect(Number(listCheck.rows[0]?.[0])).toBe(1);
    } finally {
      raw.close();
    }
  });
});
