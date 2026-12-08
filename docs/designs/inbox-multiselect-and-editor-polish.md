# Inbox Multi-Select Toolbar, Smooth Mobile Editor & App Icon

> **Date:** 2026-12-07
> **Author:** Miguel Ciavato
> **Status:** Implemented (fast checks verified; Linux/Android host suites pending)
> **Scope:** [`DESIGN.md`](../../DESIGN.md), [`app.forma`](../../app.forma), [`app.json`](../../app.json), [`assets/icon.png`](../../assets/icon.png), [`assets/icon-monochrome.png`](../../assets/icon-monochrome.png), [`core/domain/tasks.ts`](../../core/domain/tasks.ts), [`features/tasks/data.ts`](../../features/tasks/data.ts), [`features/tasks/ui.contract`](../../features/tasks/ui.contract), [`features/shell/ui.contract`](../../features/shell/ui.contract), [`app.contract.d.ts`](../../app.contract.d.ts), [`tests/core.test.ts`](../../tests/core.test.ts), [`tests/inbox.test.contract`](../../tests/inbox.test.contract)

---

## 1. Context & Goal

Refines Rigor's functional `bandeja` (Inbox) across Android (`< 720px`) and Desktop Linux (`>= 720px`) to replace per-row context dialogs with **bulk multi-selection**, smooth out the mobile task editor's keyboard appearance, remove redundant titles and input borders, codify the borderless-filled-input rule in **Turquesa Terminal** ([`DESIGN.md`](../../DESIGN.md)), and add the `rg_` application launcher icons.

---

## 2. Multi-Select & Batch Persistence

- **Selection lifecycle ([`features/tasks/ui.contract`](../../features/tasks/ui.contract)):**
  - Long-pressing a row on Android or right-clicking on Desktop (`contextmenu`) toggles the task in `selectedIds` (`haptic("selection")` on mobile) and enters selection mode (`selectionMode = selectedIds.length > 0`).
  - Outside selection mode, tapping a row opens the editor (`openEdit`) and tapping the left checkbox completes/reopens the task. Inside selection mode, tapping either the row or its checkbox toggles selection (deselecting the last task exits automatically), reorder grips hide to avoid gesture conflicts, and `SelectionStatusStrip` shows the pluralized count + `selection-exit-btn` (plus `Escape` on physical keyboards).
  - Selected `TaskRow` styling preserves the borderless-filled rule: mobile switches selected row fill from `surface.card` to `surface.page` with a full 4-sided `1px solid accent.text` border (`border`, `border-left`, `border-bottom`), while desktop uses `surface.card` with `border-left="2px solid accent.text"`.
  - `selectedIds` resets on `toggleShowLogged`, single-task edit, and bulk mutations so hidden tasks can never remain selected.
- **Icon-only bottom bar (`BulkSelectionBar`):** Replaces the mobile `+` FAB (`module-fab-add`) and docks at the bottom of Desktop `bandeja` while `selectionMode == true`. Styled with `surface.page` + `1px solid accent.text` (`role="group"`), exposing 5 icon-only actions with mandatory `aria-label`s:
  1. `symbol:star` (`añadir a hoy`) and `symbol:list` (`mover a una lista`): neutral notice in `UndoSnackbar` (`noticeText`, no `undo-btn`) until the `today` and `lists` phases land.
  2. `symbol:close` (`cancelar tareas`, shown when `selectedPendingTasks.length > 0`) and `symbol:delete` (`eliminar tareas`).
  3. `symbol:ellipsis` (`más opciones` → single-mounted `bulk-more-menu` popover): `editar` (only when `selectedTasks.length == 1`), `completar` / `reabrir`, `seleccionar todo`, and `salir de selección`.
- **Atomic SQLite batch writes & undo ([`core/domain/tasks.ts`](../../core/domain/tasks.ts), [`features/tasks/data.ts`](../../features/tasks/data.ts)):**
  - `setTasksStatus`, `softDeleteTasks`, and `restoreTasks` execute inside `db.transaction([...])` preserving all 4 sync-ready invariants (`softDeleteTask` and `restoreTask` were retired in favor of the batch mutations).
  - `planBatchReopenSortOrders` assigns distinct `SORT_GAP` (`1024`) increments when reopening multiple tasks to `pending`.
  - `UndoSnackbar` stores `undoItems: TaskItem[]` so both single-task and bulk mutations restore the entire affected batch in one tap.

