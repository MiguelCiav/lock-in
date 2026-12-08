import type { Overlay, Result, Sources } from '../../app.contract.d.ts';
import { DB_GRANT, openAppDb } from '../../core/db/client.ts';
import { createUuidV7, deriveUuidV7Entropy } from '../../core/domain/id.ts';
import {
  applyTaskReorderToList,
  isTaskStatus,
  normalizeTaskIds,
  normalizeTaskTitle,
  planBatchReopenSortOrders,
  planTaskReorder,
  SORT_GAP,
} from '../../core/domain/tasks.ts';

type InboxSnapshot = Result<'loadInboxTasks'>;
type TaskItem = InboxSnapshot['tasks'][number];
type TaskMutationReply = Result<'createTask'>;

export const tasksGrants = DB_GRANT;

let idSequence = 0;

function normalizeTimestamp(nowMs: number): number {
  return Number.isFinite(nowMs) && nowMs >= 0 ? Math.trunc(nowMs) : 0;
}

function getChanges(result: unknown): number {
  if (
    typeof result === 'object' &&
    result !== null &&
    'changes' in result &&
    typeof (result as { changes?: unknown }).changes === 'number'
  ) {
    return (result as { changes: number }).changes;
  }
  return 0;
}

function rowToTaskItem(row: ReadonlyArray<unknown>): TaskItem {
  const rawCompleted = row[5];
  return {
    id: String(row[0] ?? ''),
    title: String(row[1] ?? ''),
    notes: String(row[2] ?? ''),
    status: String(row[3] ?? 'pending'),
    sortOrder: Number(row[4] ?? 0),
    completedAt:
      rawCompleted === null || rawCompleted === undefined
        ? null
        : Number(rawCompleted),
    createdAt: Number(row[6] ?? 0),
    updatedAt: Number(row[7] ?? 0),
  };
}

function failReply(taskId: string, error: string): TaskMutationReply {
  return { ok: false, taskId, error };
}

export const tasksSources: Pick<
  Sources,
  | 'loadInboxTasks'
  | 'createTask'
  | 'updateTask'
  | 'setTaskStatus'
  | 'setTasksStatus'
  | 'softDeleteTasks'
  | 'restoreTasks'
  | 'reorderTask'
