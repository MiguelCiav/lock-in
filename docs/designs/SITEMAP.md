# Design Documents Sitemap

Central index for **Rigor** design documents under [`docs/designs/`](./). Register every new document drafted with `/egm-draft` here.

## Design Documents

| Document | Date | Author | Status | Components / Scope | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [exact-scaffolding.md](./exact-scaffolding.md) | 2026-12-04 | Miguel Ciavato | Implemented | `exact.mjs`, `app.json`, `app.forma`, `app.contract`, `app.ts`, `core/db`, `core/domain`, `features/shell`, `tests/`, `tools/`, `.github/workflows/ci.yml` | Local-first scaffolding for Rigor on Expo Exact targeting Linux and Android, sync-ready SQLite persistence, Turquesa Terminal design system, and fast CI checks. |
| [mobile-hub-navigation.md](./mobile-hub-navigation.md) | 2026-12-05 | Miguel Ciavato | Implemented | `app.contract`, `core/domain/routes.ts`, `features/shell/`, `DESIGN.md`, `tests/shell.test.contract` | Gesture-driven Android Hub + full-screen pull-down modal sheet navigation replacing the mobile bottom tablist while preserving Turquesa Terminal sharp geometry and the Linux desktop sidebar. |
| [core-tasks-inbox.md](./core-tasks-inbox.md) | 2026-12-07 | Miguel Ciavato | Implemented (superseded in part by `inbox-multiselect-and-editor-polish.md`) | `core/db/migrations/002_lists_and_tasks.ts`, `core/domain/id.ts`, `core/domain/tasks.ts`, `features/tasks/`, `features/shell/ui.contract`, `app.ts`, `tests/inbox.test.contract` | Local-first SQLite migration `002` (`lists` + `tasks`), functional `bandeja` (batch entry, edit, complete/cancel/soft-delete with shared undo, logged-item toggle, manual reorder), and Android `ModuleSheet` split-zone gesture layout. |
| [inbox-multiselect-and-editor-polish.md](./inbox-multiselect-and-editor-polish.md) | 2026-12-07 | Miguel Ciavato | Implemented | `DESIGN.md`, `app.forma`, `app.json`, `assets/icon*.png`, `core/domain/tasks.ts`, `features/tasks/`, `features/shell/ui.contract`, `tests/` | Multi-select mode with icon-only `BulkSelectionBar` and atomic batch undo, keyboard-synced titleless mobile bottom editor, borderless filled inputs rule, and `rg_` launcher icons. |

## Convention for Future Documents

1. Save new documents at `docs/designs/<feature-name>.md`.
2. Add a row to the table above using relative links from `docs/designs/`.
3. Link the inherited functional specifications in [`docs/features/README.md`](../features/README.md) and each module's source files under `features/<module>/`.
