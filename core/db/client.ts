import type { Storage } from '../../app.contract.d.ts';
import { runMigrations, type SqliteHandle } from './migrations.ts';

export const DB_PATH = 'app:/data/lock-in.db';
export const DB_GRANT = `sqlite.open ${DB_PATH}`;

const dbCache = new WeakMap<Storage, Promise<SqliteHandle>>();

export function openAppDb(storage: Storage, nowMs = 0): Promise<SqliteHandle> {
  const existing = dbCache.get(storage);
  if (existing) {
    return existing;
  }

  const opening = (async (): Promise<SqliteHandle> => {
    const db = (await storage.sqlite.open(DB_PATH)) as unknown as SqliteHandle;
    // Exact's SQLite host configures connection options (WAL, foreign_keys) itself
    // and restricts app SQL PRAGMAs to user_version / schema inspection.
    await runMigrations(db, nowMs);
    return db;
  })();

  dbCache.set(storage, opening);
  opening.catch(() => {
    if (dbCache.get(storage) === opening) {
      dbCache.delete(storage);
    }
  });

  return opening;
}
