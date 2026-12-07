import type { Migration } from '../migrations.ts';

export const migration002ListsAndTasks: Migration = {
  version: 2,
  name: '002_lists_and_tasks',
  sql: [
    `CREATE TABLE IF NOT EXISTS lists (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL CHECK (length(trim(name)) > 0),
      sort_order  INTEGER NOT NULL DEFAULT 0,
      created_at  INTEGER NOT NULL,
      updated_at  INTEGER NOT NULL,
      deleted_at  INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS tasks (
      id           TEXT PRIMARY KEY,
      list_id      TEXT REFERENCES lists(id),
      title        TEXT NOT NULL CHECK (length(trim(title)) > 0),
      notes        TEXT NOT NULL DEFAULT '',
      status       TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'completed', 'canceled', 'paused', 'waiting')),
      sort_order   INTEGER NOT NULL DEFAULT 0,
      completed_at INTEGER,
      created_at   INTEGER NOT NULL,
      updated_at   INTEGER NOT NULL,
      deleted_at   INTEGER
    )`,
    `CREATE INDEX IF NOT EXISTS idx_tasks_list_status_order
      ON tasks(list_id, status, sort_order, created_at)
      WHERE deleted_at IS NULL`,
  ],
};