---

## 3. Smooth Mobile Editor, Borderless Inputs & Launcher Icons

- **Titleless unified form (`TaskEditorFields`):** Removes the `"nueva tarea"` / `"editar tarea"` heading while keeping dynamic `aria-label`s on the editor container.
- **No borders on filled fields ([`DESIGN.md`](../../DESIGN.md)):** Explicitly prohibits combining `surface.card` fills with `border` on `input`, `textarea`, cards, or buttons. `#task-title-input` and `#task-notes-input` use `background-color="surface.card"` with `border="none"`.
- **Keyboard-synchronized mobile bottom sheet ([`features/shell/ui.contract`](../../features/shell/ui.contract), [`features/tasks/ui.contract`](../../features/tasks/ui.contract)):**
  - `Viewport` subscribes to `keyboardHeight: number` (activating Android API 31+ `WindowInsetsAnimation.Callback`) and passes it from `Shell` → `ModuleSheet` (`position="relative"`) → `InboxView`.
  - On narrow viewports (`< 720px`), `TaskEditor` mounts under `if editorOpen` as a `position="fixed" top=0 right=0 bottom=0 left=0 z-index=20 overflow="hidden"` overlay (`task-editor-overlay`) over `surface.scrim` (`light-dark(#0A141666, #0000008C)` in [`app.forma`](../../app.forma)) with `var(--exact-owner-safe-area-inset-*)` horizontal/bottom padding (`padding-bottom = keyboardHeight > 0 ? "10px" : "calc(12px + var(--exact-owner-safe-area-inset-bottom))"`). The card itself (`task-editor`) uses `margin-left=16`, `margin-right=16`, `padding=16` (omitting `width="100%"` on both the card and `TaskEditorFields` to prevent horizontal overflow), `editor-enter` animation (disabled under `prefers-reduced-motion`), `autofocus=true`, and unconditional `focus("task-title-input")` in `openCreate` / `openEdit` so Android opens the soft keyboard on tap. Desktop (`>= 720px`) retains centered `<dialog closedby="any">`.
- **Application icons ([`app.json`](../../app.json), [`assets/icon.png`](../../assets/icon.png), [`assets/icon-monochrome.png`](../../assets/icon-monochrome.png)):** Rendered with bundled `JetBrainsMono-Bold.ttf` (`"rg"` in `#E1F0EF` + `"_"` in `#20E0CC` on `#080D0E` `1024×1024` `any maskable` + `512×512` `monochrome` white glyph) and wired in `app.json` (`background_color`, `theme_color`, `icons`, `host.android.iconBackgroundColor`).

---

## 4. Verification

- `bun run types:gen` — regenerated [`app.contract.d.ts`](../../app.contract.d.ts).
- Exact icon check (`appIconProblems` / `pickIcon`) — `[]` (`adaptive: assets/icon.png 1024x1024`, `monochrome: assets/icon-monochrome.png 512x512`).
- `bun run check:fast` — **13/13** unit tests in [`tests/core.test.ts`](../../tests/core.test.ts) (including `normalizeTaskIds` and `planBatchReopenSortOrders`), `contract build`, `contract types --check`, and `forma check .` (`16 tokens` including `surface.scrim`).
- `bun exact.mjs contract build app.contract --json` — returned `[]` (0 errors, 0 warnings).
- Updated [`tests/inbox.test.contract`](../../tests/inbox.test.contract) for multi-select (left-checkbox & row toggling, `bulk-today-btn` / `bulk-move-btn` neutral notices without `undo-btn`, `bulk-cancel-btn` / `bulk-delete-btn` with batch `undo-btn`, `bulk-more-menu` including `bulk-menu-edit`, `bulk-menu-toggle`, `bulk-menu-select-all`, `bulk-menu-clear`, tombstone exclusion after `reload`, `task-editor-backdrop` dismiss, and mobile `bulk-selection-bar` replacing `module-fab-add`); pending `bun run check:linux` and `bun exact.mjs verify android` on host.
