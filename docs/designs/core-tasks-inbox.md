# Rigor — Core Tasks Persistence & Functional Inbox (`bandeja`)

*   **Author:** Miguel Ciavato
*   **Status:** Implemented (superseded in part by [`inbox-multiselect-and-editor-polish.md`](./inbox-multiselect-and-editor-polish.md))
*   **Date:** 2026-12-07

> **Post-Implementation Evolution Note:** Following initial implementation and on-device Android verification, synchronous `overlay` reorder handling (`tasksOverlay` in [`features/tasks/data.ts`](../../features/tasks/data.ts) / `export const overlay` in [`app.ts`](../../app.ts)) was added, and [`inbox-multiselect-and-editor-polish.md`](./inbox-multiselect-and-editor-polish.md) superseded `task-row-menu` (`softDeleteTask` / `restoreTask`), single-slot `undoTaskId`, and mobile `<dialog>` editor presentation with multi-select (`BulkSelectionBar`, `setTasksStatus`, `softDeleteTasks`, `restoreTasks`) and a titleless keyboard-synchronized bottom editor.

--------------------------------------------------------------------------------

## Overview

This document defines the design for **Rigor**'s first user-data domain module: local-first SQLite persistence for tasks (alongside a minimal `lists` table) and a functional **Inbox (`bandeja`)** across **Linux desktop (`>= 720px`)** and **Android mobile (`< 720px`)**.

Currently, Rigor has only a navigable shell persisted through `ui_state`. This feature turns `bandeja` — the default mobile landing view and primary quick-capture destination — into a working task inbox. Users can rapidly capture, edit, complete, cancel, soft-delete, undo, review logged items, and manually reorder tasks on both platforms while preserving the **Turquesa Terminal** design system ([`DESIGN.md`](../../DESIGN.md)) and sync-ready SQLite invariants ([`AGENTS.md`](../../AGENTS.md)).

## The Problem

Rigor currently cannot store or manipulate any user tasks:

1. **Empty shell on the primary capture surface:** Android launches directly into `bandeja` (`DEFAULT_MOBILE_ROUTE = 'inbox'`), where the `+` FAB (`module-fab-add`) only displays a placeholder notice. Desktop Linux renders only a static title and `[ ]` empty state with no pending count, menu, or creation trigger.
2. **No sync-ready domain schema yet:** Only migration `001_init` (`_schema_migrations` and `ui_state`) exists. Adding `tasks` without establishing the `lists` foreign-key relationship and the 5-state `status` constraint up front would force SQLite table recreations when Lists and Recurrence are built next.
3. **Closed-task visibility gap before `registro` exists:** In Rigor's workflow (inherited from Memorigi, the reference task manager documented in [`docs/features/`](../features/README.md)), completing or canceling a task hides it from active `bandeja` pending items. Because `registro` (`logbook`) is not yet built, hiding completed tasks without immediate undo and an in-view toggle to inspect logged items would make accidental taps unrecoverable.
4. **Gesture conflict on Android `ModuleSheet`:** `ModuleSheet` currently binds vertical `pan` dismissal across its entire root container (`touch-action="pan-x"`), which blocks vertical scrolling. Introducing a scrollable, reorderable task list requires separating pull-to-dismiss from list scrolling and drag-to-reorder within Expo Exact v1's gesture model (which has no gesture arenas).

The solution adds migration `002` (`lists` + `tasks`), builds a shared `bandeja` module for Linux and Android supporting batch capture, editing, completion, cancellation, soft-deletion, shared undo, logged-item visibility, and manual reordering, and splits `ModuleSheet` into a pinned header pull-down zone above a scrollable, reorderable task list.

## Goals

*   **Sync-ready foundational schema (`002`):** Add `lists` (minimal, empty) and `tasks` (`list_id` nullable FK where `NULL` = `bandeja`, `title`, `notes`, 5-state `CHECK`, gapped integer `sort_order`, `completed_at`) enforcing all four [`AGENTS.md`](../../AGENTS.md) invariants (deterministic UUIDv7, Unix ms UTC timestamps, `deleted_at` tombstones, and partial query indexes `WHERE deleted_at IS NULL`).
*   **Fast, continuous capture (`bandeja`):** Support creating tasks with `title` and optional `notes` via continuous batch entry (saving clears inputs and keeps the editor open; `Enter` saves and `Escape` closes on Linux), appending new tasks to the bottom of `bandeja`.
*   **Task lifecycle with undo and logged-item recovery:** Support tap-to-edit, square (`0px` corner radius) checkbox toggle (`pending` ↔ `completed`), contextual `cancelar` (`completed_at` stays `NULL`) and soft-delete (`eliminar`), a shared temporary `deshacer` snackbar for complete/cancel/delete, and a `⋮` menu toggle (`mostrar completadas` / `ocultar completadas`) to view and reopen closed `bandeja` tasks.
*   **Manual task reordering:** Allow drag-to-reorder on active pending `bandeja` tasks with order persisted in SQLite across restarts.
*   **Desktop Linux and Android mobile parity:** Give Linux desktop the pending count, `⋮` menu, `+` creation trigger, and `1px` row dividers while refining Android `ModuleSheet` (removing `←`, placing `⋮` below the title and count, confining pull-down dismissal to the pinned header and empty-state surface, and keeping rows minimal with long-press contextual menus).
*   **Automated and on-device verification:** Pass `bun run check:fast` (unit tests with `safeIntegers: true`, `PRAGMA foreign_keys = ON`, and migration `002`), `bun run check:linux` (both `shell` and `inbox` E2E Contract suites), and physical Android device testing (`bun exact.mjs verify android` plus manual gesture, scroll, reorder, and cold-restart persistence checks).

## Non-Goals

*   Implementing Lists UI, Groups, or Headings (`lists` remains empty with no synthetic seed rows; `hub-list-personal` stays a shell placeholder until the Lists feature).
*   Implementing dates (`do_date`, `deadline_at`), reminders, recurrence rules (`paused`/`waiting` UI flows), or the `hoy`, `próximo`, and `registro` (`logbook`) views.
*   Implementing subtasks, tags (`#tag`), attachments, task colors/icons, swipe-to-delete, multi-select toolbars, or explicit per-row `⋮` buttons on Android.
*   Implementing user accounts, cloud sync, or subscriptions.

