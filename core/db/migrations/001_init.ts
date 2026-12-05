import type { Migration } from '../migrations.ts';

export const migration001Init: Migration = {
  version: 1,
  name: '001_init',
  sql: [
    `CREATE TABLE IF NOT EXISTS _schema_migrations (
      version     INTEGER PRIMARY KEY,
      name        TEXT NOT NULL,
      applied_at  INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS ui_state (
      key         TEXT PRIMARY KEY,
      value       TEXT NOT NULL,
      updated_at  INTEGER NOT NULL
    )`,
  ],
};
