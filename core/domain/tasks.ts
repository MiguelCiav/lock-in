export const TASK_STATUSES = [
  'pending',
  'completed',
  'canceled',
  'paused',
  'waiting',
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const SORT_GAP = 1024;

export interface TaskRecord {
  id: string;
  listId: string | null;
  title: string;
  notes: string;
  status: TaskStatus;
  sortOrder: number;
  completedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface ReorderItem {
  id: string;
  sortOrder: number;
}

export type ReorderPlan =
  | { kind: 'noop' }
  | { kind: 'single'; taskId: string; sortOrder: number }
  | { kind: 'rebalance'; updates: Array<{ id: string; sortOrder: number }> };

const TASK_STATUS_SET: ReadonlySet<string> = new Set(TASK_STATUSES);

/** Trims a raw task title and returns null if it is empty. */
export function normalizeTaskTitle(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Checks whether a string is one of the 5 canonical task statuses. */
export function isTaskStatus(raw: string): raw is TaskStatus {
  return TASK_STATUS_SET.has(raw);
}

function buildRebalancePlan(reordered: ReadonlyArray<ReorderItem>): ReorderPlan {
  return {
    kind: 'rebalance',
    updates: reordered.map((item, index) => ({
      id: item.id,
      sortOrder: (index + 1) * SORT_GAP,
    })),
  };
}

/**
 * Plans a manual reorder of `taskId` before `beforeTaskId` (or to the end when
 * `beforeTaskId` is null or missing from `ordered`) using gapped integer sort orders.
 */
export function planTaskReorder(
  ordered: ReadonlyArray<ReorderItem>,
  taskId: string,
  beforeTaskId: string | null,
): ReorderPlan {
  const currentIndex = ordered.findIndex((item) => item.id === taskId);
  if (currentIndex === -1 || ordered.length <= 1) {
    return { kind: 'noop' };
  }
  if (beforeTaskId === taskId) {
    return { kind: 'noop' };
  }

  let resolvedBeforeId: string | null = null;
  if (beforeTaskId !== null) {
    const beforeIndex = ordered.findIndex((item) => item.id === beforeTaskId);
    if (beforeIndex !== -1) {
      if (beforeIndex === currentIndex + 1) {
        return { kind: 'noop' };
      }
      resolvedBeforeId = beforeTaskId;
    }
  }

  if (resolvedBeforeId === null && currentIndex === ordered.length - 1) {
    return { kind: 'noop' };
  }

  const moving = ordered[currentIndex];
  const remaining = ordered.filter((item) => item.id !== taskId);
  const insertIndex =
    resolvedBeforeId === null
      ? remaining.length
      : remaining.findIndex((item) => item.id === resolvedBeforeId);

  const prev = insertIndex > 0 ? remaining[insertIndex - 1] : null;
  const next = insertIndex < remaining.length ? remaining[insertIndex] : null;

  const reordered = [
    ...remaining.slice(0, insertIndex),
    moving,
    ...remaining.slice(insertIndex),
  ];

  if (prev === null && next !== null) {
    const sortOrder = next.sortOrder - SORT_GAP;
    if (!Number.isSafeInteger(sortOrder)) {
      return buildRebalancePlan(reordered);
    }
    return { kind: 'single', taskId, sortOrder };
  }

  if (prev !== null && next === null) {
    const sortOrder = prev.sortOrder + SORT_GAP;
    if (!Number.isSafeInteger(sortOrder)) {
      return buildRebalancePlan(reordered);
    }
    return { kind: 'single', taskId, sortOrder };
  }

  if (prev !== null && next !== null) {
    if (next.sortOrder - prev.sortOrder <= 1) {
      return buildRebalancePlan(reordered);
    }
    const sortOrder = Math.floor((prev.sortOrder + next.sortOrder) / 2);
    return { kind: 'single', taskId, sortOrder };
  }

  return { kind: 'noop' };
}

/**
 * Applies a pending manual reorder directly to an in-memory task list for
 * synchronous Exact `overlay` rendering during `reorderdrop` commits.
 * Returns `null` when the reorder is a no-op.
 */
export function applyTaskReorderToList<
  T extends { id: string; status: string },
>(
  tasks: ReadonlyArray<T>,
  taskId: string,
  beforeTaskId: string | null,
): T[] | null {
  const pending = tasks.filter((t) => t.status === 'pending');
  const logged = tasks.filter((t) => t.status !== 'pending');

  const currentIndex = pending.findIndex((t) => t.id === taskId);
  if (currentIndex === -1 || pending.length <= 1) {
    return null;
  }
  if (beforeTaskId === taskId) {
    return null;
  }

  let resolvedBeforeId: string | null = null;
  if (beforeTaskId !== null) {
    const beforeIndex = pending.findIndex((t) => t.id === beforeTaskId);
    if (beforeIndex !== -1) {
      if (beforeIndex === currentIndex + 1) {
        return null;
      }
      resolvedBeforeId = beforeTaskId;
    }
  }

  if (resolvedBeforeId === null && currentIndex === pending.length - 1) {
    return null;
  }

  const nextPending = [...pending];
  const [moving] = nextPending.splice(currentIndex, 1);
  const insertIndex =
    resolvedBeforeId === null
      ? nextPending.length
      : nextPending.findIndex((t) => t.id === resolvedBeforeId);
  nextPending.splice(insertIndex, 0, moving);

  return [...nextPending, ...logged];
}

/** Trims, filters empty values, and deduplicates task IDs preserving order. */
export function normalizeTaskIds(ids: ReadonlyArray<string>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    const id = typeof raw === 'string' ? raw.trim() : '';
    if (id.length > 0 && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

/**
 * Assigns distinct gapped sort orders for a batch of tasks being reopened to
 * `pending` so no two tasks collide on the same `sort_order`.
 */
export function planBatchReopenSortOrders(
  baseMaxSortOrder: number,
  taskIds: ReadonlyArray<string>,
): Array<{ id: string; sortOrder: number }> {
  const safeBase = Number.isFinite(baseMaxSortOrder)
    ? Math.trunc(baseMaxSortOrder)
    : 0;
  return normalizeTaskIds(taskIds).map((id, index) => ({
    id,
    sortOrder: safeBase + (index + 1) * SORT_GAP,
  }));
}