## Open Questions

None.

## Critical User Journeys (CUJs)

### CUJ 1: Rapid batch capture and persistence in `bandeja` (Linux & Android)

*   **Given**: The user opens Rigor on Linux (`bandeja`) or Android (which launches directly into `bandeja` over the Hub) with an empty `tasks` table.
*   **When**: The user taps `+` (`module-fab-add` on Android or `inbox-add-btn` on Linux), types `"comprar café"`, saves (via `Enter` on Linux or `guardar`), immediately types `"revisar PR"` with notes `"validar migración 002"`, saves again, closes the editor (`Escape` or backdrop tap), and restarts the app.
*   **Then**: Both tasks persist in SQLite with `list_id IS NULL` in insertion order (`comprar café` above `revisar PR`), the editor stays open and focused between saves during creation, the pending counter reads `2 pendientes`, and both tasks appear in the same order after a cold relaunch.

### CUJ 2: Completing, undoing, canceling, soft-deleting, and viewing logged items

*   **Given**: `bandeja` contains `"comprar café"` and `"revisar PR"` (`2 pendientes`).
*   **When**: The user checks `"comprar café"`, sees `"tarea completada"` with `deshacer` and taps `deshacer`; then checks `"comprar café"` again, opens the `⋮` menu (`mostrar completadas`), sees `"comprar café"` struck through, and reopens it; finally opens the contextual menu on `"revisar PR"` (right-click on Linux, long-press on Android) to cancel or delete it and optionally undo via the snackbar.
*   **Then**: Completion sets `status = 'completed'` and `completed_at`, hides the task from pending items, decrements the counter, and is reversible via `deshacer` or `mostrar completadas`. Cancellation sets `status = 'canceled'` with `completed_at = NULL`, soft-delete sets `deleted_at` (never shown even when `mostrar completadas` is enabled), and all three transitions can be reversed while the `deshacer` snackbar is active.

### CUJ 3: Editing and manual reordering without breaking Android pull-to-dismiss

*   **Given**: `bandeja` has three pending tasks (`A`, `B`, `C`) on Android (`< 720px`) or Linux (`>= 720px`).
*   **When**: The user taps task `B` to edit its title and notes and saves; drags task `C` above task `A` using the row drag grip; and on Android pulls down from the `bandeja_` header (or uses system Back) to return to the Hub, then reopens `bandeja` and reloads.
*   **Then**: Editing updates `B` and closes the editor. Reordering persists `C, A, B` in SQLite `sort_order` across reloads. On Android, scrolling and dragging tasks inside the list do not accidentally trigger sheet dismissal, while pulling down from the header dismisses `ModuleSheet` to `mobile-hub`.

## Technical Plan (Architecture)

The feature extends Rigor's `feature-sources` architecture with a dedicated `features/tasks/` module and pure domain/database helpers under `core/`, while simplifying `ModuleSheet` in [`features/shell/ui.contract`](../../features/shell/ui.contract) so `InboxView` owns the full `bandeja` interior on both desktop Linux and Android.

### 1. Module Composition & Ownership Boundary

```text
  features/tasks/ui.contract                features/shell/ui.contract
  (InboxView, TaskRow, TaskEditorDialog,    (Desktop pane & thin Android ModuleSheet)
   UndoSnackbar, shapes, resources,   ───▶   use InboxView from "../tasks/ui.contract"
   mutations)                                ModuleSheet passes: onDismiss, onPan,
         │                                   onPanRelease (thin gesture/safe-area shell)
         └──────────────▶ app.contract ◀────────────┘
                                │
                         `contract types`
                                ▼
                        app.contract.d.ts
                                │
          ┌─────────────────────┴─────────────────────┐
          ▼                                           ▼
  features/tasks/data.ts                           app.ts
  Pick<Sources, 'loadInboxTasks' | ...>   ───▶  sources spread +
  + tasksGrants = DB_GRANT                      grants literal array
          │
          ├──▶ core/domain/id.ts (UUIDv7 + deterministic entropy)
          ├──▶ core/domain/tasks.ts (validation, gapped sort_order planner)
          └──▶ core/db/client.ts ──▶ 002_lists_and_tasks.ts ──▶ SQLite (`app:/data/rigor.db`)
```

*   **Clean ownership boundary (no split-brain state):** In Contract, a parent component cannot read a child's `resource` or `state` or invoke a child's internal actions. Therefore, `ModuleSheet` acts as a thin full-screen gesture, transition, and safe-area wrapper owning `dragY`, spring release, and dismiss timers. When `route == "inbox"`, `ModuleSheet` renders `InboxView` directly, passing only `isWide=false`, `onDismiss`, `onPan`, and `onPanRelease`. `InboxView` owns `inboxTasks`, `showLogged`, `task-editor`, `UndoSnackbar`, the header (`view-title`, `module-count`, `module-menu-btn`/`module-menu-inbox`), the task list, and `module-fab-add`. Non-inbox placeholder routes continue using `ModuleSheet`'s static placeholder chrome.
*   **Grant composition:** `features/tasks/data.ts` imports `DB_GRANT` (`'sqlite.open app:/data/rigor.db'`) from [`core/db/client.ts`](../../core/db/client.ts) and exports `tasksGrants = DB_GRANT`. [`app.ts`](../../app.ts) joins grants in a literal array (`export const grants = [shellGrants, tasksGrants].join('\n')`) and spreads `...tasksSources` into `sources`.

### 2. SQLite Migration `002` (`lists` + `tasks`) & Native `bigint` Coercion

Added as `core/db/migrations/002_lists_and_tasks.ts` and registered in `MIGRATIONS` inside [`core/db/migrations.ts`](../../core/db/migrations.ts) (executed atomically via `db.transaction([...])`):

```sql
CREATE TABLE IF NOT EXISTS lists (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL CHECK (length(trim(name)) > 0),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER
);

CREATE TABLE IF NOT EXISTS tasks (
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
);

CREATE INDEX IF NOT EXISTS idx_tasks_list_status_order
  ON tasks(list_id, status, sort_order, created_at)
  WHERE deleted_at IS NULL;
```

