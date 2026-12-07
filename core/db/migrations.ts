import { migration001Init } from './migrations/001_init.ts';
import { migration002ListsAndTasks } from './migrations/002_lists_and_tasks.ts';

export interface SqliteQueryResult {
  rows: ReadonlyArray<ReadonlyArray<unknown>>;
}

export interface SqliteCommand {
  sql: string;
  params?: ReadonlyArray<unknown>;
}

export interface SqliteHandle {
  query(
    sql: string,
    params?: ReadonlyArray<unknown>,
  ): Promise<SqliteQueryResult>;
  execute(sql: string, params?: ReadonlyArray<unknown>): Promise<unknown>;
  transaction(commands: ReadonlyArray<SqliteCommand>): Promise<unknown>;
}

export interface Migration {
  version: number;
  name: string;
  sql: readonly string[];
}

export const MIGRATIONS: readonly Migration[] = [
  migration001Init,
  migration002ListsAndTasks,
];

export async function runMigrations(
  db: SqliteHandle,
  appliedAtMs = 0,
): Promise<void> {
  const versionRes = await db.query('PRAGMA user_version');
  const rawVersion = versionRes.rows[0]?.[0] ?? 0;
  const currentVersion = Number(rawVersion);

  const pending = MIGRATIONS.filter((m) => m.version > currentVersion).sort(
    (a, b) => a.version - b.version,
  );

  for (const migration of pending) {
    if (!Number.isInteger(migration.version) || migration.version <= 0) {
      throw new RangeError(`Invalid migration version: ${migration.version}`);
    }
    const commands: SqliteCommand[] = [
      ...migration.sql.map((sql) => ({ sql })),
      {
        sql: 'INSERT OR IGNORE INTO _schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
        params: [migration.version, migration.name, appliedAtMs],
      },
      {
        sql: `PRAGMA user_version = ${migration.version}`,
      },
    ];
    await db.transaction(commands);
  }
}