> = {
  loadInboxTasks: async ([includeLogged], _store, storage) => {
    try {
      const db = await openAppDb(storage, 0);
      const pendingRes = await db.query(
        `SELECT id, title, notes, status, sort_order, completed_at, created_at, updated_at
         FROM tasks
         WHERE list_id IS NULL AND deleted_at IS NULL AND status = 'pending'
         ORDER BY sort_order ASC, created_at ASC`,
      );
      const pendingTasks = pendingRes.rows.map(rowToTaskItem);

      const loggedCountRes = await db.query(
        `SELECT COUNT(*)
         FROM tasks
         WHERE list_id IS NULL AND deleted_at IS NULL AND status IN ('completed', 'canceled')`,
      );
      const loggedCount = Number(loggedCountRes.rows[0]?.[0] ?? 0);

      let tasks = pendingTasks;
      if (includeLogged) {
        const loggedRes = await db.query(
          `SELECT id, title, notes, status, sort_order, completed_at, created_at, updated_at
           FROM tasks
           WHERE list_id IS NULL AND deleted_at IS NULL AND status IN ('completed', 'canceled')
           ORDER BY COALESCE(completed_at, updated_at) DESC
           LIMIT 100`,
        );
        tasks = [...pendingTasks, ...loggedRes.rows.map(rowToTaskItem)];
      }

      return {
        tasks,
        pendingCount: pendingTasks.length,
        loggedCount,
      };
    } catch (error) {
      if ((error as { code?: string })?.code === 'bake') {
        return { tasks: [], pendingCount: 0, loggedCount: 0 };
      }
      throw error;
    }
  },

  createTask: async ([title, notes, nowMs, seed], _store, storage) => {
    const cleanTitle = normalizeTaskTitle(title);
    if (!cleanTitle) {
      return failReply('', 'escribe un título');
    }
    const cleanNotes = typeof notes === 'string' ? notes.trim() : '';
    const ts = normalizeTimestamp(nowMs);
    const safeSeed = Number.isFinite(seed) ? Math.trunc(seed) : 0;
    idSequence += 1;
    const taskId = createUuidV7(
      ts,
      deriveUuidV7Entropy(safeSeed, ts, idSequence),
    );

    try {
      const db = await openAppDb(storage, ts);
      await db.execute(
        `INSERT INTO tasks (
           id, list_id, title, notes, status, sort_order, completed_at, created_at, updated_at, deleted_at
         ) VALUES (
           ?, NULL, ?, ?, 'pending',
           COALESCE(
             (SELECT MAX(sort_order) FROM tasks WHERE list_id IS NULL AND status = 'pending' AND deleted_at IS NULL),
             0
           ) + ?,
           NULL, ?, ?, NULL
         )`,
        [taskId, cleanTitle, cleanNotes, SORT_GAP, ts, ts],
      );
      return { ok: true, taskId, error: '' };
    } catch {
      return failReply('', 'no se pudo guardar · reintentar');
    }
  },

  updateTask: async ([taskId, title, notes, nowMs], _store, storage) => {
    const cleanTitle = normalizeTaskTitle(title);
    if (!cleanTitle) {
      return failReply(taskId, 'escribe un título');
    }
    const cleanNotes = typeof notes === 'string' ? notes.trim() : '';
    const ts = normalizeTimestamp(nowMs);

    try {
      const db = await openAppDb(storage, ts);
      const res = await db.execute(
        `UPDATE tasks
         SET title = ?, notes = ?, updated_at = ?
         WHERE id = ? AND deleted_at IS NULL`,
        [cleanTitle, cleanNotes, ts, taskId],
      );
      if (getChanges(res) === 0) {
        return failReply(taskId, 'tarea no encontrada');
      }
      return { ok: true, taskId, error: '' };
    } catch {
      return failReply(taskId, 'no se pudo guardar · reintentar');
    }
  },

  setTaskStatus: async ([taskId, status, nowMs], _store, storage) => {
    if (!isTaskStatus(status)) {
      return failReply(taskId, 'estado de tarea inválido');
    }
    const ts = normalizeTimestamp(nowMs);

    try {
      const db = await openAppDb(storage, ts);
      let res: unknown;
      if (status === 'completed') {
        res = await db.execute(
          `UPDATE tasks
           SET status = 'completed', completed_at = ?, updated_at = ?
           WHERE id = ? AND deleted_at IS NULL`,
          [ts, ts, taskId],
        );
      } else if (status === 'pending') {
        res = await db.execute(
          `UPDATE tasks
           SET status = 'pending',
               completed_at = NULL,
               sort_order = CASE
                 WHEN status = 'pending' THEN sort_order
                 ELSE COALESCE(
                   (SELECT MAX(sort_order) FROM tasks WHERE list_id IS NULL AND status = 'pending' AND deleted_at IS NULL),
                   0
                 ) + ?
               END,
               updated_at = ?
           WHERE id = ? AND deleted_at IS NULL`,
          [SORT_GAP, ts, taskId],
        );
      } else {
        res = await db.execute(
          `UPDATE tasks
           SET status = ?, completed_at = NULL, updated_at = ?
           WHERE id = ? AND deleted_at IS NULL`,
          [status, ts, taskId],
        );
      }
      if (getChanges(res) === 0) {
        return failReply(taskId, 'tarea no encontrada');
      }
      return { ok: true, taskId, error: '' };
    } catch {
      return failReply(taskId, 'no se pudo actualizar la tarea');
    }
  },

  reorderTask: async ([taskId, beforeTaskId, nowMs], _store, storage) => {
    const ts = normalizeTimestamp(nowMs);
    try {
      const db = await openAppDb(storage, ts);
      const pendingRes = await db.query(
        `SELECT id, sort_order
         FROM tasks
         WHERE list_id IS NULL AND deleted_at IS NULL AND status = 'pending'
         ORDER BY sort_order ASC, created_at ASC`,
      );
      const ordered = pendingRes.rows.map((row) => ({
        id: String(row[0] ?? ''),
        sortOrder: Number(row[1] ?? 0),
      }));
      if (!ordered.some((item) => item.id === taskId)) {
        return failReply(taskId, 'tarea no encontrada');
      }

      const plan = planTaskReorder(ordered, taskId, beforeTaskId);
      if (plan.kind === 'single') {
        await db.execute(
          `UPDATE tasks
           SET sort_order = ?, updated_at = ?
           WHERE id = ? AND deleted_at IS NULL`,
          [plan.sortOrder, ts, plan.taskId],
        );
      } else if (plan.kind === 'rebalance') {
        await db.transaction(
          plan.updates.map((update) => ({
            sql: `UPDATE tasks
                  SET sort_order = ?, updated_at = ?
                  WHERE id = ? AND deleted_at IS NULL`,
            params: [update.sortOrder, ts, update.id],
          })),
        );
      }
      return { ok: true, taskId, error: '' };
    } catch {
      return failReply(taskId, 'no se pudo reordenar');
    }
  },

  setTasksStatus: async ([taskIds, status, nowMs], _store, storage) => {
    if (!isTaskStatus(status)) {
      return failReply('', 'estado de tarea inválido');
    }
    const ids = normalizeTaskIds(taskIds);
    if (ids.length === 0) {
      return failReply('', 'sin tareas seleccionadas');
    }
    const ts = normalizeTimestamp(nowMs);

    try {
      const db = await openAppDb(storage, ts);
      if (status === 'completed') {
        await db.transaction(
          ids.map((id) => ({
            sql: `UPDATE tasks
                  SET status = 'completed', completed_at = ?, updated_at = ?
                  WHERE id = ? AND deleted_at IS NULL`,
            params: [ts, ts, id],
          })),
        );
      } else if (status === 'pending') {
        const maxRes = await db.query(
          `SELECT COALESCE(MAX(sort_order), 0)
           FROM tasks
           WHERE list_id IS NULL AND status = 'pending' AND deleted_at IS NULL`,
        );
        const baseMax = Number(maxRes.rows[0]?.[0] ?? 0);
        const planned = planBatchReopenSortOrders(baseMax, ids);
        await db.transaction(
          planned.map((entry) => ({
            sql: `UPDATE tasks
                  SET status = 'pending',
                      completed_at = NULL,
                      sort_order = CASE
                        WHEN status = 'pending' THEN sort_order
                        ELSE ?
                      END,
                      updated_at = ?
                  WHERE id = ? AND deleted_at IS NULL`,
            params: [entry.sortOrder, ts, entry.id],
          })),
        );
      } else {
        await db.transaction(
          ids.map((id) => ({
            sql: `UPDATE tasks
                  SET status = ?, completed_at = NULL, updated_at = ?
                  WHERE id = ? AND deleted_at IS NULL`,
            params: [status, ts, id],
          })),
        );
      }
      return { ok: true, taskId: ids[0], error: '' };
    } catch {
      return failReply(ids[0], 'no se pudieron actualizar las tareas');
    }
  },

  softDeleteTasks: async ([taskIds, nowMs], _store, storage) => {
    const ids = normalizeTaskIds(taskIds);
    if (ids.length === 0) {
      return failReply('', 'sin tareas seleccionadas');
    }
    const ts = normalizeTimestamp(nowMs);

    try {
      const db = await openAppDb(storage, ts);
      await db.transaction(
        ids.map((id) => ({
          sql: `UPDATE tasks
                SET deleted_at = ?, updated_at = ?
                WHERE id = ? AND deleted_at IS NULL`,
          params: [ts, ts, id],
        })),
      );
      return { ok: true, taskId: ids[0], error: '' };
    } catch {
      return failReply(ids[0], 'no se pudieron eliminar las tareas');
    }
  },

  restoreTasks: async ([items, nowMs], _store, storage) => {
    const ts = normalizeTimestamp(nowMs);
    const valid = items
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id.trim() : '',
        prevStatus: item.status,
        prevCompletedAt: item.completedAt,
      }))
      .filter((item) => item.id.length > 0 && isTaskStatus(item.prevStatus));

    if (valid.length === 0) {
      return failReply('', 'sin tareas para deshacer');
    }

    try {
      const db = await openAppDb(storage, ts);
      await db.transaction(
        valid.map((item) => {
          const safeCompletedAt =
            item.prevStatus === 'completed'
              ? item.prevCompletedAt !== null &&
                Number.isFinite(item.prevCompletedAt)
                ? Math.trunc(item.prevCompletedAt)
                : ts
              : null;
          return {
            sql: `UPDATE tasks
                  SET status = ?, completed_at = ?, deleted_at = NULL, updated_at = ?
                  WHERE id = ?`,
            params: [item.prevStatus, safeCompletedAt, ts, item.id],
          };
        }),
      );
      return { ok: true, taskId: valid[0].id, error: '' };
    } catch {
      return failReply(valid[0].id, 'no se pudo deshacer');
    }
  },
};

export const tasksOverlay: Overlay = (source, _args, answer, writes) => {
  if (source !== 'loadInboxTasks') {
    return undefined;
  }
  const snapshot = answer as InboxSnapshot;
  let tasks: TaskItem[] | null = null;

  for (const write of writes) {
    if (write.source !== 'reorderTask' || write.answered) {
      continue;
    }
    const [taskId, beforeTaskId] = write.args;
    const baseTasks: ReadonlyArray<TaskItem> = tasks ?? snapshot.tasks;
    const reordered: TaskItem[] | null = applyTaskReorderToList(
      baseTasks,
      taskId,
      beforeTaskId,
    );
    if (reordered) {
      tasks = reordered;
    }
  }

  if (!tasks) {
    return undefined;
  }
  return {
    ...snapshot,
    tasks,
  } as never;
};