*   **Sync-ready invariants:** Both tables enforce UUIDv7 `id`, Unix ms UTC `created_at`/`updated_at`, and `deleted_at` tombstones. Task titles are intentionally non-unique, so `tasks` carries a partial query index (`idx_tasks_list_status_order`) instead of a title unique index. Any name uniqueness index on `lists` is deferred to migration `003` (when `groups` is designed) so we do not prematurely assume global uniqueness over per-group uniqueness.
*   **`lists` stays empty:** No synthetic rows are seeded in `002`. `hub-list-personal` in [`features/shell/ui.contract`](../../features/shell/ui.contract) remains a shell placeholder until the Lists UI feature replaces it.
*   **Native `bigint` coercion:** Exact's native SQLite host returns `bigint` for all `INTEGER` columns ([`app.contract.d.ts`](../../app.contract.d.ts)), whereas `bun:sqlite` returns JS `number` by default. `features/tasks/data.ts` coerces every integer column via `Number(val)` (preserving `null` for nullable `completed_at`), and [`tests/core.test.ts`](../../tests/core.test.ts) enables `safeIntegers: true` and `PRAGMA foreign_keys = ON` on its in-memory SQLite helper.

### 3. Deterministic UUIDv7 Entropy & Gapped Integer Ordering

*   **Deterministic UUIDv7 entropy ([`core/domain/id.ts`](../../core/domain/id.ts)):** `exactTime()` is a built-in Exact runtime resource providing `{ epochAtZero, seed }` (pinnable via `seed N` in `.test.contract`). `features/tasks/ui.contract` declares a single `TaskClock` projection (`epochAtZero`, `seed`) without duplicating `seed` into [`features/shell/ui.contract`](../../features/shell/ui.contract). `createTask` truncates `nowMs` to an integer, advances an in-memory monotonic `sequence`, and passes `(seed, ts, sequence)` into a pure `deriveUuidV7Entropy` helper in `core/domain/id.ts` (reusable by future `lists`/`groups`/`headings` modules). This produces distinct 10-byte outputs for consecutive saves sharing the same `nowMs` and `seed` within a session without calling `Date.now()` or `Math.random()`.
*   **Gapped `INTEGER` `sort_order` (`SORT_GAP = 1024`):**
    *   **Insert & reopen:** New pending tasks (and closed tasks reopened to `pending`) append to the bottom of active pending `bandeja` tasks (`list_id IS NULL AND status = 'pending' AND deleted_at IS NULL`), computed atomically inside SQLite (`COALESCE((SELECT MAX(sort_order) ...), 0) + 1024`) to prevent races with concurrent reorders.
    *   **Reorder:** Exact's `reorderdrop` event delivers `(draggedKey: string, beforeKey: option<string>)` (where `none` means drop at end). `reorderTask` accepts `[taskId, beforeTaskId, nowMs]`, resolves `beforeTaskId` against active `status = 'pending'` Inbox rows, and computes a midpoint for single-row updates or an atomic `db.transaction([...])` rebalance spaced by `1024` when adjacent gaps collapse (`next - prev <= 1`). Dropping a task onto itself or its current position is a no-op; an unknown `beforeTaskId` appends to the end.

### 4. Data Source Contract, Status Transitions & Unified Undo

`features/tasks/data.ts` exposes seven typed `Sources` handlers:

| Source | Arguments | Return Shape | Behavior |
| :--- | :--- | :--- | :--- |
| `loadInboxTasks` | `[includeLogged: bool]` | `InboxSnapshot` | Queries active pending Inbox tasks (`list_id IS NULL AND deleted_at IS NULL AND status = 'pending'`) ordered by `sort_order ASC, created_at ASC`. When `includeLogged` is `true`, appends up to `LIMIT 100` `completed`/`canceled` Inbox tasks ordered by `COALESCE(completed_at, updated_at) DESC`. Returns an empty snapshot on `'bake'` (Exact's compile-time static pre-evaluation where SQLite is unavailable). |
| `createTask` | `[title: string, notes: string, nowMs: number, seed: number]` | `TaskMutationReply` | Trims `title` (returns `{ ok: false, ... }` if empty), truncates `nowMs`, generates UUIDv7, inserts `status = 'pending'` at `MAX(pending sort_order) + 1024`. |
| `updateTask` | `[taskId: string, title: string, notes: string, nowMs: number]` | `TaskMutationReply` | Validates non-empty trimmed `title`, updates `title`, `notes`, `updated_at`. |
| `setTaskStatus` | `[taskId: string, status: string, nowMs: number]` | `TaskMutationReply` | Validates `status` against `TASK_STATUSES`. Supports `pending` → `completed` (`completed_at = ts`), `pending` → `canceled` (`completed_at = NULL`), and `completed`/`canceled` → `pending` (`completed_at = NULL`, `sort_order = MAX(pending) + 1024`). |
| `softDeleteTask` | `[taskId: string, nowMs: number]` | `TaskMutationReply` | Sets `deleted_at = ts, updated_at = ts`. Excluded from all `bandeja` queries regardless of `includeLogged`. |
| `restoreTask` | `[taskId: string, prevStatus: string, prevCompletedAt: number \| null, nowMs: number]` | `TaskMutationReply` | Shared undo handler for complete, cancel, and soft-delete: restores `status`, `completed_at`, and `deleted_at = NULL`. |
| `reorderTask` | `[taskId: string, beforeTaskId: string \| null, nowMs: number]` | `TaskMutationReply` | Reorders an active pending Inbox task before `beforeTaskId` (or to end when `null`) using gapped `sort_order` or atomic transactional rebalance. |

*   **UI transition and undo rules:** Tapping a row's checkbox toggles `pending` → `completed`, or reopens `completed`/`canceled` → `pending`. The row context menu shows `cancelar` only on `pending` rows. Reopening a closed task does not trigger the undo snackbar. A new undoable action (complete, cancel, or soft-delete) replaces any active snackbar and resets its 4000ms timer.

### 5. Android Split-Zone Gesture Layout & Desktop Linux Parity

Because Expo Exact v1 has no gesture arenas, binding `pan` on the root `ModuleSheet` blocks vertical scrolling. `InboxView` splits vertical gesture ownership into two non-overlapping zones on Android:

```text
  Android ModuleSheet (< 720px, navigationPresentation="fullscreen")
  ┌──────────────────────────────────────────────────────┐
  │  [Header Pan-Zone]  testId="module-header"           │  ← always pulls down 1:1
  │  pan=onPan panrelease=onPanRelease                   │    with spring velocity;
  │            (icon)  bandeja_                          │    no `←` button; `⋮`
  │                 2 pendientes                         │    centered below count
  │                     ⋮                                │
  ├──────────────────────────────────────────────────────┤
  │  list (virtualized=true, reorderdrop=dropTask)       │  ← free vertical scroll;
  │   ┌────────────────────────────────────────────────┐ │    drag grip on pending
  │   │ [ ]  comprar café                         ≡    │ │    rows only; long-press
  │   │ [ ]  revisar PR                           ≡    │ │    opens `task-row-menu`
  │   └────────────────────────────────────────────────┘ │
  │  (When 0 visible tasks: empty-state also binds pan)  │
  ├──────────────────────────────────────────────────────┤
  │  [Opaque Footer]  UndoSnackbar (optional) +  [+] FAB │  ← 56×56 centered FAB
  └──────────────────────────────────────────────────────┘
```

*   **Android dismissal paths:** Remove `←` (`module-dismiss`) from `ModuleSheet` and place `⋮` (`module-menu-btn`) centered below the title and pending count. Users dismiss to Hub via four conflict-free paths: downward `pan` on `module-header`, downward `pan` on `empty-state` (when empty), Android system `Back`, or `⋮` → `volver al hub`.
*   **Desktop Linux parity (`>= 720px`):** `InboxView` renders a top header row (`bandeja_`, tabular pending count, `⋮` menu with `mostrar completadas`/`ocultar completadas`, and `+ añadir tarea` button) above the reorderable task list. Desktop rows use `1px solid line.hairline` dividers between items ([`DESIGN.md`](../../DESIGN.md)), while Android rows omit dividers and separate items via vertical spacing and surface contrast.
*   **Batch capture & interaction model:**
    *   Tapping `+` opens a modal `task-editor` dialog (`title` + `notes`) backed by a queued create mutation so rapid `Enter` presses are never dropped. On successful creation, the draft clears and focus returns to the title input; on edit save, the dialog closes.
    *   Checkboxes are custom square (`0px` radius) `role="checkbox"` buttons (`44×44` desktop / `48×48` Android).
    *   A single shared `task-row-menu` popover (aimed at the active row via `aimTask(t.id)`, which stores the targeted task ID before opening the shared popover) handles `editar`, `completar`/`reabrir`, `cancelar`, and `eliminar`, triggered by right-click on Linux and long-press on Android.

## Alternatives Considered

### Alternative A: Migration `002` with `tasks` only or without `notes` and `sort_order`

*   **Pros**: Skipping `lists` avoids an unused table before Lists UI exists; omitting `notes` and `sort_order` reduces initial editor and repository scope.
*   **Cons**: In SQLite, adding a strict `FOREIGN KEY (list_id) REFERENCES lists(id)` to an existing `tasks` table later requires recreating the table. Omitting `notes` and `sort_order` leaves `bandeja` missing fields needed for daily capture.
*   **Reason for Rejection**: Creating the minimal `lists` table alongside `tasks` establishes the `list_id` foreign key from migration `002` while leaving `lists` empty until Lists UI is built.

### Alternative B: Keeping completed tasks at the bottom of `bandeja` or hiding them without a `⋮` toggle

*   **Pros**: Keeping completed tasks inline avoids snackbar timers and `showLogged` state; omitting the `⋮` toggle simplifies the menu.
*   **Cons**: Keeping completed tasks inline breaks the default Inbox model where closed tasks leave the active list. Hiding them without a `⋮` toggle makes completed tasks unreachable once the snackbar expires because `registro` (`logbook`) is not yet built.
*   **Reason for Rejection**: Hiding completed items with a shared `deshacer` snackbar and a `mostrar completadas` / `ocultar completadas` toggle preserves Inbox semantics while providing a recovery path before `registro` exists.

### Alternative C: Single-task capture, deferring cancel/delete, or deferring manual reordering

*   **Pros**: Smaller first slice with fewer UI states, fewer contextual actions, and no drag-to-reorder coordination inside `ModuleSheet`.
*   **Cons**: Closing the editor after every save slows down rapid multi-task capture (`bandeja`'s primary workflow), and omitting cancel, soft-delete, or manual reordering leaves basic task triage incomplete.
*   **Reason for Rejection**: Continuous batch entry, contextual cancel/delete, and manual reordering are core to making `bandeja` usable as a standalone daily inbox.

### Alternative D: Single unified `scroll` surface with fallback reordering, dedicated reorder mode, or `scrolldragend` overscroll dismissal

*   **Pros**: A single `scroll` surface lets the header scroll off-screen on long lists; `scrolldragend` would add a fifth dismissal path on Android.
*   **Cons**: Without gesture arenas in Exact v1, an outer `scroll` absorbs vertical drags and `virtualized=true` `list` cannot wrap a non-virtualized header, forcing fallback Move Up/Down menus or an extra tap into a dedicated reorder mode. Adding `scrolldragend` dismissal on top of the pinned header pan-zone risks accidental dismissals when scrolling back to the top of a long list.
*   **Reason for Rejection**: Separating the pinned header pan-zone from the virtualized reorderable `list` below resolves the three-way gesture conflict within Exact v1's primitives without unnecessary overscroll heuristics.

### Alternative E: Floating-point (`REAL`) midpoints for `sort_order`

*   **Pros**: Simple midpoint arithmetic without a rebalance routine initially.
*   **Cons**: IEEE 754 double precision exhausts distinguishable midpoints after roughly 52 consecutive insertions between the same two neighbors, causing silent ordering ties.
*   **Reason for Rejection**: Gapped `INTEGER` (`SORT_GAP = 1024`) keeps normal reorders to a single-row update and uses an explicit transactional rebalance (`db.transaction([...])`) when a gap collapses.

### Alternative F: Explicit `⋮` action button on every Android task row

*   **Pros**: Higher visual discoverability for row actions (`cancelar`, `eliminar`) without knowing about long-press.
*   **Cons**: Adds horizontal chrome to every row on narrow `360dp` screens, reducing space for long task titles and the drag grip.
*   **Reason for Rejection**: Preserving horizontal space on `360dp` screens outweighs a redundant per-row button when long-press (`contextPopover`) is standard on Android.

--------------------------------------------------------------------------------

## Risks & Limits

*   **Logged-item query bound (`LIMIT 100`):** While `showLogged` is enabled, `loadInboxTasks(true)` caps `completed`/`canceled` rows at the 100 most recent items (`COALESCE(completed_at, updated_at) DESC LIMIT 100`) to prevent unbounded bridge serialization and `bigint` coercion latency on every mutation refresh. Full chronological history is deferred to `registro` (`logbook`).
*   **Single-slot undo overwrite:** Completing, canceling, or soft-deleting a second task while the 4-second `deshacer` snackbar is active overwrites the previous undo target and resets the timer. Completed and canceled tasks remain recoverable via `mostrar completadas`; soft-deleted tasks overwritten before undo are not recoverable from UI.
*   **SQLite write failures:** If a mutation returns `{ ok: false, error }`, editor actions retain the user's draft and display `no se pudo guardar · reintentar` inline, while non-editor actions (`setTaskStatus`, `softDeleteTask`, `restoreTask`, `reorderTask`) display the error in the existing `role="status"` snackbar slot rather than failing silently.
*   **Short-list blank-area drags on Android:** When `bandeja` has 1–3 tasks (not empty, not overflowing), dragging downward on blank space below the last row does not dismiss `ModuleSheet`. Dismissal remains available via the pinned `module-header` pan-zone, system `Back`, and `⋮` → `volver al hub`.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Hermes & test-clock determinism:** No `Date.now()` or `Math.random()` anywhere in [`app.ts`](../../app.ts), `core/`, or `features/tasks/data.ts`. Timestamps come from `clock.epochAtZero + performanceNow()` truncated to integers, UUIDv7 entropy comes from `exactTime().seed` plus an in-memory monotonic counter, and snackbar auto-dismiss uses keyed `after(4000, clearUndo)` without re-checking `performanceNow() > deadline`.
*   **Native SQLite type safety & atomicity:** All SQLite `INTEGER` columns are coerced via `Number(...)` to handle Exact's `bigint` native return type. Migration `002` and `sort_order` gap rebalancing run inside `db.transaction([...])`.
*   **Accessibility & contrast:** Custom square checkboxes expose `role="checkbox"`, `aria-checked`, `aria-label`, and `44×44` (`48×48` Android) touch targets. Snackbar updates use `role="status"`. Task rows use `min-width=0` and `box-sizing="border-box"` so long titles do not clip under Android `fontScale >= 1.3`. `bun exact.mjs forma check .` must pass with zero warnings.
*   **Local-only storage:** All task data remains exclusively in `app:/data/rigor.db` with soft-delete tombstones (`deleted_at`) ready for future sync.

--------------------------------------------------------------------------------

## Additional Resources

*   [`docs/designs/exact-scaffolding.md`](./exact-scaffolding.md) — Core Exact scaffolding, SQLite invariants, and CI pipeline.
*   [`docs/designs/mobile-hub-navigation.md`](./mobile-hub-navigation.md) — Android Hub + `ModuleSheet` navigation architecture.
*   [`DESIGN.md`](../../DESIGN.md) — **Turquesa Terminal** design system (square checkboxes, `2px` controls, `task-editor-sheet`, snackbar, and host list rules).
*   [`docs/features/02-navegacion-y-vistas-principales/bandeja-de-entrada-inbox.md`](../features/02-navegacion-y-vistas-principales/bandeja-de-entrada-inbox.md) — Inherited Inbox functional specification.
*   [`docs/features/04-tareas-y-edicion/editor-de-tareas.md`](../features/04-tareas-y-edicion/editor-de-tareas.md) — Inherited task editor and batch-entry specification.

## Future Improvements

*   **Lists, Groups, and Headings (`003`):** Build Lists UI, replace the `hub-list-personal` shell placeholder with real `lists` rows, add `groups` + `headings` (`heading_id` on `tasks`), and define the `lists` name uniqueness index scoped to groups.
*   **Dates, `hoy`, and `próximo`:** Add `do_date`, `reminder_at`, `deadline_at`, the `hoy` segmented focus card (`N/M`), and `VENCIDAS` grouping.
*   **`registro` (`logbook`), `#tags`, and subtasks:** Surface completed and canceled tasks across all lists chronologically in `registro`, and add tags, subtasks, and multi-select actions.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

Implementation is divided into **4 incremental phases**, each leaving the repository buildable and verifiable before moving to the next phase.

### Phase 1: Schema `002`, Pure Domain Logic & Core Unit Tests

#### 1. [`core/db/migrations/002_lists_and_tasks.ts`](../../core/db/migrations/002_lists_and_tasks.ts) (Create)

*   **Type / Scope**: SQLite migration (`version: 2`, `name: '002_lists_and_tasks'`).
*   **Proposed Changes**: Export `migration002ListsAndTasks: Migration` creating `lists`, `tasks` (`list_id TEXT REFERENCES lists(id)`, `title CHECK (length(trim(title)) > 0)`, `notes DEFAULT ''`, 5-state `status CHECK`, `sort_order INTEGER DEFAULT 0`, `completed_at INTEGER`, `created_at`, `updated_at`, `deleted_at`), and `idx_tasks_list_status_order` (`WHERE deleted_at IS NULL`). Do not insert seed rows or a premature global `lists.name` unique index.

#### 2. [`core/db/migrations.ts`](../../core/db/migrations.ts) (Modify)

*   **Type / Scope**: SQLite migration runner registry.
*   **Proposed Changes**: Import `migration002ListsAndTasks` and append it to `MIGRATIONS` so `runMigrations` applies `001` → `002` atomically via `db.transaction([...])` and advances `PRAGMA user_version` to `2`.

#### 3. [`core/domain/id.ts`](../../core/domain/id.ts) (Modify)

*   **Type / Scope**: Shared deterministic UUIDv7 module (Hermes-safe).
*   **Proposed Changes**: Add pure helper `deriveUuidV7Entropy(seed: number, nowMs: number, sequence: number): Uint8Array` using `Math.imul` mixing to produce distinct 10-byte outputs for consecutive `sequence` values sharing the same `nowMs` and `seed` within a session, keeping all UUIDv7 helpers centralized for `tasks`, `lists`, `groups`, and `headings`.

#### 4. [`core/domain/tasks.ts`](../../core/domain/tasks.ts) (Create)

*   **Type / Scope**: Pure TypeScript task domain module (Hermes-safe, zero `Date.now()` / `Math.random()`).
*   **Proposed Changes**:
    *   Export `TASK_STATUSES = ['pending', 'completed', 'canceled', 'paused', 'waiting'] as const`, `type TaskStatus = (typeof TASK_STATUSES)[number]`, `const SORT_GAP = 1024`, and:
        ```ts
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
        ```
    *   Export `normalizeTaskTitle(raw: string): string | null` (trims and returns `null` if empty) and `isTaskStatus(raw: string): raw is TaskStatus`.
    *   Export `planTaskReorder(ordered: ReadonlyArray<{ id: string; sortOrder: number }>, taskId: string, beforeTaskId: string | null)` returning `{ kind: 'noop' }`, `{ kind: 'single', taskId: string, sortOrder: number }`, or `{ kind: 'rebalance', updates: Array<{ id: string; sortOrder: number }> }`. Dropping onto self or current position returns `'noop'`; unknown `beforeTaskId` appends to end; collapsed gap (`next - prev <= 1`) triggers `'rebalance'` spaced by `SORT_GAP`.

#### 5. [`tests/core.test.ts`](../../tests/core.test.ts) (Modify)

*   **Type / Scope**: Unit tests (`bun test`) for `core/db` and `core/domain`.
*   **Proposed Changes**:
    *   Update `createInMemorySqliteHandle()` to open `new BunSqlite(':memory:', { safeIntegers: true })` and execute `raw.exec('PRAGMA foreign_keys = ON')` so unit tests mirror Exact's native `bigint` returns and FK enforcement.
    *   Update the existing migration idempotency assertions (lines 113 and 118) to expect `PRAGMA user_version == 2` and 2 rows (`001_init`, `002_lists_and_tasks`) in `_schema_migrations`.
    *   Add migration `002` tests: rejecting empty `title` and invalid `status`, accepting all 5 canonical statuses, and enforcing `list_id` FK against `lists(id)`.
    *   Add `core/domain/id.ts` and `core/domain/tasks.ts` tests: distinct `deriveUuidV7Entropy` outputs for consecutive `sequence` values with identical `nowMs` and `seed`, `normalizeTaskTitle`, and `planTaskReorder` (`noop`, head/tail/middle single-row updates, unknown `beforeTaskId` fallback, and `1024`-spaced rebalance).

*   **Phase 1 Checkpoint:** `bun test tests/core.test.ts` exits `0`.

---

### Phase 2: Tasks Data Seam, Shared `InboxView`, Shell Integration & Types

#### 6. [`features/tasks/data.ts`](../../features/tasks/data.ts) (Create)

*   **Type / Scope**: Tasks `feature-sources` data module.
*   **Proposed Changes**:
    *   Import `DB_GRANT` (`'sqlite.open app:/data/rigor.db'`) and `openAppDb` from [`core/db/client.ts`](../../core/db/client.ts); export `tasksGrants = DB_GRANT` and `tasksSources: Pick<Sources, 'loadInboxTasks' | 'createTask' | 'updateTask' | 'setTaskStatus' | 'softDeleteTask' | 'restoreTask' | 'reorderTask'>`.
    *   Truncate every incoming `nowMs` (`Number.isFinite(nowMs) && nowMs >= 0 ? Math.trunc(nowMs) : 0`, matching [`features/shell/data.ts`](../../features/shell/data.ts#L31)) before calling `createUuidV7` or binding SQLite `INTEGER` timestamps.
    *   Coerce every SQLite `INTEGER` column with `Number(...)` (preserving `null` for nullable `completed_at`).
    *   Maintain an in-memory monotonic `sequence` counter passed to `deriveUuidV7Entropy(seed, ts, ++sequence)`.
    *   In `loadInboxTasks([includeLogged])`, catch `error.code === 'bake'` (Exact's compile-time pre-evaluation) and return `{ tasks: [], pendingCount: 0, loggedCount: 0 }`; otherwise query pending Inbox tasks ordered by `sort_order ASC, created_at ASC`, count `pendingCount` and `loggedCount`, and when `includeLogged` is `true` append `status IN ('completed', 'canceled')` ordered by `COALESCE(completed_at, updated_at) DESC LIMIT 100`.
    *   In `createTask`, compute `sort_order` atomically inside `INSERT` (`COALESCE((SELECT MAX(sort_order) FROM tasks WHERE list_id IS NULL AND status = 'pending' AND deleted_at IS NULL), 0) + 1024`).
    *   In `setTaskStatus`, validate `isTaskStatus(status)`; set `completed_at = ts` for `'completed'`, `completed_at = NULL` for `'canceled'`, and `completed_at = NULL, sort_order = MAX(pending) + 1024` when reopening to `'pending'`. Return `{ ok: false, taskId, error }` on invalid input or missing row.
    *   In `softDeleteTask`, set `deleted_at = ts, updated_at = ts`.
    *   In `restoreTask([taskId, prevStatus, prevCompletedAt, nowMs])`, restore `status = prevStatus`, `completed_at = prevCompletedAt`, `deleted_at = NULL`, `updated_at = ts`.
    *   In `reorderTask([taskId, beforeTaskId, nowMs])`, query active pending Inbox tasks, compute `planTaskReorder`, and execute `noop`, single `db.execute`, or atomic `db.transaction([...])` rebalance.

#### 7. [`features/tasks/ui.contract`](../../features/tasks/ui.contract) (Create)

*   **Type / Scope**: Tasks Contract module (owns full `bandeja` interior on both desktop Linux and Android).
*   **Proposed Changes**:
    *   Declare exact Contract shapes:
        ```contract
        shape TaskClock
          epochAtZero: number
          seed: number

        shape TaskItem
          id: string
          title: string
          notes: string
          status: string
          sortOrder: number
          completedAt: option<number>
          createdAt: number
          updatedAt: number

        shape InboxSnapshot
          tasks: TaskItem[]
          pendingCount: number
          loggedCount: number

        shape TaskMutationReply
          ok: bool
          taskId: string
          error: string
        ```
    *   Declare resources `inboxTasks = loadInboxTasks(showLogged)` and `clock = exactTime() as shape TaskClock else empty()`, plus mutations `taskCreated` (`queue refreshes inboxTasks then afterCreate`), `taskUpdated`, `taskStatusSet`, `taskDeleted`, `taskRestored`, and `taskReordered` (each refreshing `inboxTasks`).
    *   Implement `InboxView` (`props`: `isWide: bool`, `onDismiss: action`, `onPan: action`, `onPanRelease: action`), `TaskRow`, `TaskEditorDialog`, and `UndoSnackbar`:
        *   **Header:** On desktop (`isWide`), renders `bandeja_` (`testId="view-title"`), tabular `${pendingCount} ${pendingCount == 1 ? "pendiente" : "pendientes"}` (`testId="inbox-pending-count"`), `⋮` (`testId="inbox-menu-btn"`, `mostrar completadas`/`ocultar completadas`), and `+ añadir tarea` (`testId="inbox-add-btn"`). On Android (`not isWide`), renders the centered header pan-zone (`testId="module-header"`, `pan=onPan panrelease=onPanRelease touch-action="pan-x"`) with icon, `bandeja_` (`testId="view-title"`), `${pendingCount} ${pendingCount == 1 ? "pendiente" : "pendientes"}` (`testId="module-count"`), and `⋮` (`testId="module-menu-btn"`, popover `module-menu-inbox` containing `mostrar completadas`/`ocultar completadas` and `volver al hub` `testId="module-menu-hub"`).
        *   **Task list:** `list id="inbox-list" appearance="none" virtualized=true reorderdrop=dropTask` (with `1px solid line.hairline` dividers on Linux and borderless spacing on Android). `dropTask(draggedId: string, beforeId: option<string>)` invokes `reorderTask(draggedId, beforeId, nowMs)`. Each `TaskRow` renders: a square (`0px` corner radius) `role="checkbox"` button (`44×44` desktop / `48×48` Android; `18×18` inner box with `brand.fill` + `symbol:checkmark` for `completed`, muted `symbol:close` for `canceled`; `haptic("success")` on Android completion), tappable title (struck through for `completed`/`canceled`) + single-line ellipsis `notes` preview (`min-width=0`, `box-sizing="border-box"`), and drag grip `box reorderFor="inbox-list" touch-action="none"` rendered **only on `pending` rows**.
        *   **Empty state:** Renders `[ ]` (`testId="empty-state"`), binding `pan=onPan panrelease=onPanRelease touch-action="pan-x"` when `not isWide`.
        *   **Android footer:** Opaque footer hosting `UndoSnackbar` (when active) and centered `56×56` `+` FAB (`testId="module-fab-add"`) opening `task-editor` in create mode.
        *   **Shared contextual menu:** One `column id="task-row-menu" popover="auto" role="menu"` (`surface.card`) aimed via `aimTask(t.id)` containing `editar`, `completar`/`reabrir`, `cancelar` (shown only for `pending` rows), and `eliminar`; bound to `contextmenu` on Linux and `contextPopover` (long-press only) on Android.
        *   **Batch-entry editor:** `dialog id="task-editor" closedby="any"` (`surface.page`, `border-top="2px solid accent.text"`, `width="100%" box-sizing="border-box"`, `max-width="32rem"` on Linux). `input` (`title`, `submit=saveTask`) + `textarea` (`notes`, `Control+Enter`/`Meta+Enter` saves) + `guardar` / `cancelar`. On `afterCreate` (`ok == true`), clears draft and calls `focus("task-title-input")` keeping the dialog open; on edit save, calls `close("task-editor")` imperatively; on failure, retains draft and renders `no se pudo guardar · reintentar` (`testId="task-editor-error"`).
        *   **Undo & error snackbar:** Keyed `task hideUndo when undoTaskId != "" key=undoToken { after(4000, clearUndo) }`, `role="status"` (`testId="undo-snackbar"`), displaying `tarea completada` / `tarea cancelada` / `tarea eliminada` + `deshacer` (`testId="undo-btn"`) invoking `restoreTask`, or displaying non-editor mutation errors when `ok == false`.
    *   Stable `testId`s: `inbox-view`, `view-title`, `empty-state`, `module-header`, `module-count`, `module-menu-btn`, `module-menu-hub`, `module-fab-add`, `inbox-pending-count`, `inbox-menu-btn`, `inbox-toggle-logged`, `inbox-add-btn`, `inbox-list`, `task-row-<id>`, `task-check-<id>`, `task-grip-<id>`, `task-row-menu`, `task-menu-edit`, `task-menu-toggle`, `task-menu-cancel`, `task-menu-delete`, `task-editor`, `task-title-input`, `task-notes-input`, `task-save-btn`, `task-editor-error`, `undo-snackbar`, `undo-btn`.

#### 8. [`features/shell/ui.contract`](../../features/shell/ui.contract) (Modify)

*   **Type / Scope**: Shell Contract view (desktop pane + thin Android `ModuleSheet`).
*   **Proposed Changes**:
    *   Import `InboxView` from `../tasks/ui.contract`; keep `shape Clock { epochAtZero: number }` minimal (no duplicated `seed`).
    *   On desktop (`isWide`), mount `InboxView(isWide=true, onDismiss=dismissToHub, onPan=noopPan, onPanRelease=noopPanRelease)` when `desktopRoute == "inbox"`, keeping placeholder panes for other routes.
    *   On Android `ModuleSheet`:
        *   Keep `ModuleSheet` as the outer full-screen translation, spring release, safe-area, and `dismissTimer` shell; remove `pan`/`panrelease`/`touch-action="pan-x"` from its root `column`.
        *   When `route == "inbox"`, render `InboxView(isWide=false, onDismiss=onDismiss, onPan=onPan, onPanRelease=onPanRelease)` directly inside `ModuleSheet`.
        *   For non-inbox placeholder routes (`today`, `upcoming`, `lists`, `logbook`), remove `←` (`module-dismiss`), move `⋮` (`module-menu-btn`) centered below the title and `module-count`, and bind `pan`/`panrelease`/`touch-action="pan-x"` on the header (`testId="module-header"`) and placeholder `empty-state`.

#### 9. [`app.ts`](../../app.ts) & [`app.contract.d.ts`](../../app.contract.d.ts) (Modify)

*   **Type / Scope**: Root source/grant composition and generated Contract types.
*   **Proposed Changes**: Import `tasksGrants` and `tasksSources` in `app.ts`, compose `grants = [shellGrants, tasksGrants].join('\n')` and `sources = { ...shellSources, ...tasksSources }`, and run `bun run types:gen` to update `app.contract.d.ts` (adding the 7 task `Sources` signatures and updating the internal unexported `exactTime()` alias to include `seed`).

*   **Phase 2 Checkpoint:** `bun run check:fast` exits `0` (`tests/core.test.ts`, `contract build`, `contract types --check`, and `forma check .`).

---

### Phase 3: E2E Contract Tests, Package Scripts & Device Verification

#### 10. [`package.json`](../../package.json) (Modify)

*   **Type / Scope**: Repository verification scripts.
*   **Proposed Changes**: Update `check:linux` to execute both `tests/shell.test.contract` and `tests/inbox.test.contract` after building the Linux binary (`bun exact.mjs linux && bun exact.mjs test linux tests/shell.test.contract && bun exact.mjs test linux tests/inbox.test.contract`).

#### 11. [`tests/shell.test.contract`](../../tests/shell.test.contract) (Modify)

*   **Type / Scope**: Existing shell E2E Contract suite.
*   **Proposed Changes**:
    *   Line 61: replace `tap "module-dismiss"` with `tap "module-menu-btn"` followed by `tap "module-menu-hub"` (testing menu dismissal alongside `back` on line 50).
    *   Lines 71–78 (`supports long-tap context menu on module FAB`): dismiss `inbox` via `back` and open `hub-list-personal` (`lists`) before long-pressing `module-fab-add` so it continues testing placeholder `fab-menu-heading` / `module-status` (matching Android lines 147–160).
    *   Lines 85, 101, 113: update drag targets from `"mobile-module-inbox"` to `"module-header"` to test the pinned header pan-zone explicitly.

#### 12. [`tests/inbox.test.contract`](../../tests/inbox.test.contract) (Create)

*   **Type / Scope**: New E2E Contract test suite for `bandeja` across Linux desktop (`1024x700`), Linux narrow (`390x844`), and `on android`.
*   **Proposed Changes**: Cover:
    *   Batch entry creation of multiple tasks (verifying editor stays open on create, appends to bottom, updates singular/plural `1 pendiente` / `2 pendientes`, and persists across `reload`).
    *   Tap-to-edit updating `title`/`notes` and closing the editor.
    *   Checkbox completion hiding the task, showing `undo-snackbar`, reversing via `undo-btn`, and inspecting/reopening closed tasks via `inbox-toggle-logged` (`mostrar completadas`).
    *   Contextual `cancelar` and `eliminar` (soft-delete) with shared `deshacer` undo and confirmation that soft-deleted tasks stay hidden even when `mostrar completadas` is enabled.
    *   Manual drag-to-reorder persisting new order across `reload` (using Exact's `clock data` and `clock settle` test helpers between consecutive drags to flush async SQLite refreshes and animations).
    *   `on android` tests verifying batch creation, completion/undo, and `module-header` downward `pan` dismissal to `mobile-hub` while tasks are present.

*   **Phase 3 Checkpoint:** `bun run check:linux` and `bun exact.mjs verify android` exit `0`.

---

### Phase 4: Design Documentation Sync

#### 13. [`docs/designs/mobile-hub-navigation.md`](./mobile-hub-navigation.md) & [`DESIGN.md`](../../DESIGN.md) (Modify)

*   **Type / Scope**: Design documentation sync.
*   **Proposed Changes**: Update the Android `ModuleSheet` header and gesture description (no `←`, `⋮` centered below title and count, pinned `module-header` pan-zone above scrollable/reorderable `list`) so design docs stay aligned with the implementation.

### Verification Plan

*   **Contract Type Sync:** Run `bun run types:gen` and confirm `git diff app.contract.d.ts` reflects only the 7 `features/tasks` sources and the updated internal `exactTime()` `seed` alias.
*   **Fast Checks (`check:fast`):** Run `bun run check:fast` and verify exit `0`:
    *   `bun test tests/core.test.ts` passes all unit tests with `safeIntegers: true` and `PRAGMA foreign_keys = ON`.
    *   `bun exact.mjs contract build app.contract --json --errors-only` outputs `[]`.
    *   `bun exact.mjs contract types --check app.contract` exits `0`.
    *   `bun exact.mjs forma check .` exits `0` with zero contrast or token warnings.
*   **Linux Build & E2E Contract Suites (`check:linux`):** Run `bun run check:linux` and confirm both `tests/shell.test.contract` and `tests/inbox.test.contract` pass on the freshly built Linux binary.
*   **Physical Android Device Verification (USB):**
    *   Run `bun exact.mjs verify android` against the USB-connected device and confirm all `on android` tests in both `tests/shell.test.contract` and `tests/inbox.test.contract` pass with zero blocking findings in light/dark mode and accessibility tree inspection (`tree --ax`).
    *   Manually verify on device: batch entry with soft keyboard focus, completing/canceling/soft-deleting with `deshacer` snackbar and `mostrar completadas`, dragging a task to reorder, scrolling a long list, pulling down from `module-header` to dismiss to Hub, and cold-relaunching the app to confirm SQLite persistence.

--------------------------------------------------------------------------------

*Drafted with EGM*
